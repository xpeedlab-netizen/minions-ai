/** A real call to Priya from the browser. She lives on the voice server; only its door for website visitors is open to us. */
const LINE = `${process.env.NEXT_PUBLIC_VOICE_URL ?? "https://app.getminions.ai"}/talk`;
const CLIENT = "minions-ai";
/** Public by nature: it only names our box at Cloudflare. */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_KEY ?? "0x4AAAAAAHAoPbP9ygFUD2oU";
const TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const POLL_MS = 700;

export type Trouble = "busy" | "closed";
export class LineError extends Error {
  constructor(readonly why: Trouble) {
    super(why);
  }
}

type Turnstile = {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/** Refused (`LineError`) is an answer; a server that is briefly out of reach is not. */
async function ask<Answer>(path: string, body: object, keepalive = false) {
  const response = await fetch(`${LINE}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "omit",
    keepalive,
  });
  if (response.status >= 500) throw new Error("unreachable");
  if (!response.ok) throw new LineError(response.status === 429 ? "busy" : "closed");
  return (await response.json()) as Answer;
}

let script: Promise<Turnstile> | undefined;
/** The "are you a person" check. Fetched when the button comes into view, so the tap does not wait for it. */
export function readyBotCheck() {
  script ??= new Promise<Turnstile>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = TURNSTILE;
    tag.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new LineError("closed")));
    tag.onerror = () => {
      script = undefined;
      reject(new LineError("closed"));
    };
    document.head.append(tag);
  });
  return script;
}

/** Usually invisible; Cloudflare shows a tick box in `box` only when it is unsure. */
async function passBotCheck(box: HTMLElement, signal: AbortSignal) {
  const turnstile = await readyBotCheck();
  signal.throwIfAborted();
  const spot = box.appendChild(document.createElement("div"));
  let id: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      const failed = () => reject(new LineError("closed"));
      id = turnstile.render(spot, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        callback: resolve,
        "error-callback": failed,
        "timeout-callback": failed,
      });
    });
  } finally {
    if (id) turnstile.remove(id);
    spot.remove();
  }
}

/** Waits until the browser knows its own addresses, but not for long. */
function gathered(peer: RTCPeerConnection) {
  return new Promise<void>((resolve) => {
    const check = () => peer.iceGatheringState === "complete" && done();
    const done = () => {
      clearTimeout(limit);
      peer.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const limit = setTimeout(done, 4500);
    peer.addEventListener("icegatheringstatechange", check);
    check();
  });
}

/** `turn` counts what she said, `said` is the last of it, `left` the seconds she still has. */
type News = { turn: number; said: string; left: number | null };
type Call = {
  mic: MediaStream;
  botBox: HTMLElement;
  signal: AbortSignal;
  onVoice: (stream: MediaStream) => void;
  onSaid: (text: string) => void;
  /** Seconds left of the call, as her server counts them. */
  onLeft: (seconds: number) => void;
  onEnd: (why?: Trouble) => void;
};

/** Rings Priya. Aborting `signal` hangs up, at any moment. Throws LineError if she cannot be reached. */
export async function callPriya({ mic, botBox, signal, onVoice, onSaid, onLeft, onEnd }: Call) {
  const pass = await passBotCheck(botBox, signal);

  const { ticket, iceServers } = await ask<{ ticket: string; iceServers: RTCIceServer[] }>(`${CLIENT}/priya/start`, { pass });
  const peer = new RTCPeerConnection({ iceServers });
  const poll: { id?: ReturnType<typeof setInterval> } = {};
  const mine: { key?: string } = {}; // the key to this call, once she has picked up
  const hangUp = () => {
    clearInterval(poll.id);
    peer.close();
    window.removeEventListener("pagehide", hangUp);
    if (mine.key) ask(`end?client=${CLIENT}`, { end: mine.key }, true).catch(() => {});
  };
  if (signal.aborted) {
    hangUp();
    throw signal.reason;
  }
  signal.addEventListener("abort", hangUp, { once: true });
  window.addEventListener("pagehide", hangUp);

  let talking = false;
  peer.ontrack = ({ track, streams }) => track.kind === "audio" && onVoice(streams[0] ?? new MediaStream([track]));
  peer.addTransceiver(mic.getAudioTracks()[0], { direction: "sendrecv" });
  await peer.setLocalDescription(await peer.createOffer());
  await gathered(peer);
  signal.throwIfAborted();
  const answer = await ask<{ sdp: string; end: string }>(`offer?client=${CLIENT}`, { ticket, type: "offer", sdp: peer.localDescription!.sdp });
  mine.key = answer.end;
  if (signal.aborted) hangUp(); // they left while she was picking up
  signal.throwIfAborted();
  await peer.setRemoteDescription({ type: "answer", sdp: answer.sdp });
  await new Promise<void>((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    const changed = () => {
      if (peer.connectionState === "connected") {
        talking = true;
        resolve();
      } else if (["failed", "closed", "disconnected"].includes(peer.connectionState)) {
        if (talking) onEnd();
        else reject(new LineError("closed"));
      }
    };
    peer.onconnectionstatechange = changed;
    changed();
  });

  let shown = "";
  poll.id = setInterval(async () => {
    try {
      const { turn, said, left } = await ask<News>(`news?client=${CLIENT}`, { end: mine.key });
      if (signal.aborted) return;
      if (left !== null) onLeft(left);
      // Only news is passed on, so her last words are not shown again while she thinks about the next.
      const news = `${turn} ${said}`;
      if (!said || news === shown) return;
      shown = news;
      onSaid(said);
    } catch (error) {
      // Her side is over: she said goodbye, or the time is up. A lost request alone does not end the call.
      if (error instanceof LineError && !signal.aborted) onEnd();
    }
  }, POLL_MS);
}
