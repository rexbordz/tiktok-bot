import {
  addIfHasValue,
  extractBadgeLevels,
  filterBadges,
  filterEmotes,
  addUserIdentityArgs,
  getProfilePictureUrl,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";

async function handleRoomPin(data) {
  try {
    const outerCommon = data?.common;
    const chatMessage = data?.chatMessage;
    const user = chatMessage?.user;
    const userIdentity = chatMessage?.userIdentity;
    const badges = user?.badgeList ?? user?.badges ?? [];
    const emotes = chatMessage?.emotes ?? [];
    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};
    args.eventType = outerCommon?.method ?? "WebcastRoomPinMessage";
    addIfHasValue(args, "createTime", outerCommon?.createTime);
    addIfHasValue(args, "msgId", outerCommon?.msgId);
    addIfHasValue(args, "userId", user?.id ?? user?.userId);
    addIfHasValue(args, "uniqueId", user?.displayId ?? user?.uniqueId);
    addIfHasValue(args, "nickname", user?.nickname);

    const profilePictureUrl = getProfilePictureUrl(user);
    if (profilePictureUrl) args.profilePictureUrl = profilePictureUrl;

    addUserIdentityArgs(args, userIdentity);

    if (data?.method === "WebcastGiftMessage") {
      args.comment = data?.giftMessage?.common?.describe ?? "";
    } else {
      args.comment = chatMessage?.content ?? chatMessage?.comment ?? "";
    }

    addIfHasValue(args, "method", data?.method);
    addIfHasValue(args, "pinTime", data?.pinTime);
    addIfHasValue(args, "pinId", data?.pinMsgId ?? data?.pinId);
    addIfHasValue(args, "displayDuration", data?.displayDuration);
    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);

    args.badges = filterBadges(badges);
    args.emotes = filterEmotes(emotes);
    args.eventName =
      Number(data?.displayDuration ?? 0) === 0
        ? "TikTokMessageUnpinned"
        : "TikTokMessagePinned";

    sbClient.executeCodeTrigger(args.eventName, args);
  } catch {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.ROOM_PIN, handleRoomPin);
}

export { register };
