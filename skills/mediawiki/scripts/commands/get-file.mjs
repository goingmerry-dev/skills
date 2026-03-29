import { getBot } from '../lib/client.mjs';

export default async function getFile(args) {
  const title = args._[0];
  if (!title) throw new Error('Usage: get-file <title>');

  const fileTitle = title.startsWith('File:') ? title : `File:${title}`;

  const { bot } = await getBot();
  const response = await bot.request({
    action: 'query',
    titles: fileTitle,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|timestamp|user|mediatype',
    iilimit: '1',
  });

  const pages = response.query?.pages;
  if (!pages) throw new Error('No response from API');

  const pageId = Object.keys(pages)[0];
  if (pageId === '-1') throw new Error(`File "${title}" not found`);

  const page = pages[pageId];
  const info = page.imageinfo?.[0];
  if (!info) throw new Error(`No file info for "${title}"`);

  return {
    title: page.title,
    url: info.url,
    descriptionUrl: info.descriptionurl,
    size: info.size,
    width: info.width,
    height: info.height,
    mime: info.mime,
    mediaType: info.mediatype,
    timestamp: info.timestamp,
    user: info.user,
  };
}
