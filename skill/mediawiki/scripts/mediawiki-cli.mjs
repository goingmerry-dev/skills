#!/usr/bin/env node

import 'dotenv/config';
import getPage from './commands/get-page.mjs';
import createPage from './commands/create-page.mjs';
import updatePage from './commands/update-page.mjs';
import deletePage from './commands/delete-page.mjs';
import undeletePage from './commands/undelete-page.mjs';
import getPageHistory from './commands/get-page-history.mjs';
import getRevision from './commands/get-revision.mjs';
import searchPage from './commands/search-page.mjs';
import searchByPrefix from './commands/search-by-prefix.mjs';
import getCategoryMembers from './commands/get-category-members.mjs';
import getFile from './commands/get-file.mjs';
import uploadFile from './commands/upload-file.mjs';
import uploadFromUrl from './commands/upload-from-url.mjs';
import getWiki from './commands/get-wiki.mjs';

const COMMANDS = {
  'get-page': getPage,
  'create-page': createPage,
  'update-page': updatePage,
  'delete-page': deletePage,
  'undelete-page': undeletePage,
  'get-page-history': getPageHistory,
  'get-revision': getRevision,
  'search-page': searchPage,
  'search-by-prefix': searchByPrefix,
  'get-category-members': getCategoryMembers,
  'get-file': getFile,
  'upload-file': uploadFile,
  'upload-from-url': uploadFromUrl,
  'get-wiki': getWiki,
};

function parseArgs(argv) {
  const args = { _: [] };
  let i = 0;

  while (i < argv.length) {
    const arg = argv[i];

    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];

      if (next === undefined || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(arg);
    }

    i++;
  }

  return args;
}

async function main() {
  const [,, command, ...rest] = process.argv;

  if (!command || command === '--help' || command === '-h') {
    console.log(`Usage: mediawiki-cli.mjs <command> [args]

Commands:
  get-page <title> [--content source|html|none] [--metadata]
  create-page <title> --source <content> [--comment <msg>]
  update-page <title> --source <content> --latest-id <id> [--comment <msg>]
  delete-page <title> [--comment <msg>]
  undelete-page <title> [--comment <msg>]
  get-page-history <title> [--older-than <id>] [--newer-than <id>]
  get-revision <id> [--content source|html|none] [--metadata]
  search-page <query> [--limit <n>]
  search-by-prefix <prefix> [--limit <n>] [--namespace <id>]
  get-category-members <category> [--types file,page,subcat]
  get-file <title>
  upload-file <filepath> <title> --text <wikitext> [--comment <msg>]
  upload-from-url <url> <title> --text <wikitext> [--comment <msg>]
  get-wiki

Environment:
  MEDIAWIKI_URL          Wiki base URL (required)
  MEDIAWIKI_SCRIPT_PATH  Script path (default: /w)
  MEDIAWIKI_TOKEN        OAuth2 access token
  MEDIAWIKI_USERNAME     Bot username
  MEDIAWIKI_PASSWORD     Bot password`);
    process.exit(0);
  }

  const handler = COMMANDS[command];
  if (!handler) {
    console.error(`Unknown command: ${command}`);
    console.error(`Run with --help to see available commands`);
    process.exit(1);
  }

  const args = parseArgs(rest);

  try {
    const result = await handler(args);
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

main();
