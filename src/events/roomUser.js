import { addIfHasValue, getProfilePictureUrl } from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";

function filterRanksList(ranksList) {
  if (!Array.isArray(ranksList)) return [];

  return ranksList.map((entry) => {
    const user = entry?.user;

    return {
      coinCount: entry?.score ?? entry?.coinCount ?? 0,
      userId: user?.id ?? user?.userId ?? "",
      uniqueId: user?.displayId ?? user?.uniqueId ?? "",
      nickname: user?.nickname ?? "",
      profilePictureUrl: getProfilePictureUrl(user),
      rank: entry?.rank ?? 0,
      delta: entry?.delta ?? "",
    };
  });
}

async function handleRoomUser(data) {
  try {
    const common = data?.common;
    const ranks = data?.ranks ?? data?.ranksList ?? [];
    const args = {};

    args.eventType = common?.method ?? "WebcastRoomUserSeqMessage";
    addIfHasValue(args, "msgId", common?.msgId);
    addIfHasValue(args, "createTime", common?.createTime);
    addIfHasValue(args, "viewerCount", data?.total ?? data?.viewerCount);
    args.ranksList = filterRanksList(ranks);
    addIfHasValue(args, "popularity", data?.popularity);
    addIfHasValue(args, "totalUser", data?.totalUser);
    addIfHasValue(args, "anonymous", data?.anonymous);
    args.eventName = "TikTokRoomUser";

    sbClient.executeCodeTrigger(args.eventName, args);
  } catch {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.ROOM_USER, handleRoomUser);
}

export { register };
