# MatchTracker ⚽

A lightweight football prediction journal. Record pre-match picks, enter final scores, and review accuracy.

## Features
- Add matches, competitions, teams, kickoff times, and notes.
- Record 1X2 (home/draw/away) and over/under 2.5 goals predictions.
- Enter final scores and automatically grade settled picks.
- Review overall prediction accuracy and filter pending/settled matches.
- Export and import JSON backups.
- Browse the next 7 days of fixtures across the Premier League, La Liga, Bundesliga, Serie A, and Ligue 1.
- Estimate score, match result, and total goals from each team's latest 5 completed matches.

## Run
No dependencies or build tools are required. Open `index.html` in a modern browser.

To publish with GitHub Pages: repository **Settings → Pages → Deploy from a branch → main → /(root)**.

## Automated football data
GitHub Actions refreshes the dataset once a week on Monday at 03:00 UTC, after the weekend fixtures have usually finished. It stores:
- Upcoming fixtures for the next 7 days only.
- A compact recent-results set containing the latest 5 completed matches per team.
- Team recent-form summaries derived from those matches.

Add a repository Actions secret named `FOOTBALL_DATA_TOKEN`. The current football-data.org integration provides fixtures and team match results; it does **not** provide reliable individual player statistics, live injuries, lineups, or player availability. Those require a separate data provider and possibly a different subscription.

Predictions are local statistical estimates, not guaranteed outcomes. When a team has fewer than 5 available recent matches, the model uses the available sample and league-average fallback. The refresh workflow can also be run manually from **Actions → Refresh football data → Run workflow**.

Personal notes and manually created records are saved in the current browser using localStorage; they do not automatically sync between devices. Export backups regularly.

This is a personal analysis tool, not betting advice. Accuracy statistics only describe saved predictions and do not guarantee future outcomes.

## Contributing
Issues and pull requests are welcome. Please include clear reproduction steps for bug reports.

## License
MIT. See [LICENSE](LICENSE).
