import MWBot from 'mwbot';

function getEnvConfig() {
  const url = process.env.MEDIAWIKI_URL;
  if (!url) {
    throw new Error(
      'MEDIAWIKI_URL environment variable is required.\n' +
      'Example: export MEDIAWIKI_URL="https://en.wikipedia.org"'
    );
  }

  return {
    server: url.replace(/\/+$/, ''),
    scriptPath: process.env.MEDIAWIKI_SCRIPT_PATH !== undefined ? process.env.MEDIAWIKI_SCRIPT_PATH : '/w',
    token: process.env.MEDIAWIKI_TOKEN || null,
    username: process.env.MEDIAWIKI_USERNAME || null,
    password: process.env.MEDIAWIKI_PASSWORD || null,
  };
}

let cachedBot = null;
let cachedConfig = null;

export async function getBot() {
  if (cachedBot) return { bot: cachedBot, config: cachedConfig };

  const config = getEnvConfig();
  const bot = new MWBot();
  const apiUrl = `${config.server}${config.scriptPath}/api.php`;

  if (config.username && config.password) {
    await bot.loginGetEditToken({
      apiUrl,
      username: config.username,
      password: config.password,
    });
  } else {
    bot.setApiUrl(apiUrl);
  }

  cachedBot = bot;
  cachedConfig = config;
  return { bot, config };
}

export function formatEditComment(tool, comment) {
  const suffix = `(via ${tool} on mediawiki-skill)`;
  return comment ? `${comment} ${suffix}` : `Automated edit ${suffix}`;
}

export function getConfig() {
  return getEnvConfig();
}

let cachedArticlePath = null;

export async function getPageUrl(title) {
  if (!cachedArticlePath) {
    const { bot } = await getBot();
    const response = await bot.request({ action: 'query', meta: 'siteinfo', siprop: 'general' });
    cachedArticlePath = response.query.general.articlepath;
  }
  const config = getEnvConfig();
  const path = cachedArticlePath.replace('$1', encodeURIComponent(title.replace(/ /g, '_')));
  return `${config.server}${path}`;
}
