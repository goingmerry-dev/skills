import { getBot, formatEditComment } from '../lib/client.mjs';

export default async function deletePage(args) {
  const title = args._[0];
  if (!title) throw new Error('Usage: delete-page <title> [--comment <msg>]');

  const { bot } = await getBot();
  const result = await bot.request({
    action: 'delete',
    title,
    reason: formatEditComment('delete-page', args.comment),
    token: bot.editToken,
  });

  return { title: result.delete.title };
}
