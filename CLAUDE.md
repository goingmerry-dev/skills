# Skills

A repository of agent skills for interacting with MediaWiki wikis (Wikipedia, private wikis, etc.).


## Project Structure

- `skill/` — A directotry of skills (SKILL.md, CLI scripts, references)
- `evals/` - Utils for running evals per skill (evals.json and setup scripts)


## Mediawiki Skill

### Project Structure

- `skill/mediawiki/` — The skill itself (SKILL.md, CLI scripts, references)
- `evals/mediawiki/evals.json` — Evals prompts
- `evals/mediawiki/test-instance` - `docker-compose.yml` + `setup-wiki.sh` — Setup local MediaWiki for testing



### Skill CLI

All MediaWiki operations go through `skill/mediawiki/scripts/mediawiki-cli.mjs`. It uses `mwbot` for API calls and `dotenv` for config. Credentials are never exposed to Claude.

Config is via environment variables in `skill/mediawiki/scripts/.env`:
- `MEDIAWIKI_URL` (required)
- `MEDIAWIKI_SCRIPT_PATH` (default: `/w`, set empty for wikis with no script path)
- `MEDIAWIKI_TOKEN` or `MEDIAWIKI_USERNAME`/`MEDIAWIKI_PASSWORD` for auth

### Development

```bash
# Start local wiki
bash evals/mediwiki/setup-wiki.sh

# Run CLI commands
cd skill/mediawiki/scripts
node mediawiki-cli.mjs get-page "Main Page"
```

### Testing

Run evals with Bash permissions enabled (`/permissions` → allow Bash). Evals use background subagents that need Bash access to run the CLI.
