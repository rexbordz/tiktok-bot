import { readFileSync } from 'node:fs';
import { TikTokLiveConnection, ControlEvent, WebcastEvent } from 'tiktok-live-connector';
import { TikTokLiveApiSdk } from 'tiktok-live-api-sdk';
import sbClient, { BASE_DIR } from './streamerbot.js';
import { log } from './logger.js';

// ---------- Paths ----------
import path from 'node:path';
const CONFIG_PATH = path.join(BASE_DIR, 'config.json');
const SB_TOAST_ACTION_NAME = 'TikTok.bot ⬦ [7] Toast Notifications';
const SB_TOAST_ACTION_ID = 'fa881d6c-435b-4ca8-beba-11585029be81';
const SB_SETUP_ACTION_NAME = 'TikTok.bot ⬥ [0] Setup (Edit Config)';
const SB_SETUP_ACTION_ID = 'cd8207b5-8478-48f4-9bdf-4db073d04b35';
const SB_INIT_ACTION_NAME = 'TikTok.bot ⬦ [5] Init';
const SB_INIT_ACTION_ID = '552cf42e-3b89-40a7-8501-0ce2769df9a5';

// ---------- Config ----------
function readConfig() {
  return JSON.parse(readFileSync(CONFIG_PATH, 'utf8').replace(/^\uFEFF/, ''));
}

function configuredUniqueId(config) {
  return typeof config.uniqueId === 'string' ? config.uniqueId.trim() : '';
}

let uniqueId = configuredUniqueId(readConfig());
if (!uniqueId) {
  log.warn('App launched with no uniqueId set in config.json')
}

let connection;
const liveWatcher = new TikTokLiveConnection(uniqueId);
export { connection, liveWatcher };

async function getGiftList() {
  const currentUniqueId = configuredUniqueId(readConfig());
  if (!currentUniqueId) return null;

  const watcher = new TikTokLiveConnection(currentUniqueId);
  const gifts = await watcher.fetchAvailableGifts();

  return gifts.map((gift) => ({
    id: gift.id,
    name: gift.name,
    diamond_count: gift.diamond_count,
  }));
}

export async function sendGiftList() {
  const giftList = await getGiftList();

  if (!giftList) {
    log.streamerbot.warn('Skipping gift list send because config.uniqueId is missing.');
    return;
  }

  await sbClient.doAction(
    { id: SB_INIT_ACTION_ID, name: SB_INIT_ACTION_NAME },
    { args: giftList },
  );
}

export { getGiftList };

const POLL_INTERVAL_MS = 5000;
let stopped = false;
let polling = false;
let pollAgain = false;
let connectAttempt = null;
let onlineTriggerEnabled = false;
let registerConnectionEvents = async () => {};
let activeUniqueId = uniqueId;
let switchingConfig = false;

function registerConnectionHandlers(nextConnection, connectedUniqueId) {
  nextConnection.on(ControlEvent.CONNECTED, (state) => {
    const roomId = state?.roomId ?? 'unknown';
    const args = {
      toastType: "connection",
      uniqueId: connectedUniqueId,
      roomId,
    };
    sbClient.doAction({ name: SB_TOAST_ACTION_NAME }, args);
    log.streamerbot.info(`Connected to @${connectedUniqueId} (roomId: ${roomId})`);
  });

  nextConnection.on(ControlEvent.DISCONNECTED, () => {
    const args = {
      toastType: "disconnection",
      uniqueId: connectedUniqueId,
    };
    sbClient.doAction({ name: SB_TOAST_ACTION_NAME }, args);
    log.streamerbot.warn(`Disconnected from @${connectedUniqueId}'s stream`)
  });

  nextConnection.on(ControlEvent.ERROR, (err) => {
    const args = {
      toastType: "connectionError",
      uniqueId: connectedUniqueId,
    };
    sbClient.doAction({ id: SB_TOAST_ACTION_ID, name: SB_TOAST_ACTION_NAME }, args);
    log.streamerbot.error('Connection error:', err)
  });
  
  nextConnection.on(WebcastEvent.STREAM_END, () => handleStreamEnd(connectedUniqueId));
}

