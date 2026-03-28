import { readFileSync } from 'fs';
import { getBot, formatEditComment, getPageUrl } from '../lib/client.mjs';

export default async function updatePage(args) {
  const title = args._[0];
  const source = args['source-file'] ? readFileSync(args['source-file'], 'utf-8') : args.source;
  const latestId = args['latest-id'];
  if (!title || !source || !latestId) {
    throw new Error('Usage: update-page <title> --source <content> [--source-file <path>] --latest-id <id> [--comment <msg>]');
  }

  const { bot } = await getBot();
  const response = await bot.update(
    title,
    source,
    formatEditComment('update-page', args.comment)
  );

  return {
    title,
    url: await getPageUrl(title),
    result: response.edit?.result,
    newRevId: response.edit?.newrevid,
    newTimestamp: response.edit?.newtimestamp,
  };
}
