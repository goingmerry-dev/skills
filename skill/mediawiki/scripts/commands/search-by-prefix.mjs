import { getBot } from '../lib/client.mjs';

export default async function searchByPrefix(args) {
  const prefix = args._[0];
  if (!prefix) throw new Error('Usage: search-by-prefix <prefix> [--limit <n>] [--namespace <id>]');

  const { bot } = await getBot();
  const params = {
    action: 'query',
    list: 'allpages',
    apprefix: prefix,
    aplimit: args.limit ? String(args.limit) : '10',
  };

  if (args.namespace !== undefined) {
    params.apnamespace = String(args.namespace);
  }

  const result = await bot.request(params);
  const pages = result.query?.allpages || [];

  return {
    titles: pages.map(p => p.title),
  };
}
