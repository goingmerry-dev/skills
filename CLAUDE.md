# mediawiki-skill

A Claude Code skill for interacting with MediaWiki wikis (Wikipedia, private wikis, etc.).

## Project Structure

- `skill/mediawiki/` — The skill itself (SKILL.md, CLI scripts, references)
- `docker-compose.yml` + `setup-wiki.sh` — Local MediaWiki for testing
- `mediawiki-workspace/` — Eval results (gitignored)
- `MediaWiki-MCP-Server/` — Reference MCP server (gitignored, not ours)

## Skill CLI

All MediaWiki operations go through `skill/mediawiki/scripts/mediawiki-cli.mjs`. It uses `mwbot` for API calls and `dotenv` for config. Credentials are never exposed to Claude.

Config is via environment variables in `skill/mediawiki/scripts/.env`:
- `MEDIAWIKI_URL` (required)
- `MEDIAWIKI_SCRIPT_PATH` (default: `/w`, set empty for wikis with no script path)
- `MEDIAWIKI_TOKEN` or `MEDIAWIKI_USERNAME`/`MEDIAWIKI_PASSWORD` for auth

## Development

```bash
# Start local wiki
bash setup-wiki.sh

# Run CLI commands
cd skill/mediawiki/scripts
node mediawiki-cli.mjs get-page "Main Page"
```

## Testing

Run evals with Bash permissions enabled (`/permissions` → allow Bash). Evals use background subagents that need Bash access to run the CLI.
