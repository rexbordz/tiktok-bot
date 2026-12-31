[← Back to README](../README.md) | [Triggers](./triggers.md) | [Actions](./sb-actions.md) | **WebSocket API**

---

# WebSocket API

## Introduction

It's possible to create web-based overlays or tools with TikTok.bot. You can listen to TikTok.bot events by subscribing to [Custom.CodeEvent](https://docs.streamer.bot/api/websocket/events/custom/code-event) event of Streamer.bot client.

| Trigger Name                     | Code Event            |
| -------------------------------- | --------------------- |
| TikTok.bot > Stream Online       | `TikTokStreamOnline`  |
| TikTok.bot > Stream Ended        | `TikTokStreamEnd`     |
| TikTok.bot > Chat Message        | `TikTokChatMessage`   |
| TikTok.bot > Message Pinned      | `TikTokMessagePinned` |
| TikTok.bot > Gift Received (Any) | `TikTokGift`          |
| TikTok.bot > Super Fan           | `TikTokSuperFan`      |
| TikTok.bot > Super Fan Box       | `TikTokSuperFanBox`   |
| TikTok.bot > Follow              | `TikTokFollow`        |
| TikTok.bot > Like                | `TikTokLike`          |
| TikTok.bot > Share               | `TikTokShare`         |
| TikTok.bot > Join                | `TikTokJoin`          |
| TikTok.bot > Room User           | `TikTokRoomUser`      |

### Sample Code

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokChatMessage':
      console.log('TikTok Chat Message:', data.args);
      break;
      
    case 'TikTokGift':
      console.log('TikTok Gift event:', data.args);
      break;
      
    case 'TikTokLike':
      console.log('TikTok Like event:', data.args);
      break;
      
    case 'TikTokFollow':
      console.log('TikTok Follow event:', data.args);
      break;
      
    case 'TikTokShare':
      console.log('TikTok Share event:', data.args);
      break;
      
    case 'TikTokJoin':
      console.log('TikTok Join event:', data.args);
      break;
      
    case 'TikTokSuperFan':
      console.log('TikTok Super Fan event:', data.args);
      break;
      
    case 'TikTokSuperFanBox':
      console.log('TikTok Super Fan Box event:', data.args);
      break;
      
    case 'TikTokRoomUser':
      console.log('TikTok RoomUser event:', data.args);
      break;
      
    default:
      break;
  }
});
```

> [!NOTE]
> **data.args** is an object that contains the same args found in [Triggers List](./triggers.md)

## Sample Event Snippets

### Chat

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokChatMessage':
      onTikTokChatMessage(data.args);
      break;

    // rest of the events
  }
});

function onTikTokChatMessage(data) {
  console.log(`${data.nickname}(@${data.uniqueId}): ${data.comment}`);
}
```

### Gift

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokGift':
      onTikTokGift(data.args);
      break;

    // rest of the events
  }
});

function onTikTokGift(data) {
  console.log(`${data.nickname} sent ${data.giftName} x${data.repeatCount}. (${data.diamondCount} coins)`);
}
```

### Like

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokLike':
      onTikTokLike(data.args);
      break;

    // rest of the events
  }
});

function onTikTokLike(data) {
  console.log(`${data.nickname} sent ${data.likeCount} likes.`);
}
```

### Follow

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokFollow':
      onTikTokFollow(data.args);
      break;

    // rest of the events
  }
});

function onTikTokFollow(data) {
  console.log(`${data.nickname} followed.`);
}
```

### Share

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokShare':
      onTikTokShare(data.args);
      break;

    // rest of the events
  }
});

function onTikTokShare(data) {
  console.log(`${data.nickname} shared the stream.`);
}
```

### Join

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokJoin':
      onTikTokJoin(data.args);
      break;

    // rest of the events
  }
});

function onTikTokJoin(data) {
  console.log(`${data.nickname} joined the stream.`);
}
```

### Super Fan

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokSuperFan':
      onTikTokSuperFan(data.args);
      break;

    // rest of the events
  }
});

function onTikTokSuperFan(data) {
  console.log(`${data.nickname} became a Super Fan.`);
}
```

### Super Fan Box

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokSuperFanBox':
      onTikTokSuperFanBox(data.args);
      break;

    // rest of the events
  }
});

function onTikTokSuperFanBox(data) {
  console.log(`${data.nickname} gifted ${data.peopleCount} Super Fan Boxes.`);
}
```

---

## Badges and Emotes

Since badges and emotes arrive at Streamer.bot through WebSocket, the arrays get stringified and need parsing before your program can access them like true arrays of objects.

### Badges

Most events contain a `badges` arg that is an array list of the badge details (as objects) of the user.

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokChatMessage':
      onTikTokChatMessage(data.args);
      break;

    // rest of the events
  }
});

function onTikTokChatMessage(data) {
  const badges = JSON.parse(data.badges)
  console.log(badges);
}
```

Each badge object in the `badges` array contains the following properties:

| Property           | Description |
|--------------------|-------------|
|badgeScene          |Type of badge (**6**: viewer rank, **8**: gifter level, **10**: fan club) |
|url                 |badge icon URL |
|str                 |the text string next to the badge icon |
|backgroundColorCode |Android hex code of the badge's background |
|borderColorCode     |Android hex code of the badge's border |
|text                |Only present in badgeScene **6**, which is the text beside the viewer rank icon (e.g. "No. 1") | 

### Emotes

Chat-related events contain an `emotes` arg that is an array list of the emotes sent (empty when no emote is sent).

```javascript
// Initialize the Streamer.bot WebSocket Client
const client = new StreamerbotClient();

// Subscribe to "Custom.CodeEvent" events and register a callback
client.on('Custom.CodeEvent', ({ data }) => {
  
  switch (data.eventName) {
    case 'TikTokChatMessage':
      onTikTokChatMessage(data.args);
      break;

    // rest of the events
  }
});

function onTikTokChatMessage(data) {
  const emotes = JSON.parse(data.emotes)
  console.log(emotes);
}
```

Each emote object in the `emotes` array contains the following properties:

| Property           | Description |
|--------------------|-------------|
|placeinComment      |index position of the emote in the message |
|emoteId             |Unique ID for the emote |
|imageUrl            |URL of the emote image |

---

[← Back to Actions](./sb-actions.md)
