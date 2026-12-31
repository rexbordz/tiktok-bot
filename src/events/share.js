import {
  addIfNotEmpty,
  addIfHasValue,
  extractBadgeLevels,
  filterBadges,
  addCommonUserArgs,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";

async function handleShare(data) {
  try {
    const user = data?.user;
    const common = data?.common;
    const badges = user?.badgeList ?? user?.badges ?? [];
    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};
    args.eventType = common?.method ?? "WebcastSocialMessage";
    args.socialEventType = "share";
    addCommonUserArgs(args, common, user);

    const defaultPattern = common?.displayText?.defaultPattern;
    addIfNotEmpty(args, "defaultPattern", defaultPattern);
    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);
    addIfHasValue(args, "shareCount", data?.shareCount);
    args.badges = filterBadges(badges);
    args.eventName = "TikTokShare";

    sbClient.executeCodeTrigger(args.eventName, args);
  } catch {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.SHARE, handleShare);
}

export { register };