async function connectTikTok(config, connectedUniqueId, registerEvents) {
  if (connection?.isConnected || connection?.isConnecting) return;
  if (connectAttempt) return connectAttempt;
  const apiKey = typeof config.apiKey === 'string' ? config.apiKey.trim() : '';
  const sessionId = typeof config.sessionId === 'string' ? config.sessionId.trim() : '';
  const ttTargetIdc = typeof config.ttTargetIdc === 'string' ? config.ttTargetIdc.trim() : '';
  let options = {};

  if (apiKey && sessionId && ttTargetIdc) {
    process.env.WHITELIST_AUTHENTICATED_SESSION_ID_HOST ??= 'api.eulerstream.com';
    const tiktokLiveApi = new TikTokLiveApiSdk({ apiKey });
    options = {
      apiClients: { tiktokLive: tiktokLiveApi },
      authenticateWs: true,
      session: {
        cookie: {
          type: 'cookie',
          value: { sessionId, ttTargetIdc },
        },
      },
    };
    const signingHost = new URL(tiktokLiveApi.configuration.basePath).host;
    const whitelistHost = process.env.WHITELIST_AUTHENTICATED_SESSION_ID_HOST;
    if (whitelistHost !== signingHost) {
      throw new Error(`Authenticated websocket signing host mismatch: whitelist is "${whitelistHost}", signing server is "${signingHost}".`);
    }
    log.streamerbot.info(`Connecting to @${connectedUniqueId}'s stream with cookie authentication...`);
  } else {
    log.streamerbot.info(`Connecting to @${connectedUniqueId}'s stream without authentication.`);
  }

  try {
    activeUniqueId = connectedUniqueId;
    connection = new TikTokLiveConnection(connectedUniqueId, options);
    registerConnectionHandlers(connection, connectedUniqueId);
    await registerEvents?.(connection);
    await connection.connect();
  } catch (err) {
    log.streamerbot.error('Failed to connect:', err);
    try { await connection?.disconnect(); } catch {}
    throw err;
  }
}

async function waitForLive(registerEvents) {
  if (polling || stopped) return;
  polling = true;
  let warnedMissingUniqueId = false;
  while (!stopped) {
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    if (stopped) break;

    let pollConfig;
    let polledUniqueId;
    let isLive = false;
    try {
      pollConfig = readConfig();
      polledUniqueId = configuredUniqueId(pollConfig);
      if (!polledUniqueId) {
        if (!warnedMissingUniqueId) {
          console.warn('config.uniqueId is missing; waiting for a valid uniqueId...');
          warnedMissingUniqueId = true;
        }
        continue;
      }
      warnedMissingUniqueId = false;
      if (polledUniqueId !== uniqueId) {
        uniqueId = polledUniqueId;
        onlineTriggerEnabled = false;
        console.log(`Waiting for @${uniqueId} to go live...`);
      }
      isLive = await liveWatcher.fetchIsLive(polledUniqueId);
    } catch (err) {
      // Status checks are intentionally silent; the next check will retry.
      continue;
    }
    if (!isLive) {
      onlineTriggerEnabled = true;
      continue;
    }

    try {
      const connectionConfig = readConfig();
      const connectionUniqueId = configuredUniqueId(connectionConfig);
      if (!connectionUniqueId || connectionUniqueId !== polledUniqueId) continue;
      await connectTikTok(connectionConfig, connectionUniqueId, registerEvents);
      if (onlineTriggerEnabled) {
        sbClient.executeCodeTrigger('TikTokStreamOnline', { uniqueId: connectionUniqueId });
      }
      break;
    } catch {
      // Keep watching and retry if the connection cannot start.
    }
  }
  polling = false;
  if (pollAgain && !stopped) {
    pollAgain = false;
    void waitForLive(registerEvents);
  }
}

