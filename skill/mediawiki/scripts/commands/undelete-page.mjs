import { getBot, formatEditComment } from '../lib/client.mjs';

export default async function undeletePage(args) {
  const title = args._[0];
  if (!title) throw new Error('Usage: undelete-page <title> [--comment <msg>]');

  const { bot } = await getBot();
  const result = await bot.request({
    action: 'undelete',
    title,
    reason: formatEditComment('undelete-page', args.comment),
    token: bot.editToken,
  });

  return { title: result.undelete.title };
}
