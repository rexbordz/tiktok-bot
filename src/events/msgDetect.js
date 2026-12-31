import { WebcastEvent } from "tiktok-live-connector";
import { log } from "../logger.js";

function register(connection) {
  connection.on(WebcastEvent.MSG_DETECT, async (data) => {
    // TODO: Add message detection handling here.
    try {
      // Sending args to Streamer.bot logs while not confirmed if it works as expected
      log.streamerbot.debug('[Msg Detect]', data);
    } catch {
      //TODO: Error Handling
    }
  });
}

export { register };
