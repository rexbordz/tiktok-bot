import { WebcastEvent } from "tiktok-live-connector";
import { log } from "../logger.js";

function register(connection) {
  connection.on(WebcastEvent.ENVELOPE, async (data) => {
    // TODO: Add envelope handling here.
    try {
      // Sending args to Streamer.bot logs while not confirmed if it works as expected
      log.streamerbot.debug('[Envelope]', data);
    } catch {
      // TODO: Error handling
    }
  });
}

export { register };
