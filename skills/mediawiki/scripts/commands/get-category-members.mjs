import { getBot } from '../lib/client.mjs';

export default async function getCategoryMembers(args) {
  const category = args._[0];
  if (!category) throw new Error('Usage: get-category-members <category> [--types file,page,subcat] [--namespaces 0,1,2]');

  const { bot } = await getBot();
  const categoryTitle = category.startsWith('Category:') ? category : `Category:${category}`;

  const params = {
    action: 'query',
    list: 'categorymembers',
    cmtitle: categoryTitle,
    cmlimit: '500',
  };

  if (args.types) {
    params.cmtype = args.types;
  }

  if (args.namespaces) {
    params.cmnamespace = args.namespaces;
  }

  const result = await bot.request(params);
  const members = result.query?.categorymembers || [];

  return {
    members: members.map(m => ({
      pageId: m.pageid,
      namespace: m.ns,
      title: m.title,
    })),
  };
}