async function startTikTok(registerEvents) {
  registerConnectionEvents = registerEvents ?? (async () => {});
  stopped = false;
  const initialConfig = readConfig();
  const nextUniqueId = configuredUniqueId(initialConfig);

  if (nextUniqueId !== uniqueId) {
    onlineTriggerEnabled = false;
  }
  uniqueId = nextUniqueId;

  if (!uniqueId) {
    log.error('config.uniqueId is missing; waiting for a valid uniqueId.');
    void waitForLive(registerEvents);
    return;
  }

  let isLive = false;
  try {
    isLive = await liveWatcher.fetchIsLive(uniqueId);
  } catch {
    // Treat an unavailable initial status as offline and continue polling silently.
  }

  if (isLive) {
    const connectionConfig = readConfig();
    const connectionUniqueId = configuredUniqueId(connectionConfig);
    if (!connectionUniqueId) {
      log.streamerbot.warn('config.uniqueId is missing; waiting for a valid uniqueId.');
      void waitForLive(registerEvents);
      return;
    }
    if (connectionUniqueId !== uniqueId) {
      uniqueId = connectionUniqueId;
      onlineTriggerEnabled = false;
      console.log(`Waiting for @${uniqueId} to go live...`);
      void waitForLive(registerEvents);
      return;
    }
    await connectTikTok(connectionConfig, connectionUniqueId, registerEvents);
    return;
  }

  onlineTriggerEnabled = true;
  console.log(`Waiting for @${uniqueId} to go live...`);
  void waitForLive(registerEvents);
}

function handleStreamEnd(endedUniqueId = activeUniqueId) {
  console.log(`Stream ended for @${endedUniqueId}.`);
  sbClient.executeCodeTrigger('TikTokStreamEnd', { uniqueId: endedUniqueId });
  onlineTriggerEnabled = true;
  if (polling) pollAgain = true;
  console.log(`Waiting for @${uniqueId} to go live...`);
  void waitForLive(registerConnectionEvents);
}

async function disconnectTikTok() {
  stopped = true;
  await connection?.disconnect();
}

sbClient.on('Raw.ActionCompleted', async ({ data }) => {
    if (data?.success !== true ||
        (data.actionId !== SB_SETUP_ACTION_ID && data.name !== SB_SETUP_ACTION_NAME) ||
        switchingConfig) return;
    switchingConfig = true;
    try {
      const nextUniqueId = configuredUniqueId(readConfig());
      if (!nextUniqueId) {
        log.streamerbot.error('Config update completed without a valid uniqueId; TikTok connection was not restarted.');
        return;
      }
      if (nextUniqueId === uniqueId && nextUniqueId === activeUniqueId) return;
      await disconnectTikTok();
      await startTikTok(registerConnectionEvents);
      await sendGiftList();
    } catch (error) {
      log.streamerbot.error('Could not switch TikTok connection after config update:', error);
    } finally {
      switchingConfig = false;
    }
});


sbClient.on('General.Custom', async ({ data }) => {
  switch (data?.action) {
    case 'connect':
      if (connection?.isConnected || connection?.isConnecting) return;
      await startTikTok(registerConnectionEvents);
      break;

    case 'disconnect':
      await disconnectTikTok();
      break;

    case 'status':
      if (connection?.state?.isConnected) {
        await sbClient.doAction(
          { id: SB_TOAST_ACTION_ID, name: SB_TOAST_ACTION_NAME },
          { toastType: 'isConnected', 
            uniqueId: connection?.uniqueId,
            roomId: connection?.roomId,
          },
        );
      } else {
        await sbClient.doAction(
          { id: SB_TOAST_ACTION_ID, name: SB_TOAST_ACTION_NAME },
          { toastType: 'isNotConnected',
            uniqueId: configuredUniqueId(readConfig()),
          },
        );
      }

  }
});

async function notifyAppLaunched() {
  await sbClient.doAction(
    { id: SB_TOAST_ACTION_ID, name: SB_TOAST_ACTION_NAME },
    { toastType: 'launched', uniqueId: configuredUniqueId(readConfig()) },
  );
}

export { startTikTok, handleStreamEnd, disconnectTikTok, notifyAppLaunched };
