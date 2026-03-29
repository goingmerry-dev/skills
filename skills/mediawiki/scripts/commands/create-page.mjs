import { readFileSync } from 'fs';
import { getBot, formatEditComment, getPageUrl } from '../lib/client.mjs';

export default async function createPage(args) {
  const title = args._[0];
  const source = args['source-file'] ? readFileSync(args['source-file'], 'utf-8') : args.source;
  if (!title || !source) {
    throw new Error('Usage: create-page <title> --source <content> [--source-file <path>] [--comment <msg>]');
  }

  const { bot } = await getBot();
  const response = await bot.create(
    title,
    source,
    formatEditComment('create-page', args.comment)
  );

  return {
    title,
    url: await getPageUrl(title),
    result: response.edit?.result,
    newRevId: response.edit?.newrevid,
    newTimestamp: response.edit?.newtimestamp,
  };
}
