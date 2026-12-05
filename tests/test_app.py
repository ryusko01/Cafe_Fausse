import sqlite3
import tempfile
import unittest
from datetime import date, datetime, timedelta
from pathlib import Path
from unittest.mock import patch

from app import Customer, Reservation, create_app, db
from sqlalchemy.exc import OperationalError


class ReservationDatabaseTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app(
            {
                "TESTING": True,
                "SQLALCHEMY_DATABASE_URI": "sqlite://",
                "SQLALCHEMY_ENGINE_OPTIONS": {
                    "connect_args": {"check_same_thread": False}
                },
            }
        )
        self.context = self.app.app_context()
        self.context.push()
        db.drop_all()
        db.create_all()
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.context.pop()

    def payload(self, **overrides):
        values = {
            "date": (date.today() + timedelta(days=1)).isoformat(),
            "time": "19:00",
            "guests": 2,
            "name": "Alex Customer",
            "email": "alex@example.com",
            "phone": "(202) 555-0100",
        }
        values.update(overrides)
        return values

    def test_booking_persists_customer_slot_and_random_available_table(self):
        response = self.client.post("/api/reservations", json=self.payload())

        self.assertEqual(response.status_code, 201)
        self.assertIn(response.json["reservation"]["table"], range(1, 31))
        customer = Customer.query.one()
        reservation = Reservation.query.one()
        self.assertEqual(customer.customer_name, "Alex Customer")
        self.assertEqual(customer.customer_email, "alex@example.com")
        self.assertEqual(customer.phone_number, "(202) 555-0100")
        self.assertFalse(customer.newsletter_signup)
        self.assertEqual(
            reservation.time_slot,
            datetime.combine(date.fromisoformat(self.payload()["date"]), datetime.min.time()).replace(
                hour=19
            ),
        )
        self.assertEqual(reservation.customer_id, customer.customer_id)

    def test_fully_booked_slot_returns_pick_another_time(self):
        day = date.today() + timedelta(days=1)
        customer = Customer(customer_name="Existing Guest", customer_email="existing@example.com")
        db.session.add(customer)
        for table_number in range(1, 31):
            db.session.add(
                Reservation(
                    customer=customer,
                    time_slot=datetime.combine(day, datetime.min.time()).replace(hour=19),
                    guests=2,
                    table_number=table_number,
                )
            )
        db.session.commit()

        response = self.client.post("/api/reservations", json=self.payload())

        self.assertEqual(response.status_code, 409)
        self.assertIn("fully booked", response.json["error"])
        self.assertEqual(Reservation.query.count(), 30)

    def test_bookings_for_same_slot_receive_different_tables(self):
        first = self.client.post("/api/reservations", json=self.payload())
        second = self.client.post(
            "/api/reservations",
            json=self.payload(name="Taylor Guest", email="taylor@example.com"),
        )

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        self.assertNotEqual(
            first.json["reservation"]["table"],
            second.json["reservation"]["table"],
        )
        availability = self.client.get(
            f"/api/availability?date={self.payload()['date']}"
        )
        seven_pm = next(
            slot for slot in availability.json["slots"] if slot["time"] == "19:00"
        )
        self.assertEqual(seven_pm["remaining"], 28)

    def test_database_lock_returns_retryable_response(self):
        with patch.object(
            db.session,
            "commit",
            side_effect=OperationalError("INSERT", {}, RuntimeError("database is locked")),
        ):
            response = self.client.post("/api/reservations", json=self.payload())

        self.assertEqual(response.status_code, 503)
        self.assertIn("Please try again", response.json["error"])
        self.assertEqual(Customer.query.count(), 0)
        self.assertEqual(Reservation.query.count(), 0)

    def test_legacy_sqlite_records_are_migrated(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()

        with tempfile.TemporaryDirectory() as directory:
            database_path = Path(directory) / "legacy.sqlite"
            connection = sqlite3.connect(database_path)
            connection.executescript(
                """
                CREATE TABLE customers (
                    id INTEGER PRIMARY KEY,
                    name VARCHAR(160),
                    email VARCHAR(254) NOT NULL UNIQUE,
                    phone VARCHAR(40),
                    newsletter_signup BOOLEAN NOT NULL DEFAULT 0
                );
                CREATE TABLE reservations (
                    id INTEGER PRIMARY KEY,
                    customer_id INTEGER NOT NULL REFERENCES customers(id),
                    reservation_date DATE NOT NULL,
                    reservation_time VARCHAR(5) NOT NULL,
                    guests INTEGER NOT NULL,
                    table_number INTEGER NOT NULL,
                    CONSTRAINT uq_reservation_table_slot
                        UNIQUE (reservation_date, reservation_time, table_number)
                );
                INSERT INTO customers VALUES
                    (7, 'Legacy Guest', 'legacy@example.com', '202-555-0111', 1);
                INSERT INTO reservations VALUES
                    (9, 7, '2099-12-03', '19:30', 2, 4);
                """
            )
            connection.commit()
            connection.close()

            migrated_app = create_app(
                {
                    "TESTING": True,
                    "SQLALCHEMY_DATABASE_URI": f"sqlite:///{database_path}",
                }
            )
            with migrated_app.app_context():
                customer = Customer.query.one()
                reservation = Reservation.query.one()
                self.assertEqual(customer.customer_id, 7)
                self.assertTrue(customer.newsletter_signup)
                self.assertEqual(reservation.reservation_id, 9)
                self.assertEqual(
                    reservation.time_slot, datetime(2099, 12, 3, 19, 30)
                )
                db.session.remove()
                db.engine.dispose()


if __name__ == "__main__":
    unittest.main()
