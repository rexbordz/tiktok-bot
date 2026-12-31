import { WebcastEvent } from "tiktok-live-connector";
import { log } from "../logger.js";

function register(connection) {
  connection.on(WebcastEvent.GOAL_UPDATE, async (data) => {
    // TODO: Add goal update handling here.
    // try {
    //   // Sending args to Streamer.bot logs while not confirmed if it works as expected
    //   log.streamerbot.debug('[Goal Update]', data);
    // } catch {
    //   //TODO: Error Handling
    // }
  });
}

export { register };
