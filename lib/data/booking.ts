/** The one Cal.com page every booking on the site goes to. */
export const CAL_LINK = "https://cal.com/minionsai/30min";

/** Dhaka hours in which a new lead gets a call within the hour: from 6 AM until 11 PM. */
const CALL_HOURS = { from: 6, to: 23 };

/** True when we call within the hour, whatever time zone the visitor's own clock is in. Dhaka is always UTC+6. */
export function callsWithinTheHour(now = new Date()) {
  const hour = (now.getUTCHours() + 6) % 24;
  return hour >= CALL_HOURS.from && hour < CALL_HOURS.to;
}
