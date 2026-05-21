import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./WeatherForecast.css"; // Make sure to import this CSS

const durations = [
  { label: "Next 3 hours", hours: 3 },
  { label: "Next 6 hours", hours: 6 },
  { label: "Next 12 hours", hours: 12 },
  { label: "Next 24 hours", hours: 24 },
  { label: "Next 48 hours", hours: 48 },
  { label: "Next 5 days", hours: 120 },
];

function WeatherForecast() {
  const [stateList, setStateList] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [hours, setHours] = useState(3);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Load states
  useEffect(() => {
    fetch("http://127.0.0.1:8000/states")
      .then(res => res.json())
      .then(d => setStateList(d.states))
      .catch(() => setError("Backend not reachable"));
  }, []);

  // Load districts
  useEffect(() => {
    if (!state) {
      setDistricts([]);
      setDistrict("");
      return;
    }
    fetch(`http://127.0.0.1:8000/districts/${encodeURIComponent(state)}`)
      .then(res => res.json())
      .then(d => setDistricts(d.districts))
      .catch(() => setError("Failed to load districts"));
  }, [state]);

  // Clear forecast whenever dropdowns change
  useEffect(() => {
    setData(null);
    setError(""); // optional: clear previous errors
  }, [state, district, hours]);

  const fetchForecast = async () => {
    setError("");
    setData(null);
    try {
      const url = `http://127.0.0.1:8000/forecast?state=${encodeURIComponent(
        state
      )}&district=${encodeURIComponent(district)}&hours=${hours}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.error) setError(json.error);
      else setData(json);
    } catch (err) {
      setError("Backend not running or unreachable");
    }
  };

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4 fw-bold text-primary">
        India Weather Forecast
      </h2>

      {/* Filters */}
      <div className="row g-3 justify-content-center mb-4">
        <div className="col-md-3">
          <select
            className="form-select"
            value={state}
            onChange={e => {
              setState(e.target.value);
              setDistrict("");
            }}
          >
            <option value="">Select a State</option>
            {stateList.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <select
            className="form-select"
            value={district}
            onChange={e => setDistrict(e.target.value)}
            disabled={!state}
          >
            <option value="">Select a District</option>
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <select
            className="form-select"
            value={hours}
            onChange={e => setHours(Number(e.target.value))}
          >
            {durations.map(d => (
              <option key={d.hours} value={d.hours}>{d.label}</option>
            ))}
          </select>
        </div>

        <div className="col-md-2">
          <button
            onClick={fetchForecast}
            className="btn btn-primary w-100"
            disabled={!state || !district}
          >
            Get Forecast
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Results */}
      {data?.forecasts?.length > 0 && (
        <div className="row g-4">
          {data.forecasts.map((f, i) => (
            <div key={i} className="col-md-4">
              <div
                className="card shadow border-0 h-100 text-white summary-card"
                style={{
                  backgroundColor: i % 2 === 0 ? "#6f42c1" : "#0d6efd"
                }}
              >
                <div className="card-body">
                  <h5>{f.time}</h5>

                  <div className="summary-text">{f.summary}</div>

                  <ul className="small list-unstyled mt-3">
                    <li>
                      <span className="icon-bg temp-icon">
                        <i className="bi bi-thermometer-high"></i>
                      </span>
                      Temp: {f.temperature}
                    </li>
                    <li>
                      <span className="icon-bg humidity-icon">
                        <i className="bi bi-droplet"></i>
                      </span>
                      Humidity: {f.humidity}
                    </li>
                    <li>
                      <span className="icon-bg wind-icon">
                        <i className="bi bi-wind"></i>
                      </span>
                      Wind: {f.wind}
                    </li>
                    <li>
                      <span className="icon-bg rain-icon">
                        <i className="bi bi-cloud-rain"></i>
                      </span>
                      Rain: {f.rain_volume}
                    </li>
                  </ul>

                  <div className="alert alert-warning p-2 small mt-2">
                    {f.advisory.join(" ")}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WeatherForecast;
