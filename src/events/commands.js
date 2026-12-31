import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BASE_DIR, SB_ROOT, sbClient } from '../streamerbot.js';
import { log } from '../logger.js';

let definitions = [];
const commands = new Map();
const statePath = path.join(BASE_DIR, 'tiktok-command-counters.json');
const counters = loadCounters();
const cooldowns = new Map();

function loadCommandDefinitions() {
  if (!SB_ROOT) {
    definitions = [];
    return definitions;
  }
  const file = path.join(SB_ROOT, 'data', 'commands.json');
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    const definitionList = Array.isArray(parsed?.commands) ? parsed.commands : [];
    definitions = definitionList.filter((item) => item && item.id);
    commands.clear();
    definitions.forEach((item) => commands.set(item.id, item.enabled === true));
    const enabled = definitions.filter((item) => item.enabled === true);
    console.log(`[Commands] Loaded ${enabled.length} enabled command(s).`);
    return enabled;
  } catch (error) {
    log.streamerbot.warn(`[Commands] Could not load ${file}: ${error.message}`);
    definitions = [];
    return definitions;
  }
}

function loadCounters() {
  if (!statePath || !existsSync(statePath)) return {};
  try {
    return JSON.parse(readFileSync(statePath, 'utf8'));
  } catch (error) {
    log.streamerbot.warn(`[Commands] Could not load counter state: ${error.message}`);
    return {};
  }
}

function saveCounters() {
  if (!statePath) return;
  try {
    writeFileSync(statePath, JSON.stringify(counters, null, 2), 'utf8');
  } catch (error) {
    log.streamerbot.warn(`[Commands] Could not save counter state: ${error.message}`);
  }
}

function matchCommand(definition, message) {
  const text = String(message ?? '');
  const aliases = String(definition.command ?? '').split(/\r?\n/).map((value) => value.trim()).filter((value) => value.length >= 2);
  const normalize = (value) => definition.caseSensitive ? value : value.toLocaleLowerCase();
  if (Number(definition.mode) === 1) {
    try {
      const flags = definition.caseSensitive ? '' : 'i';
      const match = new RegExp(definition.command, flags).exec(text);
      return match ? { command: definition.command, inputs: text.trim().split(/\s+/).filter(Boolean) } : null;
    } catch (error) {
      log.streamerbot.warn(`[Commands] Invalid regex for ${definition.id}: ${error.message}`);
      return null;
    }
  }
  for (const alias of aliases) {
    let matched = false;
    if (Number(definition.location) === 0) {
      const candidate = normalize(text);
      const command = normalize(alias);
      matched = candidate.startsWith(command) && (candidate.length === command.length || /\s/.test(text[alias.length]));
    }
    else if (Number(definition.location) === 1) matched = normalize(text) === normalize(alias);
    else if (Number(definition.location) === 2) {
      const candidate = normalize(text);
      const command = normalize(alias);
      let index = candidate.indexOf(command);
      while (index !== -1) {
        const before = index === 0 || /\s/.test(text[index - 1]);
        const afterIndex = index + alias.length;
        const after = afterIndex === text.length || /\s/.test(text[afterIndex]);
        if (before && after) { matched = true; break; }
        index = candidate.indexOf(command, index + 1);
      }
    }
    if (!matched) continue;
    const inputs = Number(definition.location) === 0
      ? text.slice(alias.length).trim().split(/\s+/).filter(Boolean)
      : text.trim().split(/\s+/).filter(Boolean);
    return { command: Number(definition.location) === 1 ? text.trim() : alias, inputs };
  }
  return null;
}

function permitted(definition, user, identity) {
  const groups = Array.isArray(definition.permittedGroups) ? definition.permittedGroups : [];
  const users = Array.isArray(definition.permittedUsers) ? definition.permittedUsers.map(String) : [];
  const deny = Number(definition.grantType) === 1;
  const broadcaster = identity?.isAnchor === true;
  const roles = {
    Moderators: identity?.isModeratorOfAnchor === true,
    Subscribers: identity?.isSubscriberOfAnchor === true,
    VIPs: false,
  };
  let allowed = groups.length === 0 && users.length === 0 ? !deny : false;
  if (groups.length) allowed ||= groups.some((group) => roles[group] === true);
  if (users.length) allowed ||= users.includes(String(user?.id ?? user?.userId ?? ''));
  if (deny && (groups.length || users.length)) allowed = !allowed;
  return broadcaster || allowed;
}

