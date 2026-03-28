import { getBot } from '../lib/client.mjs';

export default async function getRevision(args) {
  const revisionId = args._[0];
  if (!revisionId) throw new Error('Usage: get-revision <id> [--content source|html|none] [--metadata]');

  const content = args.content || 'source';
  const metadata = args.metadata || false;

  if (content === 'none' && !metadata) {
    throw new Error('When content is "none", --metadata must be set');
  }

  const { bot } = await getBot();

  const rvprop = ['ids', 'timestamp', 'user', 'userid', 'comment', 'size', 'flags'];
  if (content === 'source') rvprop.push('content');

  const response = await bot.request({
    action: 'query',
    revids: String(revisionId),
    prop: 'revisions',
    rvprop: rvprop.join('|'),
  });

  const pages = response.query?.pages;
  if (!pages) throw new Error('No response from API');

  const pageId = Object.keys(pages)[0];
  if (pageId === '-1') throw new Error(`Revision ${revisionId} not found`);

  const page = pages[pageId];
  const rev = page.revisions?.[0];
  if (!rev) throw new Error(`Revision ${revisionId} not found`);

  const result = {};

  if (metadata) {
    result.id = rev.revid;
    result.pageId = page.pageid;
    result.pageTitle = page.title;
    result.userId = rev.userid;
    result.userName = rev.user;
    result.timestamp = rev.timestamp;
    result.comment = rev.comment;
    result.size = rev.size;
    result.minor = rev.minor !== undefined;
  }

  if (content === 'source') {
    result.source = rev['*'] ?? rev.content ?? null;
  } else if (content === 'html') {
    const parseResponse = await bot.request({
      action: 'parse',
      oldid: String(revisionId),
      prop: 'text',
    });
    result.html = parseResponse.parse?.text?.['*'] ?? null;
  }

  return result;
}
