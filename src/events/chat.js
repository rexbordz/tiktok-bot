import {
  addIfHasValue,
  extractBadgeLevels,
  filterBadges,
  filterEmotes,
  addCommonUserArgs,
  addUserIdentityArgs,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";
import { evaluateChatCommand } from "./commands.js";

async function handleChat(data) {
  try {
    const user = data?.user;
    const common = data?.common;
    const identity = data?.userIdentity;

    const badges = user?.badgeList ?? user?.badges ?? [];
    const emotes = data?.emotes ?? [];

    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};

    // --- Required schema
    args.eventType = common?.method ?? "WebcastChatMessage";

    addCommonUserArgs(args, common, user);
    addUserIdentityArgs(args, identity);

    // --- Message
    args.comment = data?.content ?? data?.comment ?? "";

    // --- Optional badge levels
    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);

    // --- Arrays (always present)
    args.badges = filterBadges(badges);
    args.emotes = filterEmotes(emotes);
    args.eventName = "TikTokChatMessage";

    sbClient.executeCodeTrigger(args.eventName, args);
    evaluateChatCommand(data);

  } catch {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.CHAT, handleChat);
}

export { register };
