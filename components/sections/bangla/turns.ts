/** Louder than this from her side, and it is her turn on the ball. */
const HER_TURN = 0.04;
/** Louder than this in the mic is somebody speaking, not the room. */
export const THEIR_TURN = 0.05;
/** They have to speak this long, in all, before a silence counts as the end of their turn. A click or a cough does not. */
const SPOKE_MS = 200;
/** A shorter silence is a breath between two words. */
const QUIET_MS = 600;
/** No answer by then: it was only noise, or she is waiting for them. */
const GIVE_UP_MS = 8000;
/** After this the wait gets words, so it does not look stuck. */
const SLOW_MS = 2000;

export type Turn = "visitor" | "agent" | "thinking" | "slow";

/** Whose turn it is, worked out from how loud each side is. Call it every frame. */
export function makeTurns() {
  let spoke = 0;
  let lastSound = 0;
  let before = 0;
  return (now: number, hers: number, theirs: number): Turn => {
    const passed = before ? Math.min(now - before, 100) : 0;
    before = now;
    if (hers > HER_TURN) {
      spoke = 0;
      return "agent";
    }
    if (theirs > THEIR_TURN) {
      spoke += passed;
      lastSound = now;
      return "visitor";
    }
    const quiet = now - lastSound;
    if (quiet > QUIET_MS && spoke < SPOKE_MS) spoke = 0;
    if (quiet > GIVE_UP_MS) spoke = 0;
    if (spoke < SPOKE_MS || quiet < QUIET_MS) return "visitor";
    return quiet < SLOW_MS ? "thinking" : "slow";
  };
}
