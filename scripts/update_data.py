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
history_from = today - timedelta(days=45)
fixtures_to = today + timedelta(days=7)
completed = []
upcoming = []
successful = 0

for code, label in LEAGUES.items():
    url = f"{BASE}/competitions/{code}/matches?dateFrom={history_from}&dateTo={fixtures_to}"
    req = Request(url, headers={"X-Auth-Token": TOKEN, "User-Agent":"MatchTracker/1.0"})
    try:
        with urlopen(req, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8"))
        successful += 1
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        print(f"{code} API error {exc.code}: {detail}", file=sys.stderr)
        continue
    except Exception as exc:
        print(f"{code} request failed: {exc}", file=sys.stderr)
        continue

    for item in payload.get("matches", []):
        home = item.get("homeTeam") or {}
        away = item.get("awayTeam") or {}
        score = (item.get("score") or {}).get("fullTime") or {}
        match = {
            "id": item.get("id"),
            "league": label,
            "leagueCode": code,
            "utcDate": item.get("utcDate"),
            "status": item.get("status"),
            "home": home.get("name") or home.get("shortName") or "待定",
            "away": away.get("name") or away.get("shortName") or "待定",
            "homeScore": score.get("home"),
            "awayScore": score.get("away")
        }
        if item.get("status") == "FINISHED" and isinstance(score.get("home"), int) and isinstance(score.get("away"), int):
            completed.append(match)
        elif item.get("status") not in ("CANCELLED", "POSTPONED"):
            kickoff = item.get("utcDate")
            if kickoff and today.isoformat() <= kickoff[:10] <= fixtures_to.isoformat():
                upcoming.append(match)

if successful == 0:
    print("All competition requests failed; refusing to overwrite the last good dataset.", file=sys.stderr)
    sys.exit(1)

# Keep the latest five completed matches for each team. The union of these
# matches provides a compact recent-form dataset for every team.
completed.sort(key=lambda x: x.get("utcDate") or "", reverse=True)
kept_ids = set()
for team in {m["home"] for m in completed} | {m["away"] for m in completed}:
    count = 0
    for match in completed:
        if match["home"] == team or match["away"] == team:
            kept_ids.add(match["id"])
            count += 1
            if count == 5:
                break

recent_matches = [m for m in completed if m["id"] in kept_ids]
all_matches = recent_matches + upcoming
all_matches.sort(key=lambda x: x.get("utcDate") or "")

team_form = {}
for match in recent_matches:
    for team, opponent, gf, ga in (
        (match["home"], match["away"], match["homeScore"], match["awayScore"]),
        (match["away"], match["home"], match["awayScore"], match["homeScore"])
    ):
        team_form.setdefault(team, []).append({
            "date": match["utcDate"],
            "opponent": opponent,
            "goalsFor": gf,
            "goalsAgainst": ga,
            "result": "W" if gf > ga else "D" if gf == ga else "L"
        })
for team in team_form:
    team_form[team].sort(key=lambda x: x["date"], reverse=True)
    team_form[team] = team_form[team][:5]

out = {
    "source": "football-data.org",
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "range": {"historyFrom": str(history_from), "fixturesTo": str(fixtures_to)},
    "refreshPolicy": "weekly",
    "leagues": LEAGUES,
    "teamForm": team_form,
    "matches": all_matches
}
Path("data").mkdir(exist_ok=True)
Path("data/fixtures.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Successful competitions: {successful}/{len(LEAGUES)}")
print(f"Saved {len(recent_matches)} recent-form matches and {len(upcoming)} upcoming fixtures")
print(f"Team form profiles: {len(team_form)}")
