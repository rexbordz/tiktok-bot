import {
  extractBadgeLevels,
  filterBadges,
  addCommonUserArgs,
  getProfilePictureUrl,
  addIfHasValue,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";
import { log } from "../logger.js";

async function handleSuperFanBox(data) {
  try {
    const common = data?.common;
    const displayText = common?.displayText;
    const envelopeInfo = data?.envelopeInfo;

    const userPiece = displayText?.pieces?.[0] ?? displayText?.piecesList?.[0];
    const user = userPiece?.userValue?.user;
    const badges = user?.badgeList ?? user?.badges ?? [];

    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};

    args.eventType = common?.method ?? "WebcastEnvelopeMessage";
    args.envelopeEventType = "superFanBox";

    addCommonUserArgs(args, common, user);

    addIfHasValue(args, "peopleCount", envelopeInfo?.peopleCount);
    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);

    // Override placeholder envelope avatar with actual sender avatar
    const sendUserAvatar = envelopeInfo?.sendUserAvatar;
    const sendUserAvatarUrl =
      sendUserAvatar?.urlList?.[0] ??
      getProfilePictureUrl({ profilePicture: sendUserAvatar });

    if (sendUserAvatarUrl) {
      args.profilePictureUrl = sendUserAvatarUrl;
    }

    args.badges = filterBadges(badges);
    args.eventName = "TikTokSuperFanBox";
    sbClient.executeCodeTrigger(args.eventName, args);

    // Sending args to Streamer.bot logs while not confirmed if it works as expected
    log.streamerbot.debug('[Super Fan Box]', data);
  } catch (err) {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.SUPER_FAN_BOX, handleSuperFanBox);
}

export { register };
