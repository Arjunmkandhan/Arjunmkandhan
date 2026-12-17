# Contribution-square profile cards

Edit `config.json` to change profile content, project links or tech stack. The profile README and SVG cards are generated. The original README remains in Git history (commit 33bc1925e1dafd025d7ac55c26e0dbe8a386bcb6).

## Local preview

Requires Node 22+; no npm dependencies. Run `node profile/render.mjs` from the repository root, then `python3 -m http.server 8000` and open http://localhost:8000/profile/preview.html. With no data, cards display pending values. For actual data, set a GitHub token via the environment (never commit a token), run `node profile/fetch.mjs`, then render. For avatar conversion, install Pillow==11.3.0 in a Python virtual environment and run `python profile/avatar.py`. Uses the existing public GitHub avatar unless you add an optional public `profile/avatar.jpg`.

## Automation

The Profile cards workflow runs daily, on source changes, and manually. It uses the built-in GITHUB_TOKEN. If GitHub denies the account-level GraphQL query, configure a least-privilege token as the repository Actions secret PROFILE_TOKEN, then rerun. No private repository names or language data are collected. Contribution totals follow GitHub visibility settings. Stars and language bytes cover owned non-fork public repositories. The current streak allows today to be empty until the day finishes. Do not commit generated private data; profile/data is ignored.

Animated SVG uses internal CSS and respects reduced motion. GitHub may cache images or render them differently across clients. Stack tiles use text symbols and system monospace rather than external logo/font assets. Original inspiration is credited in the main README.
