
# TikTok.bot - TikTok LIVE Integration for Streamer.bot

<img width="720" height="200" alt="TikTok-bot-banner" src="https://github.com/user-attachments/assets/c8cf7b90-d909-4d4c-a101-683c54ff5481" />

Streamer.bot doesn't currently include built-in TikTok support. **TikTok.bot** is a TikTok LIVE extension for Streamer.bot that brings your live stream events into Streamer.bot as triggers, so you can build alerts, automations, and interactive stream features with native-like Streamer.bot experience. There is no separate dashboard or companion app to manage - configure and use the integration through Streamer.bot, with a bundled executable handling the TikTok connection and forwarding events through Streamer.bot's WebSocket API.

With TikTok.bot, you can:

- Trigger Streamer.bot actions from TikTok LIVE chat messages, gifts, follows, likes, shares, joins, and other supported live room events.
- Build workflows around stream online and end events.
- Have channel-specific gifts as custom triggers (yes, the gifts that you personalized in the TikTok app).
- Have TikTok chat trigger Streamer.bot commands (yes, the ones you define in the Commands tab of Streamer.bot).
- Use TikTok event details, such as viewer identity and gift information, as arguments in your Streamer.bot actions.
- Keep your setup in Streamer.bot, without a separate TikTok integration GUI.

