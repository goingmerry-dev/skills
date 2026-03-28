import { getBot } from '../lib/client.mjs';

export default async function getPageHistory(args) {
  const title = args._[0];
  if (!title) throw new Error('Usage: get-page-history <title> [--older-than <id>] [--newer-than <id>] [--filter <tag>]');

  const { bot } = await getBot();

  const params = {
    action: 'query',
    titles: title,
    prop: 'revisions',
    rvprop: 'ids|timestamp|user|userid|comment|size',
    rvlimit: '20',
  };

  if (args['older-than']) params.rvendid = String(args['older-than']);
  if (args['newer-than']) params.rvstartid = String(args['newer-than']);
  if (args.filter) params.rvtag = args.filter;

  const response = await bot.request(params);
  const pages = response.query?.pages;
  if (!pages) throw new Error('No response from API');

  const pageId = Object.keys(pages)[0];
  if (pageId === '-1') throw new Error(`Page "${title}" not found`);

  const revisions = pages[pageId].revisions || [];

  // Calculate delta (size difference between consecutive revisions)
  return {
    revisions: revisions.map((rev, i) => ({
      id: rev.revid,
      timestamp: rev.timestamp,
      user: rev.user,
      userId: rev.userid,
      comment: rev.comment,
      size: rev.size,
      delta: i < revisions.length - 1 ? rev.size - revisions[i + 1].size : null,
    })),
  };
}
