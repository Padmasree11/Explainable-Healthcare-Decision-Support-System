import sqlite3
from pathlib import Path

db_path = Path(__file__).resolve().parent / "hospital.db"

conn = sqlite3.connect(db_path)

cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER,
    gender TEXT,
    symptoms TEXT,
    bp TEXT,
    heart_rate TEXT,
    spo2 TEXT,
    temperature TEXT,
    facilities TEXT,
    decision TEXT DEFAULT 'Pending'
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS referrals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL UNIQUE,
    hospital TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'Draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id)
)
""")
conn.commit()
conn.close()

print("Database created successfully!")