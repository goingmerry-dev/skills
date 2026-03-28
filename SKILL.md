---
name: mediawiki
description: Interact with any MediaWiki wiki (Wikipedia, Wikidata, private wikis). Use this skill whenever the user mentions wiki, mediawiki, wikipedia, wikitext, wiki pages, wiki categories, wiki revisions, or wants to read, search, edit, create, delete, or upload content on a MediaWiki site. Also use when the user references wiki-specific concepts like wikitext markup, page history, or category members.
---

# MediaWiki Skill

Read, search, edit, and manage pages on any MediaWiki wiki through a CLI that handles authentication and API calls.

## Setup

Before first use, install dependencies and configure the target wiki:
```bash
cd <this-skill>/scripts && npm install
cp .env.example .env
```

Edit `.env` to set your wiki URL and (optionally) authentication credentials:
```env
MEDIAWIKI_URL=https://en.wikipedia.org
```

For write operations, also set authentication in `.env`. See `references/setup.md` for OAuth2 and bot password configuration.

## CLI Location

All commands run via:
```bash
node <this-skill>/scripts/mediawiki-cli.mjs <command> [args]
```

## Operations

### Reading Pages

```bash
# Get page source (default)
node mediawiki-cli.mjs get-page "Page Title"

# Get page with metadata (includes revision ID needed for updates)
node mediawiki-cli.mjs get-page "Page Title" --metadata

# Get page as HTML
node mediawiki-cli.mjs get-page "Page Title" --content html

# Get metadata only (no content)
node mediawiki-cli.mjs get-page "Page Title" --content none --metadata
```

### Searching

```bash
# Full-text search
node mediawiki-cli.mjs search-page "search terms" --limit 10

# Prefix search (autocomplete-style)
node mediawiki-cli.mjs search-by-prefix "Page name start" --limit 10 --namespace 0
```

### Page History & Revisions

```bash
# Get recent revisions (20 at a time)
node mediawiki-cli.mjs get-page-history "Page Title"

# Paginate older
node mediawiki-cli.mjs get-page-history "Page Title" --older-than 12345

# Get a specific revision
node mediawiki-cli.mjs get-revision 12345 --metadata
```

### Categories & Files

```bash
# List category members
node mediawiki-cli.mjs get-category-members "Physics" --types page,subcat

# Get file info
node mediawiki-cli.mjs get-file "Example.jpg"
```

### Creating & Editing Pages (requires auth)

For multi-line wikitext content, write the content to a temp file first and use `--source-file`. This avoids shell escaping issues and preserves formatting:

```bash
# Create a new page (write content to file first for proper formatting)
node mediawiki-cli.mjs create-page "New Page" --source-file /tmp/page-content.txt --comment "Created page"

# Or inline for simple content
node mediawiki-cli.mjs create-page "New Page" --source "Simple one-line content" --comment "Created page"

# Update an existing page (requires latest revision ID to prevent edit conflicts)
node mediawiki-cli.mjs update-page "Page Title" --source-file /tmp/updated-content.txt --latest-id 12345 --comment "Updated section"
```

**Important workflow for updates:**
1. First run `get-page "Page Title" --metadata` to get the `latestRevisionId`
2. Then use that ID as `--latest-id` in the update command
3. This prevents overwriting someone else's concurrent edit

### Deleting & Restoring Pages (requires auth)

```bash
node mediawiki-cli.mjs delete-page "Page Title" --comment "Reason for deletion"
node mediawiki-cli.mjs undelete-page "Page Title" --comment "Reason for restoration"
```

### Uploading Files (requires auth)

```bash
# Upload from local disk
node mediawiki-cli.mjs upload-file "/path/to/file.png" "File:Example.png" --text "File description in wikitext" --comment "Upload reason"

# Upload from URL
node mediawiki-cli.mjs upload-from-url "https://example.com/image.png" "File:Example.png" --text "File description" --comment "Upload reason"
```

### Wiki Info

```bash
# Show current wiki configuration (credentials are never displayed)
node mediawiki-cli.mjs get-wiki
```

## Workflow Guidelines

- **Before editing**: Always `get-page --metadata` first to get the latest revision ID. Pass it as `--latest-id` to prevent edit conflicts.
- **Before write operations**: Confirm with the user before executing create, update, delete, or upload commands.
- **Search first**: When the user mentions a page but isn't sure of the exact title, use `search-page` or `search-by-prefix` to find it.

## Presenting Results

All commands output JSON. Parse the result and present it in a structured, readable way.

**When retrieving page content** (get-page, get-revision), present the actual wikitext or HTML content directly — don't paraphrase or summarize it unless the user explicitly asks for a summary. Show the raw source in a code block so the user can see exactly what's on the page:

```
# Page: Main Page

\`\`\`wikitext
<the actual page source here>
\`\`\`
```

If the user asks "what's on this page" or "show me the content", they want to see the actual content, not your interpretation of it.

**After write operations** (create, update, delete, upload), always include a summary with:
- **Title**: The page title
- **URL**: The page URL from the wiki (use `get-wiki` server + article path)
- **Revision ID**: The new revision ID
- **Timestamp**: When the action occurred
- **Content summary**: Brief description of what was created/changed

**Example after create-page:**
> Created **"Project Notes"**
> - URL: http://localhost:8080/index.php/Project_Notes
> - Revision ID: 10
> - Created at: 2026-03-28T15:30:00Z
> - Content: Q1 goals with 3 sections (Revenue, Product, Team), timeline table, and status tracking

**For search results and history**, present as tables with all relevant fields. Include page URLs, revision IDs, timestamps, users, and comments — don't omit fields from the JSON response.

## Quick Reference

| Command | Auth | Description |
|---------|------|-------------|
| `get-page` | No | Get page content and/or metadata |
| `search-page` | No | Full-text search |
| `search-by-prefix` | No | Prefix/autocomplete search |
| `get-page-history` | No | Revision history |
| `get-revision` | No | Specific revision |
| `get-category-members` | No | List category members |
| `get-file` | No | File information and URLs |
| `create-page` | Yes | Create new page |
| `update-page` | Yes | Update existing page |
| `delete-page` | Yes | Delete page |
| `undelete-page` | Yes | Restore deleted page |
| `upload-file` | Yes | Upload from local disk |
| `upload-from-url` | Yes | Upload from web URL |
| `get-wiki` | No | Show current wiki config |
