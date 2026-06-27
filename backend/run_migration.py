"""
run_migration.py
Run this once when upgrading an existing kixxkleen.db to add new columns.
Safe to run multiple times — skips columns that already exist.

Usage:
    cd backend
    python run_migration.py
"""
import sqlite3, os

DB_PATH = os.path.join(os.path.dirname(__file__), "kixxkleen.db")

if not os.path.exists(DB_PATH):
    print("ℹ️  No database found — it will be created fresh on next server start.")
    exit(0)

conn   = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

MIGRATIONS = [
    # table, column_name, column_def
    ("bookings", "budget",    "INTEGER"),
    ("bookings", "dob_day",   "INTEGER"),
    ("bookings", "dob_month", "INTEGER"),
]

for table, col, coldef in MIGRATIONS:
    existing = [row[1] for row in cursor.execute(f"PRAGMA table_info({table})").fetchall()]
    if col not in existing:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col} {coldef}")
        conn.commit()
        print(f"✅  Added '{col}' to '{table}'")
    else:
        print(f"ℹ️   '{col}' in '{table}' already exists — skipped")

# Create reviews table if missing (new table — no ALTER needed)
cursor.execute("""
    CREATE TABLE IF NOT EXISTS reviews (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        VARCHAR(120) NOT NULL,
        email       VARCHAR(200),
        service     VARCHAR(80),
        rating      INTEGER NOT NULL DEFAULT 5,
        text        TEXT NOT NULL,
        is_approved BOOLEAN DEFAULT 0,
        created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )
""")
conn.commit()
print("✅  'reviews' table ready")

# Create portfolio table if missing
cursor.execute("""
    CREATE TABLE IF NOT EXISTS portfolio (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        title       VARCHAR(160) NOT NULL,
        tag         VARCHAR(60) DEFAULT 'General',
        description TEXT,
        type        VARCHAR(20) DEFAULT 'single',
        image_url   VARCHAR(400),
        before_url  VARCHAR(400),
        after_url   VARCHAR(400),
        is_featured BOOLEAN DEFAULT 0,
        created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )
""")
conn.commit()
print("✅  'portfolio' table ready")

conn.close()
print("\n🎉  Migration complete. Restart your backend server.")
