// tiktokSession.js
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sbClient, { BASE_DIR } from './streamerbot.js';
import { log } from './logger.js';

const SB_TOAST_ACTION_NAME = 'TikTok.bot ⬦ [7] Toast Notifications';
const SB_TOAST_ACTION_ID = 'fa881d6c-435b-4ca8-beba-11585029be81';
const SB_SETUP_ACTION_NAME = 'TikTok.bot ⬥ [0] Setup (Edit Config)';
const SB_SETUP_ACTION_ID = 'cd8207b5-8478-48f4-9bdf-4db073d04b35';
const LOGIN_TIMEOUT_MS = 5 * 60 * 1000;
const DEBUG_PORT = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// First match wins
function findBrowser() {
  const pf = process.env['ProgramFiles'] ?? 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)';
  const local = process.env['LOCALAPPDATA'] ?? '';

  const candidates = [
    { name: 'chrome', exe: path.join(pf, 'Google\\Chrome\\Application\\chrome.exe') },
    { name: 'chrome', exe: path.join(pf86, 'Google\\Chrome\\Application\\chrome.exe') },
    { name: 'chrome', exe: path.join(local, 'Google\\Chrome\\Application\\chrome.exe') },
    { name: 'brave', exe: path.join(pf, 'BraveSoftware\\Brave-Browser\\Application\\brave.exe') },
    { name: 'brave', exe: path.join(pf86, 'BraveSoftware\\Brave-Browser\\Application\\brave.exe') },
    { name: 'brave', exe: path.join(local, 'BraveSoftware\\Brave-Browser\\Application\\brave.exe') },
    { name: 'edge', exe: path.join(pf86, 'Microsoft\\Edge\\Application\\msedge.exe') },
    { name: 'edge', exe: path.join(pf, 'Microsoft\\Edge\\Application\\msedge.exe') },
  ];
  return candidates.find((b) => b.exe && fs.existsSync(b.exe));
}

// Minimal Chrome DevTools Protocol client (uses Node's built-in WebSocket, Node 22+)
function cdpConnect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map();
    let nextId = 0;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      pending.get(msg.id)?.(msg);
      pending.delete(msg.id);
    };
    ws.onerror = () => reject(new Error('DevTools connection failed.'));
    ws.onopen = () =>
      resolve({
        send: (method, params = {}) =>
          new Promise((res) => {
            const id = ++nextId;
            pending.set(id, res);
            ws.send(JSON.stringify({ id, method, params }));
          }),
        close: () => ws.close(),
      });
  });
}

async function captureSession() {
  const browser = findBrowser();

  if (!browser) {
    log.streamerbot.error('No supported browser found (Chrome, Brave or Edge).');
    return null;
  }
  
  const profileDir = path.join(BASE_DIR, `tiktok-login-session-${browser.name}`);
  fs.mkdirSync(profileDir, { recursive: true });

  const child = spawn(
    browser.exe,
    [
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      'https://www.tiktok.com/login',
    ],
    { stdio: 'ignore' }
  );

  const deadline = Date.now() + LOGIN_TIMEOUT_MS;
  let client;

  try {
    // Wait for the browser's debugging endpoint to come up
    let wsUrl;
    while (!wsUrl) {
      try {
        const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
        wsUrl = (await res.json()).webSocketDebuggerUrl;
      } catch {
        if (Date.now() > deadline) {
          log.streamerbot.error('Browser did not start.');
          return null;
        }
        await sleep(500);
      }
    }

    client = await cdpConnect(wsUrl);
    console.log('Log in to TikTok in the browser window...');

    // Poll cookies until the login session appears
    while (true) {
      const res = await client.send('Storage.getCookies');
      const cookies = res.result?.cookies ?? [];
      const isTikTok = (c) => c.domain.endsWith('tiktok.com');

      const sessionId = cookies.find((c) => c.name === 'sessionid' && isTikTok(c))?.value;
      if (sessionId) {
        const ttTargetIdc =
          cookies.find((c) => c.name === 'tt-target-idc' && isTikTok(c))?.value ?? '';
        return { sessionId, ttTargetIdc };
      }

      if (Date.now() > deadline) {
        log.streamerbot.error('Timed out waiting for TikTok login.');
        return null;
      }
      await sleep(2000);
    }
  } finally {
    if (client) {
      await client.send('Browser.close').catch(() => {});
      client.close();
    }
    if (child.exitCode === null) child.kill();
  }
}

let running = false;

sbClient.on('General.Custom', async ({ data }) => {
  if (data?.action !== 'tiktokLogin') return;

  if (running) {
    console.log('TikTok session capture already running, ignoring request.');
    return;
  }

  running = true;
  try {
    const session = await captureSession();

    if (!session) {
      await sbClient.doAction(
        { id: SB_TOAST_ACTION_ID, name: SB_TOAST_ACTION_NAME },
        { toastType: 'error', title: '⚠️ TikTok Log in Error!', message: 'Check logs for more details...' }
      );
      return;
    }

    await sbClient.doAction(
      { id: SB_SETUP_ACTION_ID, name: SB_SETUP_ACTION_NAME },
      { sessionId: session.sessionId, ttTargetIdc: session.ttTargetIdc, }
    );

    console.log('TikTok session sent to Streamer.bot.');
  } catch (error) {
    log.streamerbot.error('TikTok session step failed:', error);
  } finally {
    running = false;
  }
});
