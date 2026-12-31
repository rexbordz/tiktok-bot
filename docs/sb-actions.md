[← Back to README](../README.md) | [Triggers](./triggers.md) | **Actions** | [WebSocket API](./websocket-api.md)

# Actions

## Overview

The import code comes with pre-built Streamer.bot actions. These actions are separated by two distinctions - the useable actions (with TikTok.bot ⬥ prefix) and process actions (with TikTok.bot ⬦ prefix). Useable actions are actions that are created for users' easy access to the extension's built-in action features. Process actions contain codes that are wired to the background processes and are important to make sure that the extension runs properly. You usually don't need to touch the process actions.

## Useable Actions (TikTok.bot ⬥)

### TikTok.bot ⬥ [2] Connect

Use this action to manually connect to the stream. This is usually needed when an error occurs during an initial connection attempt. Default hotkey is `Ctrl + Shift + C`.

### TikTok.bot ⬥ [3] Disconnect

Manually disconnect from the stream. Default hotkey is `Ctrl + Shift + D`.

### TikTok.bot ⬥ [4] Get Status

Get the current connection status of TikTok.bot (shown as a toast notification). No hotkey set, but feel free to add one.

## Process Actions (TikTok.bot ⬦)

### TikTok.bot ⬦ [5] Init

Performs initialization processes - launch TikTok.bot.exe and register custom triggers. You don't need to touch anything here.

### TikTok.bot ⬦ [6] Stream Deck Connection Indicator
Handles the Stream Deck indicator button processes in case you added the Stream Deck button add-on. You don't need to touch anything here.

### TikTok.bot ⬦ [7] Toast Notifications
Handles all the toast notification processes. You can disable the ones you think you don't need.

### TikTok.bot ⬦ [8] Logs
Handles all log processes. **VERY IMPORTANT** especially when reporting bugs so you could send your Streamer.bot logs for investigation, so please keep this action on all the time.

### TikTok.bot ⬦ [9] Update Checker
Checks for TikTok.bot updates during Streamer.bot start up. Keep this on if you want to be notified about the latest updates.

[← Back to Triggers](./triggers.md) | [Next: WebSocket API](./websocket-api.md)