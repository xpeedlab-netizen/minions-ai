/** A real call to Priya from the browser. She lives on her own server; only its visitors' door is open to us. */
const LINE = process.env.NEXT_PUBLIC_PRIYA_URL ?? "https://priya.getminions.ai/visit";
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

async function ask<Answer>(path: string, { body, token, keepalive }: { body?: object; token?: string; keepalive?: boolean } = {}) {
  const response = await fetch(`${LINE}/api/${path}`, {
    method: body ? "POST" : "GET",
    headers: { ...(token && { "X-Session": token }), ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
    cache: "no-store",
    keepalive,
  });
  const answer = await response.json();
  if (!response.ok) throw new LineError(answer.detail === "busy" ? "busy" : "closed");
  return answer as Answer;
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
async function passBotCheck(box: HTMLElement, siteKey: string, signal: AbortSignal) {
  const turnstile = await readyBotCheck();
  signal.throwIfAborted();
  const spot = box.appendChild(document.createElement("div"));
  let id: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      const failed = () => reject(new LineError("closed"));
      id = turnstile.render(spot, {
        sitekey: siteKey,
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

type Said = { who: "priya" | "visitor"; text: string };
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
  const line = await ask<{ enabled: boolean; site_key: string }>("config");
  signal.throwIfAborted();
  if (!line.enabled) throw new LineError("closed");
  const pass = await passBotCheck(botBox, line.site_key, signal);

  const { token, ice_servers } = await ask<{ token: string; ice_servers: RTCIceServer[] }>("start", { body: { bot_token: pass } });
  const peer = new RTCPeerConnection({ iceServers: ice_servers });
  const poll: { id?: ReturnType<typeof setInterval> } = {};
  const hangUp = () => {
    clearInterval(poll.id);
    peer.close();
    window.removeEventListener("pagehide", hangUp);
    ask("end", { body: {}, token, keepalive: true }).catch(() => {});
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
  peer.createDataChannel("chat");
  await peer.setLocalDescription(await peer.createOffer());
  await gathered(peer);
  signal.throwIfAborted();
  const { sdp, type } = peer.localDescription!;
  const answer = await ask<RTCSessionDescriptionInit>("offer", { body: { sdp, type }, token });
  signal.throwIfAborted();
  await peer.setRemoteDescription(answer);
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
      const { events, left } = await ask<{ events: Said[]; left?: number }>("events", { token });
      if (left !== undefined && !signal.aborted) onLeft(left);
      // Only news is passed on, so her last words are not shown again while she thinks about the next.
      const upToHer = events.slice(0, events.findLastIndex(({ who }) => who === "priya") + 1);
      const news = JSON.stringify(upToHer.slice(-6));
      if (!upToHer.length || news === shown || signal.aborted) return;
      shown = news;
      onSaid(upToHer[upToHer.length - 1].text);
    } catch (error) {
      // Her side is over: she said goodbye, or the time is up. A lost request alone does not end the call.
      if (error instanceof LineError && !signal.aborted) onEnd();
    }
  }, POLL_MS);
}
