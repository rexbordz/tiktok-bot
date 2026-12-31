import {
  addIfHasValue,
  extractBadgeLevels,
  filterBadges,
  addCommonUserArgs,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";
import { log } from "../logger.js";

async function handleSuperFan(data) {
  try {
    console.log("[TikTok.bot][SuperFan] Received super fan event");

    const common = data?.common;
    const content = data?.content;

    const userPiece = content?.pieces?.[0] ?? content?.piecesList?.[0];
    const user = userPiece?.userValue?.user;
    const badges = user?.badgeList ?? user?.badges ?? [];

    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};

    args.eventType = "superFan";

    addCommonUserArgs(args, common, user);

    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);

    // --- Arrays (always present)
    args.badges = filterBadges(badges);

    args.eventName = "TikTokSuperFan";
    sbClient.executeCodeTrigger(args.eventName, args);

    // Sendings args to Streamer.bot logs while not confirmed if it works as expected
    log.streamerbot.debug('[Super Fan]', data);
  } catch (err) {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.SUPER_FAN, handleSuperFan);
}

export { register };
