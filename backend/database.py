
import sqlite3

def get_connection():
    conn = sqlite3.connect("food.db")
    conn.row_factory = sqlite3.Row
    return conn

def create_table():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS foods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            expiry TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()

create_table()
