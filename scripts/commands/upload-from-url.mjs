import { getBot, formatEditComment } from '../lib/client.mjs';

export default async function uploadFromUrl(args) {
  const url = args._[0];
  const title = args._[1];
  const text = args.text;

  if (!url || !title || !text) {
    throw new Error('Usage: upload-from-url <url> <title> --text <wikitext> [--comment <msg>]');
  }

  const { bot } = await getBot();

  try {
    const result = await bot.request({
      action: 'upload',
      filename: title,
      url,
      text,
      comment: formatEditComment('upload-from-url', args.comment),
      token: bot.editToken,
    });
    return result;
  } catch (err) {
    if (err.message && err.message.includes('copyuploaddisabled')) {
      throw new Error(
        'Upload by URL is disabled for this wiki. Download the file locally first, then use upload-file.'
      );
    }
    throw err;
  }
}
