import json, os, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError

TOKEN = os.environ.get("FOOTBALL_DATA_TOKEN")
if not TOKEN:
    print("Missing FOOTBALL_DATA_TOKEN repository secret", file=sys.stderr)
    sys.exit(1)

BASE = "https://api.football-data.org/v4"
LEAGUES = {"PL":"英超", "PD":"西甲", "BL1":"德甲", "SA":"意甲", "FL1":"法甲"}
today = datetime.now(timezone.utc).date()
date_from = today - timedelta(days=90)
date_to = today + timedelta(days=60)
all_matches = []

for code, label in LEAGUES.items():
    url = f"{BASE}/competitions/{code}/matches?dateFrom={date_from}&dateTo={date_to}"
    req = Request(url, headers={"X-Auth-Token": TOKEN, "User-Agent":"MatchTracker/1.0"})
    try:
        with urlopen(req, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        print(f"{code} API error {exc.code}: {detail}", file=sys.stderr)
        continue
    for item in payload.get("matches", []):
        home = item.get("homeTeam") or {}
        away = item.get("awayTeam") or {}
        score = (item.get("score") or {}).get("fullTime") or {}
        all_matches.append({
            "id": item.get("id"),
            "league": label,
            "leagueCode": code,
            "utcDate": item.get("utcDate"),
            "status": item.get("status"),
            "home": home.get("name") or home.get("shortName") or "待定",
            "away": away.get("name") or away.get("shortName") or "待定",
            "homeScore": score.get("home"),
            "awayScore": score.get("away")
        })

all_matches.sort(key=lambda x: x.get("utcDate") or "")
out = {
    "source": "football-data.org",
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "range": {"from": str(date_from), "to": str(date_to)},
    "leagues": LEAGUES,
    "matches": all_matches
}
Path("data").mkdir(exist_ok=True)
Path("data/fixtures.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Wrote {len(all_matches)} matches")
