# MediaWiki Skill for Claude Code

A Claude Code skill that lets Claude read, search, create, edit, delete, and upload content on any MediaWiki wiki.

## Features

| Command | Description | Auth Required |
|---------|-------------|:---:|
| `get-page` | Get page content (wikitext or HTML) and metadata | No |
| `search-page` | Full-text search | No |
| `search-by-prefix` | Prefix/autocomplete search | No |
| `get-page-history` | Revision history | No |
| `get-revision` | Specific revision content | No |
| `get-category-members` | List category members | No |
| `get-file` | File info and URLs | No |
| `create-page` | Create a new page | Yes |
| `update-page` | Update an existing page | Yes |
| `delete-page` | Delete a page | Yes |
| `undelete-page` | Restore a deleted page | Yes |
| `upload-file` | Upload from local disk | Yes |
| `upload-from-url` | Upload from web URL | Yes |
| `get-wiki` | Show current wiki config | No |

## Installation

### 1. Clone the repository

```bash
git clone <repo-url> mediawiki-skill
cd mediawiki-skill
```

### 2. Install dependencies

```bash
cd skill/mediawiki/scripts
npm install
```

### 3. Configure your wiki

Copy the example env file and edit it:

```bash
cp .env.example .env
```

Edit `.env` with your wiki URL and credentials:

```bash
# Required
MEDIAWIKI_URL=https://en.wikipedia.org

# Script path (default: /w, set empty for wikis without one)
MEDIAWIKI_SCRIPT_PATH=/w

# Authentication (pick one):

# Option A: OAuth2 token (preferred)
MEDIAWIKI_TOKEN=your-oauth2-access-token

# Option B: Bot password
MEDIAWIKI_USERNAME=YourUser@BotName
MEDIAWIKI_PASSWORD=your-bot-password
```

For read-only operations on public wikis, only `MEDIAWIKI_URL` is needed.

### 4. Add the skill to Claude Code

Add the skill path to your Claude Code configuration:

```bash
claude skill add /path/to/mediawiki-skill/skill/mediawiki
```

### 5. Verify

```bash
cd skill/mediawiki/scripts
node mediawiki-cli.mjs get-wiki
node mediawiki-cli.mjs get-page "Main Page"
```

## Local Development Wiki

A Docker Compose setup is included for testing with a local MediaWiki instance.

### Prerequisites

- Docker and Docker Compose

### Setup

```bash
bash setup-wiki.sh
```

This will:
1. Start MediaWiki + MariaDB containers on port 8080
2. Install MediaWiki and create an admin account
3. Enable uploads and bot passwords
4. Create a bot password and print the `.env` values

Copy the printed values into `skill/mediawiki/scripts/.env` and you're ready to test.

### Tear down

```bash
docker compose down -v
rm -f LocalSettings.php
```

## Authentication Setup

### OAuth2 Token (preferred)

1. Go to `Special:OAuthConsumerRegistration/propose/oauth2` on your wiki
2. Select "This consumer is for use only by [YourUsername]"
3. Grant the permissions you need
4. Use the Access Token as `MEDIAWIKI_TOKEN`

Requires the [OAuth extension](https://www.mediawiki.org/wiki/Extension:OAuth).

### Bot Password (fallback)

1. Go to `Special:BotPasswords` on your wiki
2. Create a bot password with the required permissions
3. Use `Username@BotName` as `MEDIAWIKI_USERNAME` and the generated password as `MEDIAWIKI_PASSWORD`

## License

MIT
