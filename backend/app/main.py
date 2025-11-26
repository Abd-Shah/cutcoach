from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from sqlmodel import SQLModel, Field, Session, create_engine, select

import os
import json
from openai import OpenAI
from dotenv import load_dotenv


# -------------------------------------------------------------------
# App + global setup
# -------------------------------------------------------------------

app = FastAPI(
    title="CutCoach API",
    version="0.1.0",
    description="Backend for CutCoach: Your AI Weight Loss Assistant",
)
# OpenAI client (can be None if no key set)
load_dotenv()  # read variables from .env into environment

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None


# SQLite DB with SQLModel
DATABASE_URL = "sqlite:///./cutcoach.db"
engine = create_engine(DATABASE_URL, echo=False)

# CORS so frontend (Vite) can call backend
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------------
# Basic routes
# -------------------------------------------------------------------


@app.get("/")
def read_root():
    return {"message": "CutCoach API is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/dashboard/today")
def get_today_summary():
    mock_today = {
        "calorieTarget": 2100,
        "caloriesEaten": 1500,
        "protein": 90,
        "carbs": 110,
        "fats": 40,
        "weight": 99.5,
    }
    return mock_today


# -------------------------------------------------------------------
# Meals API (SQLite via SQLModel)
# -------------------------------------------------------------------


class Meal(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    calories: int
    protein: Optional[int] = None


class MealCreate(BaseModel):
    name: str
    calories: int
    protein: Optional[int] = None


@app.get("/api/meals", response_model=List[Meal])
def list_meals():
    """Return all meals."""
    with Session(engine) as session:
        meals = session.exec(select(Meal)).all()
        return meals


@app.post("/api/meals", response_model=Meal)
def create_meal(meal_in: MealCreate):
    """Create a new meal entry."""
    meal = Meal(
        name=meal_in.name,
        calories=meal_in.calories,
        protein=meal_in.protein,
    )
    with Session(engine) as session:
        session.add(meal)
        session.commit()
        session.refresh(meal)
        return meal


@app.delete("/api/meals/{meal_id}", status_code=204)
def delete_meal(meal_id: int):
    """Delete a meal by ID."""
    with Session(engine) as session:
        meal = session.get(Meal, meal_id)
        if meal:
            session.delete(meal)
            session.commit()
    return


# -------------------------------------------------------------------
# Weights API (SQLite via SQLModel)
# -------------------------------------------------------------------


class WeightEntry(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    date: str       # ISO string "YYYY-MM-DD"
    weight: float   # in kg


class WeightCreate(BaseModel):
    date: str
    weight: float


@app.get("/api/weights", response_model=List[WeightEntry])
def list_weights():
    """Return all weight entries."""
    with Session(engine) as session:
        weights = session.exec(select(WeightEntry)).all()
        return weights


@app.post("/api/weights", response_model=WeightEntry)
def create_weight(entry_in: WeightCreate):
    """Create a new weight entry."""
    entry = WeightEntry(
        date=entry_in.date,
        weight=entry_in.weight,
    )
    with Session(engine) as session:
        session.add(entry)
        session.commit()
        session.refresh(entry)
        return entry


@app.delete("/api/weights/{entry_id}", status_code=204)
def delete_weight(entry_id: int):
    """Delete a weight entry by ID."""
    with Session(engine) as session:
        entry = session.get(WeightEntry, entry_id)
        if entry:
            session.delete(entry)
            session.commit()
    return


# -------------------------------------------------------------------
# AI Plan API (OpenAI or fallback)
# -------------------------------------------------------------------


class AIPlanRequest(BaseModel):
    goalType: str        # "fat-loss" | "recomp" | "muscle-gain"
    calories: int
    notes: Optional[str] = None


class AIMeal(BaseModel):
    time: str
    name: str
    details: str


class AIWorkout(BaseModel):
    daysPerWeek: int
    split: str
    notes: str


class AIPlanResponse(BaseModel):
    goalType: str
    calories: int
    meals: List[AIMeal]
    workout: AIWorkout


@app.post("/api/ai/plan", response_model=AIPlanResponse)
def generate_ai_plan(body: AIPlanRequest):
    """
    Call OpenAI to generate a structured meal + workout plan.
    Returns JSON matching what the frontend expects.
    """
    # If no client / key, fall back to a simple static plan
    if client is None:
        return AIPlanResponse(
            goalType=body.goalType,
            calories=body.calories,
            meals=[
                AIMeal(
                    time="Breakfast",
                    name="Oats & whey",
                    details="Rolled oats, whey protein, berries, almond milk.",
                ),
                AIMeal(
                    time="Lunch",
                    name="Chicken rice bowl",
                    details="Chicken breast, rice, veggies, olive oil.",
                ),
                AIMeal(
                    time="Snack",
                    name="Greek yogurt",
                    details="0% Greek yogurt, honey, walnuts.",
                ),
                AIMeal(
                    time="Dinner",
                    name="Beef & veg",
                    details="Lean beef, potatoes, green beans.",
                ),
            ],
            workout=AIWorkout(
                daysPerWeek=4,
                split="Upper / Lower / Upper / Lower",
                notes="No API key set. This is a static fallback plan.",
            ),
        )

    prompt = f"""
You are CutCoach, an AI weight loss assistant.

User goal type: {body.goalType}
Daily calorie target: {body.calories}
Extra notes: {body.notes or "none"}

Return ONLY a JSON object in this exact format:

{{
  "goalType": "<same as input>",
  "calories": 1800,
  "meals": [
    {{"time": "Breakfast", "name": "...", "details": "..."}},
    ...
  ],
  "workout": {{
    "daysPerWeek": 4,
    "split": "Upper / Lower / Upper / Lower",
    "notes": "..."
  }}
}}
"""

    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a helpful fitness and nutrition coach."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.6,
    )

    content = resp.choices[0].message.content

    try:
        data = json.loads(content)
    except Exception:
        # If the model answers non-JSON, fall back to a basic plan
        return AIPlanResponse(
            goalType=body.goalType,
            calories=body.calories,
            meals=[
                AIMeal(
                    time="Breakfast",
                    name="Oats & protein",
                    details="Rolled oats with whey, fruit, and almond milk.",
                ),
                AIMeal(
                    time="Lunch",
                    name="Chicken & rice",
                    details="Chicken breast, rice, vegetables, and olive oil.",
                ),
                AIMeal(
                    time="Dinner",
                    name="Lean beef & potatoes",
                    details="Lean beef, potatoes, and green vegetables.",
                ),
            ],
            workout=AIWorkout(
                daysPerWeek=3,
                split="Full body x3",
                notes="Fallback plan because AI response was not valid JSON.",
            ),
        )

    # Let Pydantic validate & structure it
    return AIPlanResponse(**data)


# -------------------------------------------------------------------
# DB init (MUST be after all SQLModel classes are defined)
# -------------------------------------------------------------------


def init_db():
    SQLModel.metadata.create_all(engine)


init_db()
