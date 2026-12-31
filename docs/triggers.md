[← Back to README](../README.md) | **Triggers** | [Actions](./sb-actions.md) | [WebSocket API](./websocket-api.md)

# Triggers

## Overview

TikTok.bot exposes TikTok LIVE events as custom triggers in Streamer.bot found in `Custom > TikTok`. All custom triggers have `TikTok.bot` prefix in their names.

Each trigger includes a set of arguments (`args`) that can be used in actions, conditions, and overlays.

### Common Arguments

These arguments are present in most of the events listed in this page.

| Argument            | Type   | Description |
|--------------------|--------|------------|
| uniqueId           | string | TikTok username (without `@`) |
| nickname           | string | Display name of the user |
| userId             | string | Unique TikTok user ID |
| profilePictureUrl  | string | URL of the user's profile picture |
| createTime         | string | Timestamp of the event (Unix milliseconds) |
| msgId              | string | Unique identifier for the message/event |
| eventType          | string | Original TikTok event type (e.g., WebcastChatMessage) |
| topViewerRank      | number | The user's top viewer rank, if present in badges |
| gifterLevel        | number | The user's gifter level, if present in badges |
| fanClubLevel       | number | The user's club member level, if present in badges |
| badges             | array  | Array list of the user's TikTok badges (see [Badges](./websocket-api.md#badges)) |

## Trigger List

### Chat

Triggered when a user sends a message in the chat.

