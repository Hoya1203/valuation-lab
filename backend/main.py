import os
import sqlite3
from fastapi import FastAPI
from pydantic import BaseModel
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "app.db")
def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn
def init_db():
    with get_db() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
app = FastAPI()
init_db()
@app.get("/api/health")
def health():
    return {"ok": True}
# your /api CRUD routes here — open a connection per request via get_db()

# Small analysis preferences; sample financial statements remain bundled in the app.
import json
from fastapi import HTTPException
from typing import Any

with get_db() as conn:
    conn.execute("CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)")

class Preference(BaseModel):
    value: Any

@app.get('/api/preferences/{key}')
def read_preference(key: str):
    with get_db() as conn:
        row = conn.execute('SELECT value FROM preferences WHERE key = ?', (key,)).fetchone()
    return {'value': json.loads(row['value']) if row else None}

@app.put('/api/preferences/{key}')
def save_preference(key: str, setting: Preference):
    value = json.dumps(setting.value, ensure_ascii=False, allow_nan=False)
    if len(key) > 80 or len(value) > 2000:
        raise HTTPException(status_code=422, detail='설정의 길이를 확인해 주세요.')
    with get_db() as conn:
        conn.execute('INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)', (key, value))
    return {'ok': True}
