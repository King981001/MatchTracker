# MatchTracker ⚽

A lightweight football prediction journal. Record your pre-match picks, enter final scores, and review your accuracy over time.

## Features
- Add matches, competitions, teams, kickoff times, and notes.
- Record 1X2 (home/draw/away) and over/under 2.5 goals predictions.
- Enter final scores and automatically grade settled picks.
- Review overall prediction accuracy and filter pending/settled matches.
- Export and import JSON backups.

## Run
No dependencies or build tools are required. Clone/download this repository and open `index.html` in a modern browser.

To publish with GitHub Pages: repository **Settings → Pages → Deploy from a branch → main → /(root)**.

## Data and limitations
Fixtures and recent results are fetched from football-data.org by a scheduled GitHub Actions workflow. The workflow refreshes the public JSON dataset every six hours. Add a repository Actions secret named `FOOTBALL_DATA_TOKEN` before the first run. The free API plan has request limits and competition/season restrictions; check your account access. Predictions are calculated locally from the most recent available team results and are estimates, not guaranteed outcomes. Personal notes and manually created records are saved in the current browser using localStorage; they do not automatically sync between devices. Export backups regularly.

This is a personal record and analysis tool, not betting advice. Accuracy statistics only describe saved predictions and do not guarantee future outcomes.

## Contributing
Issues and pull requests are welcome. Please include clear reproduction steps for bug reports.

## License
MIT. See [LICENSE](LICENSE).
