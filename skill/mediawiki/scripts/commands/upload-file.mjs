import { getBot, formatEditComment } from '../lib/client.mjs';

export default async function uploadFile(args) {
  const filepath = args._[0];
  const title = args._[1];
  const text = args.text;

  if (!filepath || !title || !text) {
    throw new Error('Usage: upload-file <filepath> <title> --text <wikitext> [--comment <msg>]');
  }

  const { bot } = await getBot();
  const result = await bot.upload(
    title,
    filepath,
    formatEditComment('upload-file', args.comment),
    { text }
  );

  return {
    result: result.upload?.result,
    filename: result.upload?.filename,
  };
}