function trigger(eventName, args) {
  try { sbClient.executeCodeTrigger(eventName, args); }
  catch (error) { log.streamerbot.error(`[Commands] Trigger ${eventName} failed: ${error.message}`); }
}

function evaluate(data) {
  const message = data?.content ?? data?.comment ?? '';
  const user = data?.user ?? {};
  const identity = data?.userIdentity ?? {};
  const userId = String(user.id ?? user.userId ?? 'unknown');
  const nickname = user.nickname ?? '';
  const userName = user.displayId ?? user.uniqueId ?? '';
  const isMod = identity.isModeratorOfAnchor === true;
  const isSub = identity.isSubscriberOfAnchor === true;
  const isBroadcaster = identity.isAnchor === true;
  for (const definition of definitions) {
    if (!commands.get(definition.id)) continue;
    const match = matchCommand(definition, message);
    if (!match || !permitted(definition, user, identity)) continue;
    const now = Date.now();
    const userKey = `${definition.id}:${userId}`;
    const globalKey = `${definition.id}:global`;
    const userCooldown = Math.max(0, Number(definition.userCooldown) || 0) * 1000;
    const globalCooldown = Math.max(0, Number(definition.globalCooldown) || 0) * 1000;
    const userRemaining = isBroadcaster ? 0 : Math.max(0, (cooldowns.get(userKey) ?? 0) + userCooldown - now);
    const globalRemaining = isBroadcaster ? 0 : Math.max(0, (cooldowns.get(globalKey) ?? 0) + globalCooldown - now);
    if (userRemaining || globalRemaining) {
      const cdArgs = { command: match.command, commandId: definition.id, commandSource: 'tiktok', commandType: 'message', user: nickname, userName, userId, userType: 'tiktok', isSubscribed: isSub, isModerator: isMod, eventSource: 'tiktok', cooldownLeft: Math.ceil(Math.max(userRemaining, globalRemaining) / 1000), globalCooldownLeft: Math.ceil(globalRemaining / 1000), userCooldownLeft: Math.ceil(userRemaining / 1000), fromTikTok: true };
      trigger(`tiktokChatCommandCooldown.${definition.id}`, cdArgs);
      trigger('tiktokChatCommandCooldown', cdArgs);
      continue;
    }
    if (userCooldown) cooldowns.set(userKey, now);
    if (globalCooldown) cooldowns.set(globalKey, now);
    const saved = counters[definition.id] ?? { global: 0, users: {} };
    const globalCounter = (saved.global ?? 0) + 1;
    const userCounter = (saved.users?.[userId] ?? 0) + 1;
    if (definition.persistCounter) saved.global = globalCounter;
    if (definition.persistUserCounter) {
      saved.users ??= {};
      saved.users[userId] = userCounter;
    }
    counters[definition.id] = saved;
    if (definition.persistCounter || definition.persistUserCounter) saveCounters();
    const rawInput = match.inputs.join(' ');
    const args = { command: match.command, commandId: definition.id, commandSource: 'tiktok', commandType: 'message', rawInput, rawInputEscaped: rawInput, rawInputUrlEncoded: encodeURIComponent(rawInput), user: nickname, userName, userId, userType: 'tiktok', isSubscribed: isSub, isModerator: isMod, eventSource: 'command', msgId: data?.common?.msgId ?? '', message, counter: globalCounter, userCounter, fromTikTok: true };
    match.inputs.forEach((value, index) => Object.assign(args, { [`input${index}`]: value, [`inputEscaped${index}`]: value, [`inputUrlEncoded${index}`]: encodeURIComponent(value) }));
    trigger(`tiktokChatCommand.${definition.id}`, args);
    trigger('tiktokChatCommand', args);
  }
}

function evaluateChatCommand(data) { evaluate(data); }

function register() {
  // Command evaluation is invoked by the chat event handler.
}

sbClient.on('Application.CommandUpdated', ({ data }) => {
  if (commands.has(data.id)) commands.set(data.id, data.enabled === true);
});

sbClient.on('Application.CommandDeleted', ({ data }) => {
  commands.delete(data.id);
});

export {
  evaluateChatCommand,
  matchCommand,
  register,
  loadCommandDefinitions,
};
