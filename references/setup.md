# MediaWiki Skill Setup

## Environment Variables

Configuration is stored in `<skill-path>/scripts/.env`. Copy the example file to get started:

```bash
cd <skill-path>/scripts
cp .env.example .env
```

Then edit `.env` with your settings.

### Required

```env
MEDIAWIKI_URL=https://wiki.example.com
```

The base URL of the wiki (no trailing slash). This is the only variable needed for read-only operations on public wikis.

### Optional

```env
MEDIAWIKI_SCRIPT_PATH=/w      # Default: /w
```

The path to MediaWiki's script directory. Most wikis use `/w`. Some use an empty string.

### Authentication (for write operations)

#### OAuth2 Token (preferred)

```env
MEDIAWIKI_TOKEN=your-oauth2-access-token
```

To obtain a token:
1. Go to `Special:OAuthConsumerRegistration/propose/oauth2` on your wiki
2. Select "This consumer is for use only by [YourUsername]"
3. Grant the permissions you need (create/edit pages, delete, upload, etc.)
4. After approval, you'll receive a Client ID, Client Secret, and Access Token
5. Use the Access Token as `MEDIAWIKI_TOKEN`

Note: OAuth2 requires the [OAuth extension](https://www.mediawiki.org/wiki/Extension:OAuth) to be installed on the wiki.

#### Bot Password (fallback)

```env
MEDIAWIKI_USERNAME=YourUsername@BotName
MEDIAWIKI_PASSWORD=generated-bot-password
```

To create bot credentials:
1. Go to `Special:BotPasswords` on your wiki
2. Create a new bot password with the permissions you need
3. Use the full bot username (format: `Username@BotName`) and the generated password

## First-Time Setup

1. Install dependencies and create `.env`:
   ```bash
   cd <skill-path>/scripts && npm install
   cp .env.example .env
   ```

2. Edit `.env` to set the wiki URL:
   ```env
   MEDIAWIKI_URL=https://en.wikipedia.org
   ```

3. Test the connection:
   ```bash
   node <skill-path>/scripts/mediawiki-cli.mjs get-wiki
   ```

4. Try a read operation:
   ```bash
   node <skill-path>/scripts/mediawiki-cli.mjs get-page "Main Page"
   ```

## Permissions Required by Operation

| Operation | Permission |
|-----------|-----------|
| get-page, search-page, search-by-prefix, get-page-history, get-revision, get-category-members, get-file | None (public wikis) |
| create-page | Create, edit, and move pages |
| update-page | Edit existing pages |
| delete-page, undelete-page | Delete pages, revisions, and log entries |
| upload-file | Upload new files |
| upload-from-url | Upload, replace, and move files |
