import sbClient from './streamerbot.js';

const LOG_ACTION_NAME = 'TikTok.bot ⬦ [8] Logs';
const LOG_ACTION_ID = '59cbb75b-0d81-4dd0-9488-f5e41cba7e1d';

function stringify(value) {
  if (value instanceof Error) return value.stack || `${value.name}: ${value.message}`;
  if (typeof value === 'string') return value;
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';

  try {
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  } catch {
    return String(value);
  }
}

function write(level, consoleMethod, args, mirrorToStreamerBot) {
  console[consoleMethod](...args);
  if (!mirrorToStreamerBot) return;

  const logLine = args.map(stringify).join(' ');
  try {
    const result = sbClient.doAction(
      { id: LOG_ACTION_ID,
        name: LOG_ACTION_NAME },
      { logType: level, logLine },
    );
    Promise.resolve(result).catch((error) => {
      console.error('Could not send log to Streamer.bot:', error);
    });
  } catch (error) {
    console.error('Could not send log to Streamer.bot:', error);
  }
}

export const log = {
  info: (...args) => write('info', 'info', args, false),
  debug: (...args) => write('debug', 'debug', args, false),
  verbose: (...args) => write('verbose', 'debug', args, false),
  warn: (...args) => write('warn', 'warn', args, false),
  error: (...args) => write('error', 'error', args, false),

  streamerbot: {
    info: (...args) => write('info', 'info', args, true),
    debug: (...args) => write('debug', 'debug', args, true),
    verbose: (...args) => write('verbose', 'debug', args, true),
    warn: (...args) => write('warn', 'warn', args, true),
    error: (...args) => write('error', 'error', args, true),
  },
};
