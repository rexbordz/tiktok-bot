import { WebcastEvent } from "tiktok-live-connector";
import { log } from "../logger.js";

function register(connection) {
  connection.on(WebcastEvent.IM_DELETE, async (data) => {
    // TODO: Add deleted message handling here.
    try {
      // Sending args to Streamer.bot logs while not confirmed if it works as expected
      log.streamerbot.debug('[Im Delete]', data);
    } catch {
      //TODO: Error Handling
    }   
  });
}

export { register };
