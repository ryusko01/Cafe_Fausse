import os
import random
import re
from datetime import date, datetime, time, timedelta
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text
from sqlalchemy.exc import IntegrityError, OperationalError


db = SQLAlchemy()
TABLE_COUNT = 30
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
IMAGE_DIRECTORY = (
    Path(__file__).parent
    / "Presentation Files"
    / "MSEE_Web_Application_and_Interface_Design_Cafe_Fausse_Images"
)


class Customer(db.Model):
    __tablename__ = "customers"

    customer_id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(160))
    customer_email = db.Column(
        db.String(254), unique=True, nullable=False, index=True
    )
    phone_number = db.Column(db.String(40))
    newsletter_signup = db.Column(db.Boolean, nullable=False, default=False)
    reservations = db.relationship("Reservation", back_populates="customer")


class Reservation(db.Model):
    __tablename__ = "reservations"
    __table_args__ = (
        db.UniqueConstraint(
            "time_slot",
            "table_number",
            name="uq_reservation_time_slot_table",
        ),
        db.CheckConstraint(
            "table_number BETWEEN 1 AND 30", name="ck_reservation_table_number"
        ),
        db.CheckConstraint("guests BETWEEN 1 AND 8", name="ck_reservation_guest_count"),
    )

    reservation_id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(
        db.Integer, db.ForeignKey("customers.customer_id"), nullable=False, index=True
    )
    time_slot = db.Column(db.DateTime, nullable=False, index=True)
    guests = db.Column(db.Integer, nullable=False)
    table_number = db.Column(db.Integer, nullable=False)
    customer = db.relationship("Customer", back_populates="reservations")


def _parse_date(value):
    try:
        parsed = date.fromisoformat(value)
    except (TypeError, ValueError):
        return None
    return parsed if parsed >= date.today() else None


def _times_for(day):
    last_hour = 20 if day.weekday() == 6 else 22
    return [
        f"{hour:02d}:{minute:02d}"
        for hour in range(17, last_hour + 1)
        for minute in (0, 30)
        if not (hour == last_hour and minute == 30)
    ]


def _normalize_database_url(url):
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def _migrate_legacy_sqlite_schema():
    if db.engine.dialect.name != "sqlite":
        return

    inspector = inspect(db.engine)
    if not inspector.has_table("customers") or not inspector.has_table("reservations"):
        return

    customer_columns = {column["name"] for column in inspector.get_columns("customers")}
    reservation_columns = {
        column["name"] for column in inspector.get_columns("reservations")
    }
    if "customer_id" in customer_columns and "time_slot" in reservation_columns:
        return

    legacy_customer_columns = {"id", "name", "email", "phone", "newsletter_signup"}
    legacy_reservation_columns = {
        "id",
        "customer_id",
        "reservation_date",
        "reservation_time",
        "guests",
        "table_number",
    }
    if (
        not legacy_customer_columns.issubset(customer_columns)
        or not legacy_reservation_columns.issubset(reservation_columns)
    ):
        raise RuntimeError("The existing database schema is not recognized.")

    with db.engine.begin() as connection:
        customers = (
            connection.execute(
                text("SELECT id, name, email, phone, newsletter_signup FROM customers")
            )
            .mappings()
            .all()
        )
        reservations = connection.execute(
            text(
                "SELECT id, customer_id, reservation_date, reservation_time, "
                "guests, table_number FROM reservations"
            )
        ).mappings().all()

        connection.execute(text("DROP TABLE reservations"))
        connection.execute(text("DROP TABLE customers"))
        db.metadata.create_all(bind=connection)

        if customers:
            connection.execute(
                Customer.__table__.insert(),
                [
                    {
                        "customer_id": row["id"],
                        "customer_name": row["name"],
                        "customer_email": row["email"],
                        "phone_number": row["phone"],
                        "newsletter_signup": bool(row["newsletter_signup"]),
                    }
                    for row in customers
                ],
            )
        if reservations:
            connection.execute(
                Reservation.__table__.insert(),
                [
                    {
                        "reservation_id": row["id"],
                        "customer_id": row["customer_id"],
                        "time_slot": datetime.combine(
                            date.fromisoformat(str(row["reservation_date"])),
                            time.fromisoformat(str(row["reservation_time"])),
                        ),
                        "guests": row["guests"],
                        "table_number": row["table_number"],
                    }
                    for row in reservations
                ],
            )


