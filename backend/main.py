
from fastapi import FastAPIHUDA
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_connection

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Food(BaseModel):
    name: str
    quantity: int
    expiry: str

@app.get("/")
def home():
    return {"message": "Food Waste Management API is running"}

@app.post("/foods")
def add_food(food: Food):
    conn = get_connection()
    conn.execute(
        "INSERT INTO foods (name, quantity, expiry) VALUES (?, ?, ?)",
        (food.name, food.quantity, food.expiry)
    )
    conn.commit()
    conn.close()
    return {"message": "Food added successfully"}

@app.get("/foods")
def get_foods():
    conn = get_connection()
    foods = conn.execute("SELECT * FROM foods").fetchall()
    conn.close()
    return [dict(food) for food in foods]

@app.delete("/foods/{food_id}")
def delete_food(food_id: int):
    conn = get_connection()
    cursor = conn.execute(
        "DELETE FROM foods WHERE id = ?", (food_id,)
    )
    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    if deleted == 0:
        return {"message": "Food item not found"}

    return {"message": "Food deleted successfully"}

