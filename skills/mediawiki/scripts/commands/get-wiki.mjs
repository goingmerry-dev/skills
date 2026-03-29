import { getConfig } from '../lib/client.mjs';

export default async function getWiki() {
  const config = getConfig();

  return {
    server: config.server,
    scriptPath: config.scriptPath,
    hasToken: !!config.token,
    hasCredentials: !!(config.username && config.password),
    authenticated: !!(config.token || (config.username && config.password)),
  };
}