**Documentation:** [Installation](#installation) • [Configuration](#configuration) • [Triggers](docs/triggers.md) • [Actions](docs/sb-actions.md) • [WebSocket API](docs/websocket-api.md)

---

## Installation

### Download & Extract
[Download the latest zip](https://github.com/rexbordz/tiktok-bot/releases/latest) and extract the `rexbordz` folder into your Streamer.bot directory

```
   Streamer.bot/
   └── rexbordz/
       └── tiktok-bot
           ├── assets/
           ├── config.json
           └── TikTok.bot.exe
```  

### Import Streamer.bot Actions

1. Copy the latest import code [here](https://github.com/rexbordz/tiktok-bot/blob/main/import.sb)
   - An `import.sb` file is also available in the zip, which you can just drag & drop into the textbox shown in `Step 4`
2. Open Streamer.bot, turn on `WebSocket Server` if not already done   

   <img width="998" height="693" alt="image" src="https://github.com/user-attachments/assets/d243cdd5-b591-42ea-862c-2ae9e23eb5d6" />
   
4. Go to `Import`

   <img width="367" height="43" alt="image" src="https://github.com/user-attachments/assets/88b0e58c-8224-424b-bf39-38100be6e642" />
5. Paste the code inside the import text box
  
   <img width="350" height="250" alt="image" src="https://github.com/user-attachments/assets/74748865-d869-4caa-b15d-e19d29771ebb" />

6. Click `Import`

   <img width="749" height="726" alt="image" src="https://github.com/user-attachments/assets/eaea2b12-5eaa-420b-988f-9ae16947116e" />

7. Select `Yes` to the following prompts

   <img width="460" height="142" alt="image" src="https://github.com/user-attachments/assets/123cb01c-2dc5-40d6-9853-d27396b42eab" />

### Verify Installation

After import, or the next time Streamer.bot lauches:
- TikTok.bot should start automatically in the background
- A toast notification should pop up in the bottom-right of the screen if everything was done correctly
  
  <img width="362" height="132" alt="image" src="https://github.com/user-attachments/assets/660894c1-7334-49f9-9a94-f2e3d98086a3" />

## Configuration

> [!NOTE]
> You can use the extension without having a Euler Stream API key and logging in your TikTok acccount. However, without a logged in session, some chats or events may not go through. This extension currently only uses features available for the **FREE Community Plan**.

### Create a Euler Stream account and an API Key

1. Create an account at [eulerstream.com](https://www.eulerstream.com/)
2. Go to `Dashboard` in the top-right of the website
3. Click `Create you first key` in the `API Keys` section, and give it a name

   <img width="553" height="359" alt="image" src="https://github.com/user-attachments/assets/ef4d46fb-6b32-489e-b74b-60dc3660451e" />

   <img width="436" height="324" alt="image" src="https://github.com/user-attachments/assets/ad730e50-c4e6-45a0-bc28-633e358c9a40" />

4. Prepare to copy the API key. **DO NOT** click `I've copied it` yet since it will close the window and you won't be able to copy the API key again.

   <img width="440" height="279" alt="image" src="https://github.com/user-attachments/assets/3b477f33-b17b-4b2e-b146-7267b0a0bf3e" />
   
   > **⚠️WARNING:** Treat your API key as a password and do not expose it to the public

### Set Up Credentials

1. In Streamer.bot, go to `TikTok.bot ⬥ [0] Setup (Edit Config)` and put your TikTok username in the `Set argument %uniqueId%` sub-action

   <img width="593" height="411" alt="Screenshot 2026-12-29 204848" src="https://github.com/user-attachments/assets/e99de2ff-df3d-47a9-9be3-f9ae2eb43abd" />

2. Open the `Euler API Key` folder and paste the Euler Stream API key you generated before in the appropriate field shown below. Close the folder after setting it up to keep it from public exposure

   <img width="630" height="471" alt="Screenshot 2026-12-29 205341" src="https://github.com/user-attachments/assets/dcf6d881-a04a-4288-934b-120831babbeb" />

3. In `Triggers`, right click `Update Config`, then click `Test Trigger.` A toast notification should pop up that informs you that the config has been updated successfully

   <img width="627" height="134" alt="image" src="https://github.com/user-attachments/assets/a717bc10-4f2a-4f00-9fe1-415f11627910" />

> [!WARNING]
> Some users report that nothing happens after triggering this action. If this happened to you, open the `Execute Code` sub-action inside the action, click `Find Refs > Compile > Save and Compile` and try again. Also make sure that your Windows notifications are on since it uses a toast notification.

### Log in

Go to `TikTok.bot ⬥ [1] Log in` action. Right click the `Log in` trigger, and click `Test trigger`. A browser should pop up redirecting you to the TikTok login page. Log in through any preferred means. The browser will auto-close after a successful login.

> [!NOTE]
> The log in action currently only supports three browsers and it looks for an installation of these browsers in order: `Chrome` > `Brave` > `Edge`. If you don't have any of these browsers installed on your device, it's recommended to install at least one of them just for this process (Sorry, Chromium browsers are the easiest ones to set up to achieve this).

> [!TIP]
> After successful log in, you're all set! All the TikTok triggers can be found in `Custom > TikTok`.

---

## Stream Deck Button Add-on (Optional)

Since TikTok.bot is just an extension, it won't show up in the `Connections` panel of Streamer.bot found in the top-right of the app. To have a way to monitor the current connection of TikTok.bot to an active stream, a Stream Deck action has been included in the zip, which Stream Deck users can import into their setup. The button has the TikTok.bot logo and a border color that indicates current connection status - green for an active connection status, and red for no active connection status. Pressing the button will run [TikTok.bot ⬥ [4] Get Status](docs/sb-actions.md#tiktokbot--4-get-status) action.

<img width="650" height="436" alt="image" src="https://github.com/user-attachments/assets/8328ddbb-e757-4624-9945-b9f93877a1fd" />

<img width="1010" height="342" alt="image" src="https://github.com/user-attachments/assets/7cb75b2d-86c9-4fb1-b12a-0c58383fd05e" />

<img width="647" height="319" alt="image" src="https://github.com/user-attachments/assets/13a53cb2-fc47-45d1-85b4-efc031f9a625" />


## Next Steps

* Browse the full list of supported events and payloads in **[Triggers](docs/triggers.md)**
* Find the explanation of all the Streamer.bot actions included in the import code in **[Actions](docs/sb-actions.md)**
* Explore the **[WebSocket API](docs/websocket-api.md)**

## Need Help?

If you need help with anything, you can:
 - [Join my Discord server](https://discord.gg/cgufFBJKY7) and open a thread in [#support](https://discord.com/channels/1490596895125405857/1490601345533874287)
 - For reporting bugs, you can also [create an issue](https://github.com/rexbordz/tiktok-bot/issues/new)