def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    os.makedirs(app.instance_path, exist_ok=True)
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "local-development-key"),
        SQLALCHEMY_DATABASE_URI=_normalize_database_url(
            os.environ.get(
                "DATABASE_URL",
                f"sqlite:///{Path(app.instance_path) / 'cafe_fausse.sqlite'}",
            )
        ),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
    )
    if test_config:
        app.config.update(test_config)
    if app.config["SQLALCHEMY_DATABASE_URI"].startswith("sqlite:"):
        engine_options = dict(app.config.get("SQLALCHEMY_ENGINE_OPTIONS", {}))
        connect_args = dict(engine_options.get("connect_args", {}))
        connect_args.setdefault("timeout", 30)
        engine_options["connect_args"] = connect_args
        app.config["SQLALCHEMY_ENGINE_OPTIONS"] = engine_options
    db.init_app(app)
    with app.app_context():
        if (
            db.engine.dialect.name == "sqlite"
            and db.engine.url.database not in (None, "", ":memory:")
        ):
            with db.engine.connect() as connection:
                connection.exec_driver_sql("PRAGMA journal_mode=WAL")
                connection.commit()
        _migrate_legacy_sqlite_schema()
        db.create_all()

    @app.get("/")
    def home():
        return render_template("index.html")

    @app.get("/assets/<path:filename>")
    def assets(filename):
        return send_from_directory(IMAGE_DIRECTORY, filename)

    @app.get("/api/availability")
    def availability():
        day = _parse_date(request.args.get("date"))
        if day is None:
            return jsonify(error="Choose today or a valid future date."), 400
        start = datetime.combine(day, time.min)
        end = start + timedelta(days=1)
        reservations = (
            db.session.query(
                Reservation.time_slot, db.func.count(Reservation.reservation_id)
            )
            .filter(Reservation.time_slot >= start, Reservation.time_slot < end)
            .group_by(Reservation.time_slot)
            .all()
        )
        booked = {slot.strftime("%H:%M"): count for slot, count in reservations}
        return jsonify(
            date=day.isoformat(),
            slots=[
                {
                    "time": slot,
                    "remaining": max(TABLE_COUNT - booked.get(slot, 0), 0),
                }
                for slot in _times_for(day)
            ],
        )

    @app.post("/api/reservations")
    def reserve():
        data = request.get_json(silent=True) or {}
        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip().lower()
        phone = str(data.get("phone", "")).strip() or None
        day = _parse_date(data.get("date"))
        slot = data.get("time")
        try:
            guests = int(data.get("guests", 0))
        except (TypeError, ValueError):
            guests = 0

        if not name or len(name) > 160:
            return jsonify(error="Enter your name (up to 160 characters)."), 400
        if len(email) > 254 or not EMAIL_PATTERN.fullmatch(email):
            return jsonify(error="Enter a valid email address."), 400
        if day is None:
            return jsonify(error="Choose today or a valid future date."), 400
        if slot not in _times_for(day):
            return jsonify(error="Choose an available reservation time."), 400
        time_slot = datetime.combine(day, time.fromisoformat(slot))
        if not 1 <= guests <= 8:
            return jsonify(error="Choose between 1 and 8 guests."), 400
        if phone and len(phone) > 40:
            return jsonify(error="Phone number must be 40 characters or fewer."), 400

        try:
            if db.engine.dialect.name == "postgresql":
                db.session.execute(
                    text("SELECT pg_advisory_xact_lock(hashtext(:slot))"),
                    {"slot": f"{day.isoformat()} {slot}"},
                )
            occupied = {
                number
                for (number,) in db.session.query(Reservation.table_number)
                .filter(
                    Reservation.time_slot == time_slot,
                )
                .all()
            }
            available = [
                number
                for number in range(1, TABLE_COUNT + 1)
                if number not in occupied
            ]
            if not available:
                db.session.rollback()
                return (
                    jsonify(
                        error="That time is fully booked. Please choose another."
                    ),
                    409,
                )

            customer = Customer.query.filter_by(customer_email=email).one_or_none()
            if customer is None:
                customer = Customer(
                    customer_name=name,
                    customer_email=email,
                    phone_number=phone,
                )
                db.session.add(customer)
            else:
                customer.customer_name = name
                customer.phone_number = phone
            booking = Reservation(
                customer=customer,
                time_slot=time_slot,
                guests=guests,
                table_number=random.choice(available),
            )
            db.session.add(booking)
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            return (
                jsonify(error="That time was just booked. Please choose another."),
                409,
            )
        except OperationalError:
            db.session.rollback()
            app.logger.exception("Database operation failed while saving a reservation.")
            return (
                jsonify(
                    error="We couldn’t save your reservation just now. Please try again."
                ),
                503,
            )

        return (
            jsonify(
                message="Your table is reserved. We look forward to welcoming you.",
                reservation={
                    "date": day.isoformat(),
                    "time": time_slot.strftime("%H:%M"),
                    "guests": guests,
                    "table": booking.table_number,
                },
            ),
            201,
        )

    @app.post("/api/newsletter")
    def newsletter():
        data = request.get_json(silent=True) or {}
        email = str(data.get("email", "")).strip().lower()
        if len(email) > 254 or not EMAIL_PATTERN.fullmatch(email):
            return jsonify(error="Enter a valid email address."), 400
        customer = Customer.query.filter_by(customer_email=email).one_or_none()
        if customer is None:
            db.session.add(Customer(customer_email=email, newsletter_signup=True))
        else:
            customer.newsletter_signup = True
        db.session.commit()
        return (
            jsonify(
                message="You’re on the list. Watch your inbox for a little something."
            ),
            201,
        )

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        debug=os.environ.get("FLASK_DEBUG") == "1",
        port=int(os.environ.get("PORT", "5001")),
    )
