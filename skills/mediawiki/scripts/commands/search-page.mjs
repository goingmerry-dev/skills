import { getBot, getPageUrl } from '../lib/client.mjs';

export default async function searchPage(args) {
  const query = args._[0];
  if (!query) throw new Error('Usage: search-page <query> [--limit <n>]');

  const { bot } = await getBot();

  const params = {
    action: 'query',
    list: 'search',
    srsearch: query,
    srprop: 'snippet|titlesnippet|sectionsnippet',
    srlimit: args.limit ? String(args.limit) : '10',
  };

  const response = await bot.request(params);
  const results = response.query?.search || [];

  if (results.length === 0) {
    return { results: [], message: `No pages found for "${query}"` };
  }

  return {
    results: await Promise.all(results.map(async r => ({
      title: r.title,
      pageId: r.pageid,
      snippet: r.snippet?.replace(/<[^>]*>/g, ''),
      pageUrl: await getPageUrl(r.title),
    }))),
  };
}
