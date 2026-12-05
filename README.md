# Café Fausse reservations

The Flask API uses SQLAlchemy to store customers and reservations in PostgreSQL.
The existing reservation form sends its selected date and time to the API, which
combines them into one `time_slot` value.

## PostgreSQL setup

Create a PostgreSQL database and user, then initialize the schema:

```sh
createdb cafe_fausse
psql cafe_fausse -f schema.sql
```

Install the Python dependencies and configure the connection:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
export DATABASE_URL="postgresql://cafe_user:your-password@localhost:5432/cafe_fausse"
export SECRET_KEY="replace-with-a-long-random-value"
python app.py
```

Open <http://127.0.0.1:5001>. `DATABASE_URL` is normalized to use psycopg 3.
If it is unset, the app uses SQLite for local development; set it to the
PostgreSQL URL above to persist data in PostgreSQL. Tables are also created on
app startup, so the SQL schema file is optional for an empty database.

## Reservation behavior

- `customers` stores customer name, unique email, phone number, and newsletter
  consent.
- `reservations` stores the customer foreign key, date-and-time slot, assigned
  table, and party size.
- There are 30 tables. The backend chooses randomly among unassigned tables.
- A PostgreSQL transaction-scoped lock serializes booking attempts for a slot,
  and a unique constraint prevents assigning one table twice for that slot.
- A successful request returns HTTP 201 and a confirmation with its table
  number. A full slot returns HTTP 409 and asks the customer to choose another.

The app automatically migrates the former SQLite development schema to the
current customer and reservation columns while preserving existing records.
