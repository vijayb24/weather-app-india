# main.py
import os
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import uvicorn
from data_pipeline import get_forecast

# Load env
load_dotenv()

BASE_DIR = os.path.dirname(__file__)

with open(os.path.join(BASE_DIR, "districts.json"), "r", encoding="utf-8") as f:
    STATES_DATA = json.load(f)

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- STATES ----------------
@app.get("/states")
def states():
    return {"states": list(STATES_DATA.keys())}


# ---------------- DISTRICTS ----------------
@app.get("/districts/{state}")
def districts(state: str):
    if state not in STATES_DATA:
        return {"error": "State not found"}
    return {"districts": list(STATES_DATA[state].keys())}


# ---------------- FORECAST ----------------
@app.get("/forecast")
def forecast(state: str, district: str, hours: int = 12):
    if state not in STATES_DATA:
        return {"error": "Invalid state"}

    if district not in STATES_DATA[state]:
        return {"error": "Invalid district for selected state"}

    return get_forecast(district, hours)


# ---------------- RUN ----------------
if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
