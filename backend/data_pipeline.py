from dotenv import load_dotenv
import os
import requests
load_dotenv()

API_KEY = os.getenv("API_KEY")

def get_weather_data(city):
    url = "https://api.openweathermap.org/data/2.5/forecast"

    params = {
        "q": city,
        "appid": API_KEY,
        "units": "metric"
    }

    res = requests.get(url, params=params, timeout=10, verify=False)

    if res.status_code != 200:
        raise Exception(f"Weather API failed: {res.text}")

    return res.json()


def process_forecast(data, hours):

    forecasts = []
    limit = int(hours / 3)

    for entry in data["list"][:limit]:

        weather_main = entry["weather"][0]["main"].lower()
        weather_desc = entry["weather"][0]["description"].lower()

        advisory = []

        # 🌧 Rain alerts
        rain = entry.get("rain", {}).get("3h", 0)
        if rain > 20:
            advisory.append("⚠ Heavy Rain Alert")
        elif rain > 5:
            advisory.append("Moderate rain expected")

        # ⚡ Thunderstorm detection
        if "thunder" in weather_main or "storm" in weather_desc:
            advisory.append("⛈ Thunderstorm expected")

        # 🌩 Lightning detection
        if "lightning" in weather_desc or "thunderstorm" in weather_main:
            advisory.append("⚡ Lightning possible")

        forecasts.append({
            "time": entry["dt_txt"],
            "summary": entry["weather"][0]["description"],
            "temperature": f"{entry['main']['temp']} °C",
            "humidity": f"{entry['main']['humidity']}%",
            "wind": f"{entry['wind']['speed']} m/s",
            "rain_volume": f"{rain} mm",
            "advisory": advisory if advisory else ["No warnings"]
        })

    return {"forecasts": forecasts}

def get_forecast(city, hours):
    raw_data = get_weather_data(city)
    return process_forecast(raw_data, hours)

