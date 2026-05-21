from bs4 import BeautifulSoup
import json
from collections import defaultdict

# Path to your saved GISVacancy HTML page
html_file = "gisvacancy.html"
json_file = "india_states_districts_coords.json"

# Load the saved HTML content
with open(html_file, "r", encoding="utf-8") as f:
    html_content = f.read()

soup = BeautifulSoup(html_content, "html.parser")

india = defaultdict(dict)

# Find the first table on the page (the districts table)
table = soup.find("table")
if not table:
    raise Exception("No table found in HTML. Make sure you saved the full HTML page.")

# Loop over table rows
for row in table.find_all("tr")[1:]:  # skip header row
    cols = row.find_all("td")
    if len(cols) < 4:
        continue

    district = cols[0].get_text(strip=True).title()
    state = cols[1].get_text(strip=True).title()
    try:
        lat = float(cols[2].get_text(strip=True))
        lon = float(cols[3].get_text(strip=True))
    except ValueError:
        continue  # skip rows with invalid numbers

    india[state][district] = {"lat": lat, "lon": lon}

# Save as pretty JSON
with open(json_file, "w", encoding="utf-8") as f:
    json.dump(india, f, indent=2, ensure_ascii=False)

print(f" JSON file generated successfully  {json_file}")
