import { readdir } from 'node:fs/promises';
import { log } from './logger.js';

let bundledEventModules = null;
try {
  bundledEventModules = import.meta.glob('./events/*.js'); // replaced at build time
} catch {
  // Plain Node (npm start): no glob, use readdir instead
}

let disconnectTikTok;

try {
  await import('./tiktokSession.js');
} catch (error) {
  log.streamerbot.error(`TikTok session module failed to load: ${error.message}`);
}

try {
  const tiktok = await import('./tiktok.js');
  const {
    startTikTok: start,
    disconnectTikTok: disconnect,
  } = tiktok;
  disconnectTikTok = disconnect;
  await start(registerEventModules);
} catch (error) {
  log.streamerbot.error(`TikTok startup failed: ${error.message}`);
}

async function getEventModules() {
  if (bundledEventModules) return bundledEventModules;

  const files = await readdir(new URL('./events/', import.meta.url));

  return Object.fromEntries(
    files
      .filter((file) => file.endsWith('.js'))
      .map((file) => [`./events/${file}`, () => import(new URL(`./events/${file}`, import.meta.url))])
  );
}

async function registerEventModules(connection) {
  const eventModules = await getEventModules();
  const eventPaths = Object.keys(eventModules)
    .filter((file) => !file.endsWith('/shared.js'))
    .sort();

  for (const file of eventPaths) {
    const eventModule = await eventModules[file]();

    if (typeof eventModule.register !== 'function') {
      throw new TypeError(`${file} must export register(connection)`);
    }

    eventModule.register(connection);
  }
}

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  try {
    await disconnectTikTok?.();
  } catch {
    // Ignore disconnect errors during shutdown.
  }
  process.exit(0);
});