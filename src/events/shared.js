function addIfNotEmpty(obj, key, value) {
  if (value !== undefined && value !== null && value !== "") {
    obj[key] = value;
  }
}

function addIfHasValue(obj, key, value) {
  if (value !== undefined && value !== null) {
    obj[key] = value;
  }
}

function addIfHasBool(obj, key, value) {
  if (typeof value === "boolean") {
    obj[key] = value;
  }
}

function getProfilePictureUrl(user) {
  return (
    user?.avatarThumb?.urlList?.[0] ??
    user?.avatar ??
    user?.profilePicture?.url?.[0] ??
    ""
  );
}

function addCommonUserArgs(args, common, user) {
  addIfHasValue(args, "createTime", common?.createTime);
  addIfHasValue(args, "msgId", common?.msgId);
  addIfHasValue(args, "userId", user?.id ?? user?.userId);
  addIfHasValue(args, "uniqueId", user?.displayId ?? user?.uniqueId);
  addIfHasValue(args, "nickname", user?.nickname);
  addIfNotEmpty(args, "profilePictureUrl", getProfilePictureUrl(user));
}

function addUserIdentityArgs(args, identity) {
  if (!identity) return;

  addIfHasBool(args, "isFollower", identity?.isFollowerOfAnchor);
  addIfHasBool(args, "isGiftGiver", identity?.isGiftGiverOfAnchor);
  addIfHasBool(args, "isSubscriber", identity?.isSubscriberOfAnchor);
  addIfHasBool(args, "isModerator", identity?.isModeratorOfAnchor);
  addIfHasBool(
    args,
    "isMutualFollowingWithAnchor",
    identity?.isMutualFollowingWithAnchor
  );
  addIfHasBool(args, "isAnchor", identity?.isAnchor);
}

function extractBadgeLevels(badges) {
  let topViewerRank = null;
  let gifterLevel = null;
  let fanClubLevel = null;

  if (!Array.isArray(badges)) {
    return { topViewerRank, gifterLevel, fanClubLevel };
  }

  for (const badge of badges) {
    const scene = badge?.sceneType ?? badge?.badgeScene ?? -1;

    switch (scene) {
      case 6: {
        const rankText =
          badge?.combine?.text?.defaultPattern ?? badge?.combine?.text?.key;
        if (typeof rankText === "string" && rankText.length > 0) {
          const number = rankText.replace("No. ", "").trim();
          const parsed = Number.parseInt(number, 10);
          if (!Number.isNaN(parsed)) {
            topViewerRank = parsed;
          }
        }
        break;
      }

      case 8: {
        const parsed = Number.parseInt(
          badge?.privilegeLogExtra?.level ?? badge?.logExtra?.level ?? "",
          10
        );
        if (!Number.isNaN(parsed)) {
          gifterLevel = parsed;
        }
        break;
      }

      case 10: {
        const parsed = Number.parseInt(
          badge?.privilegeLogExtra?.level ?? badge?.logExtra?.level ?? "",
          10
        );
        if (!Number.isNaN(parsed)) {
          fanClubLevel = parsed;
        }
        break;
      }
    }

    if (
      topViewerRank !== null &&
      gifterLevel !== null &&
      fanClubLevel !== null
    ) {
      break;
    }
  }

  return { topViewerRank, gifterLevel, fanClubLevel };
}

function filterBadges(badges) {
  const filtered = [];

  if (!Array.isArray(badges)) return filtered;

  for (const badge of badges) {
    if (!badge?.combine) continue;

    const badgeScene = badge?.sceneType ?? badge?.badgeScene ?? 0;
    const combine = badge?.combine ?? {};

    const filteredBadge = {
      badgeScene,
      url:
        combine?.icon?.urlList?.[0] ??
        combine?.icon?.url?.[0] ??
        "",
      str: combine?.str ?? "",
      backgroundColorCode: combine?.background?.backgroundColorCode ?? "",
      borderColorCode: combine?.background?.borderColorCode ?? "",
    };

    if (badgeScene === 6) {
      const text =
        combine?.text?.defaultPattern ?? combine?.text?.key ?? "";
      if (text) {
        filteredBadge.text = text;
      }
    }

    filtered.push(filteredBadge);
  }

  return filtered;
}

function filterEmotes(emotes) {
  const filtered = [];

  if (!Array.isArray(emotes)) return filtered;

  for (const emoteEntry of emotes) {
    filtered.push({
      placeInComment: emoteEntry?.index ?? emoteEntry?.placeInComment ?? -1,
      emoteId: emoteEntry?.emote?.emoteId ?? "",
      imageUrl:
        emoteEntry?.emote?.image?.urlList?.[0] ??
        emoteEntry?.emote?.image?.imageUrl ??
        "",
    });
  }

  return filtered;
}

export {
  addIfNotEmpty,
  addIfHasValue,
  addIfHasBool,
  getProfilePictureUrl,
  addCommonUserArgs,
  addUserIdentityArgs,
  extractBadgeLevels,
  filterBadges,
  filterEmotes,
};
