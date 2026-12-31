import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StreamerbotClient } from '@streamerbot/client';
import { log } from './logger.js';

// The directory containing the compiled .exe (or project base in dev)
const isCompiled = typeof Bun !== 'undefined' && (Bun.main.includes('~BUN') || Bun.main.includes('$bunfs'));
const BASE_DIR = isCompiled
  ? path.dirname(process.execPath)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function findStreamerBotRoot(startDir) {
  let currentDir = startDir;

  while (true) {
    if (existsSync(path.join(currentDir, 'Streamer.bot.exe'))) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      return null;
    }

    currentDir = parentDir;
  }
}

const SB_ROOT = findStreamerBotRoot(BASE_DIR);
let websockets = {};

if (SB_ROOT) {
  console.log('Streamer.bot root found:', SB_ROOT);
  const settingsPath = path.join(SB_ROOT, 'data', 'settings.json');
  try {
    const settingsText = readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
    const settings = JSON.parse(settingsText);
    websockets = settings?.websockets ?? {};
  } catch (err) {
    console.warn(`Could not read Streamer.bot settings at ${settingsPath}: ${err.message}. Using default WebSocket settings.`);
  }
} else {
  console.warn('Could not locate Streamer.bot.exe in any parent directory. Using default WebSocket settings.');
}

const host = websockets.address || '127.0.0.1';
const port = Number(websockets.port) || 8080;
const endpoint = websockets.endpoint || '/';
const password = websockets.authPassword || '';

const sbClient = new StreamerbotClient({
  host,
  port,
  endpoint,
  ...(password ? { password } : {}),

  onConnect: async () => {
    console.log(`Successfully connected to Streamer.bot's websocket server (${host}:${port})...`);
    try {
      const { loadCommandDefinitions } = await import('./events/commands.js');
      loadCommandDefinitions();
    } catch (err) {
      log.streamerbot.error('Could not load TikTok chat commands:', err);
    }

    try {
      const { notifyAppLaunched } = await import('./tiktok.js');
      await notifyAppLaunched();
    } catch (err) {
      log.streamerbot.error('Could not run the launch toast action:', err);
    }

    try {
      const { sendGiftList } = await import('./tiktok.js');
      await sendGiftList();
    } catch (err) {
      log.streamerbot.error(
        'Could not fetch available TikTok gifts or run the init action:', err, 
      );
    }
  }
 
});

export { BASE_DIR, SB_ROOT, sbClient };
export default sbClient;
