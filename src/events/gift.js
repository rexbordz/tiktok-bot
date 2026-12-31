import {
  addIfNotEmpty,
  addIfHasValue,
  extractBadgeLevels,
  filterBadges,
  addCommonUserArgs,
  addUserIdentityArgs,
} from "./shared.js";
import { WebcastEvent } from "tiktok-live-connector";
import sbClient from "../streamerbot.js";

function toRepeatEndInt(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    if (value === "") return null;
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function isFinalRepeat(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    if (value.trim() === "") return true;
    const lowered = value.trim().toLowerCase();
    if (lowered === "true") return true;
    if (lowered === "false") return false;
    const n = Number(value);
    return Number.isNaN(n) ? true : n !== 0;
  }
  return true;
}

async function handleGift(data) {
  try {
    const gift = data?.gift ?? data?.giftDetails;
    const giftId = data?.giftId?.toString() ?? gift?.id?.toString() ?? "";

    // Skip non-final combo updates for repeatable gifts.
    const isCombo =
      typeof gift?.combo === "boolean" ? gift.combo : gift?.giftType === 1;
    if (isCombo && !isFinalRepeat(data?.repeatEnd)) {
      return;
    }

    const user = data?.user;
    const common = data?.common;
    const userIdentity = data?.userIdentity;
    const giftDetails = data?.gift ?? data?.giftDetails;
    const badges = user?.badgeList ?? user?.badges ?? [];
    const { topViewerRank, gifterLevel, fanClubLevel } =
      extractBadgeLevels(badges);

    const args = {};
    args.eventType = common?.method ?? "WebcastGiftMessage";

    addCommonUserArgs(args, common, user);
    addUserIdentityArgs(args, userIdentity);

    const repeatEnd = toRepeatEndInt(data?.repeatEnd);
    if (repeatEnd !== null) args.repeatEnd = repeatEnd;

    addIfHasValue(args, "repeatCount", data?.repeatCount);
    addIfHasValue(args, "comboCount", data?.comboCount);

    const giftImageUrl =
      giftDetails?.image?.urlList?.[0] ?? giftDetails?.giftImage?.url?.[0];
    addIfNotEmpty(args, "giftImageUrl", giftImageUrl);

    addIfHasValue(args, "describe", giftDetails?.describe);
    addIfHasValue(args, "giftId", giftDetails?.id ?? data?.giftId);
    addIfHasValue(args, "giftType", giftDetails?.type ?? giftDetails?.giftType);
    addIfHasValue(args, "diamondCount", giftDetails?.diamondCount);
    addIfHasValue(args, "giftName", giftDetails?.name ?? giftDetails?.giftName);

    addIfHasValue(args, "topViewerRank", topViewerRank);
    addIfHasValue(args, "gifterLevel", gifterLevel);
    addIfHasValue(args, "fanClubLevel", fanClubLevel);
    args.badges = filterBadges(badges);

    args.eventName = "TikTokGift";
    sbClient.executeCodeTrigger("TikTokGift", args);

    if (giftId) {
      args.eventName = `TikTokGift_${giftId}`;
      sbClient.executeCodeTrigger(`TikTokGift_${giftId}`, args);
    }
  } catch {
    // TODO: Add error logging when a logging system is chosen.
  }
}

function register(connection) {
  connection.on(WebcastEvent.GIFT, handleGift);
}

export { register };
