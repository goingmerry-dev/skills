import { getBot } from '../lib/client.mjs';

export default async function getPage(args) {
  const title = args._[0];
  if (!title) throw new Error('Usage: get-page <title> [--content source|html|none] [--metadata]');

  const content = args.content || 'source';
  const metadata = args.metadata || false;

  if (content === 'none' && !metadata) {
    throw new Error('When content is "none", --metadata must be set');
  }

  const { bot } = await getBot();

  const rvprop = ['ids', 'timestamp'];
  if (content === 'source') rvprop.push('content');

  const params = {
    action: 'query',
    titles: title,
    prop: 'revisions|info',
    rvprop: rvprop.join('|'),
    rvlimit: '1',
  };

  if (content === 'html') {
    params.prop += '|extracts';
    params.exlimit = '1';
  }

  const response = await bot.request(params);
  const pages = response.query?.pages;
  if (!pages) throw new Error('No response from API');

  const pageId = Object.keys(pages)[0];
  if (pageId === '-1') throw new Error(`Page "${title}" not found`);

  const page = pages[pageId];
  const revision = page.revisions?.[0];

  const result = {};

  if (metadata) {
    result.id = page.pageid;
    result.title = page.title;
    result.latestRevisionId = revision?.revid;
    result.latestTimestamp = revision?.timestamp;
    result.contentModel = page.contentmodel;
  }

  if (content === 'source' && revision) {
    // mwbot returns content in '*' field for older MW versions, 'content' for newer
    result.source = revision['*'] ?? revision.content ?? null;
  } else if (content === 'html') {
    // Fetch parsed HTML separately
    const parseResponse = await bot.request({
      action: 'parse',
      page: title,
      prop: 'text',
    });
    result.html = parseResponse.parse?.text?.['*'] ?? null;
  }

  return result;
}