| Argument                     | Type    | Description |
|-----------------------------|---------|-------------|
| comment                     | string  | The chat message text |
| isFollower                  | boolean | Whether the user follows the streamer |
| isGiftGiver                 | boolean | Whether the user has gifted the streamer |
| isSubscriber                | boolean | Whether the user is a subscriber |
| isModerator                 | boolean | Whether the user is a moderator |
| isMutualFollowingWithAnchor | boolean | Whether the user and the streamer follow each other |
| isAnchor                    | boolean | Whether the user is the streamer/anchor |
| emotes                      | array   | Array list of emotes included in the chat message (see [Emotes](./websocket-api.md#emotes))|

See [Common Arguments](#common-arguments) 

---

### Gift

Triggered when a user sends a gift during the stream.

There are two types of gift event triggers in the gift category:

* Gift received (Any) - triggered for any gift event received

* Specific gift (e.g. `Rose [1]`) - triggered only for that specific gift event

> [!NOTE]
> TikTok sends multiple updates for repeatable (combo) gifts. This handler only fires when the gift is considered **final** (e.g., combo finished), so you won’t receive intermediate spam events.  

| Argument        | Type    | Description |
|-----------------|---------|-------------|
| repeatEnd       | number  | Indicates whether the gift combo has ended (`0` = false, `1` = true) |
| repeatCount     | number  | Number of times the gift has been repeated |
| comboCount      | number  | Current combo count for the gift |
| giftImageUrl    | string  | URL of the gift image |
| describe        | string  | Description text of the gift (`Sent {giftName}`) |
| giftId          | number  | Unique identifier of the gift |
| giftType        | number  | Type of gift (e.g., 1 = repeatable/combo gift) |
| diamondCount    | number  | Diamond/coin value of the gift |
| giftName        | string  | Name of the gift |
| isFollower      | boolean | Whether the user follows the streamer |
| isGiftGiver     | boolean | Whether the user has gifted the streamer |
| isSubscriber    | boolean | Whether the user is a subscriber |
| isModerator     | boolean | Whether the user is a moderator |
| isMutualFollowingWithAnchor | boolean | Whether the user and the streamer follow each other |
| isAnchor        | boolean | Whether the user is the streamer/anchor |

See [Common Arguments](#common-arguments) 

---

### Follow

Triggered when a user follows the stream.

See [Common Arguments](#common-arguments) 

---

### Like

Triggered when a user sends likes to the stream.

| Argument        | Type    | Description |
|-----------------|---------|-------------|
| likeCount       | number  | Number of likes in this event |
| totalLikeCount  | number  | Total accumulated likes on the stream |

See [Common Arguments](#common-arguments) 

---

### Share

Triggered when a user shares the stream.

| Argument        | Type    | Description |
|-----------------|---------|-------------|
| shareCount      | number  | Number of shares in this event |

See [Common Arguments](#common-arguments) 

---

### Join

Triggered when a user joins the stream.

| Argument        | Type    | Description |
|-----------------|---------|-------------|
| memberCount     | number  | Total number of members/viewers after the join event |

See [Common Arguments](#common-arguments) 

---

### Viewer Count (Room User)

Triggered every 2 seconds with stream statistics updates.

| Argument      | Type    | Description |
|---------------|---------|-------------|
| viewerCount   | number  | Current number of viewers in the stream |
| ranksList     | array   | List of ranked users with coin counts and profile info |
| popularity    | number  | Popularity metric of the stream |
| totalUser     | number  | Total number of unique users who have seen the stream |
| anonymous     | number  | Number of viewers that are not logged in |

---

### Pinned Message

Triggered when a message is pinned in the stream.

| Argument                     | Type    | Description |
|-----------------------------|---------|-------------|
| comment                     | string  | The pinned message text (from chat or gift event) |
| method                      | string  | Whether the pinned message is a chat or gift event (e.g., WebcastChatMessage or WebcastGiftMessage) |
| pinTime                     | number  | Timestamp indicating when the message was pinned |
| pinId                       | string  | Unique identifier for the pinned message |
| displayDuration             | number  | Duration (in seconds) the pin is displayed |
| isFollower                  | boolean | Whether the user follows the streamer |
| isGiftGiver                 | boolean | Whether the user has gifted the streamer |
| isSubscriber                | boolean | Whether the user is a subscriber |
| isModerator                 | boolean | Whether the user is a moderator |
| isMutualFollowingWithAnchor | boolean | Whether the user and the streamer follow each other |
| isAnchor                    | boolean | Whether the user is the streamer |
| emotes                      | array   | Array list of emotes included in the pinned message (see [Emotes](./websocket-api.md#emotes))|

See [Common Arguments](#common-arguments) 

---

### Super Fan

Triggered when a user subscribes as a super fan.

| Argument        | Type    | Description |
|-----------------|---------|-------------|
| subType         | number  | Subtype of the super fan event |

See [Common Arguments](#common-arguments) 

---

### Super Fan Box

Triggered when a super fan box received.

| Argument           | Type    | Description |
|--------------------|---------|-------------|
| envelopeEventType  | string  | Type of envelope event (always `"superFanBox"` for this trigger) |
| peopleCount        | number  | Number of super fan boxes gifted |

See [Common Arguments](#common-arguments) 

---

## Commands

All the commands defined in the `Commands` tab of Streamer.bot are supported through custom triggers found in `Custom > TikTok > Commands`

> [!WARNING]
> Restarting Streamer.bot is required every time you **ADD** or **MODIFY** a command to have TikTok.bot get the latest settings of the command. Enabling/disabling a command in `Commands` tab doesn't require a restart.

### Command Triggered

Triggered when a chat message matches a command requirement.

| Argument           | Type    | Description |
|--------------------|---------|-------------|
| command            | string  | The command text that was matched in the chat message |
| commandId          | string  | Unique ID of the matched command definition |
| commandSource      | string  | Platform the command came from (always `tiktok`) |
| commandType        | string  | Type of input that triggered the command (always `message`) |
| rawInput           | string  | Input text passed along with the command |
| rawInputEscaped    | string  | Same value as `rawInput` |
| rawInputUrlEncoded | string  | URL-encoded version of `rawInput` |
| user               | string  | Display name (nickname) of the user who ran the command |
| userName           | string  | Username (uniqueId) of the user |
| userId             | string  | Unique TikTok user ID |
| userType           | string  | Platform of the user (always `tiktok`) |
| isSubscribed       | boolean | Whether the user is a subscriber |
| isModerator        | boolean | Whether the user is a moderator |
| eventSource        | string  | Source of the event (always `command`) |
| msgId              | string  | ID of the chat message, or empty if unavailable |
| message            | string  | The chat message that triggered the command |
| counter            | number  | Global usage count of the command |
| userCounter        | number  | Usage count of the command for this user |
| fromTikTok         | boolean | Flag marking that the command came from TikTok (always `true`) |

---

### Command Cooldown

Triggered when a command matches during its cooldown period.

| Argument           | Type    | Description |
|--------------------|---------|-------------|
| command            | string  | The command text that was matched in the chat message |
| commandId          | string  | Unique ID of the matched command definition |
| commandSource      | string  | Platform the command came from (always `tiktok`) |
| commandType        | string  | Type of input that triggered the command (always `message`) |
| user               | string  | Display name (nickname) of the user who ran the command |
| userName           | string  | Username (uniqueId) of the user |
| userId             | string  | Unique TikTok user ID |
| userType           | string  | Platform of the user (always `tiktok`) |
| isSubscribed       | boolean | Whether the user is a subscriber |
| isModerator        | boolean | Whether the user is a moderator |
| eventSource        | string  | Platform the event originated from (always `tiktok`) |
| cooldownLeft       | number  | Seconds left on whichever is longer between user and global cooldowns |
| globalCooldownLeft | number  | Seconds left on the global cooldown |
| userCooldownLeft   | number  | Seconds left on this user's cooldown |
| fromTikTok         | boolean | Flag marking that the command came from TikTok (always `true`) |

---

[← Back to README](../README.md) | [Next: Actions](./sb-actions.md)
