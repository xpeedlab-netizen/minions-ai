/**
 * All copy for /bangla.
 *
 * Lines with an id in the comment above them are Parvej's approved lines, copied word for
 * word from minions-priya docs/lines-draft.md. "Facts F.." lines are drafts written from the
 * approved facts in minions-priya docs/knowledge.md, after the page review he sent. The other Bangla was rewritten on 2026-12-23,
 * after Parvej said the first draft felt translated: written as Dhaka people talk, with the
 * English following the Bangla, and edited by Gemini. HE HAS NOT SIGNED IT OFF YET.
 * Claim only what the agent does today: it notes bookings and the client's team confirms.
 */
export type Copy = { en: string; bn?: string };
export type Lang = "bn" | "en";

/** The browser tab. The layout adds "| Minions.AI" on the server; BanglaLanding adds it when the language changes. */
export const pageTitle: Copy & { bn: string } = {
  en: "Bangla AI Voice Agent | AI Calling Agent in Bangladesh",
  // Written for search. Parvej OK'd it on 2026-12-25.
  bn: "বাংলা এআই ভয়েস এজেন্ট | AI Calling Agent in Bangladesh",
};

/** The title on the card when someone shares the link. */
export const shareTitle = "কল মিস মানেই অর্ডার মিস। বাংলা এআই এজেন্ট";

export const nav = {
  cta: { en: "Get a free demo", bn: "ফ্রি ডেমো নিন" },
  ctaShort: { en: "Free demo", bn: "ফ্রি ডেমো" },
  whatsapp: { en: "Talk on WhatsApp", bn: "হোয়াটসঅ্যাপে কথা বলুন" },
} satisfies Record<string, Copy>;

export const footer = {
  line: { en: "Don't miss the next one. Talk to us now.", bn: "পরের কলটা যেন মিস না হয়। এখনই কথা বলুন।" },
  address: { en: "Mirpur DOHS, Dhaka", bn: "মিরপুর ডিওএইচএস, ঢাকা" },
  privacy: { en: "Privacy", bn: "প্রাইভেসি" },
  terms: { en: "Terms", bn: "শর্তাবলি" },
} satisfies Record<string, Copy>;

export const hero = {
  // No-break spaces: on a phone each line may only break at its middle.
  title: { en: "Miss a call, miss an order.", bn: "কল মিস মানেই অর্ডার মিস।" },
  followUp: { en: "Miss a follow-up, lose a customer.", bn: "ফলো-আপ মিস মানেই কাস্টমার মিস।" },
  lead: {
    en: "Our AI agent answers calls in Bangla, and makes them too. It takes orders, confirms deliveries and reminds people about dues. Day and night.",
    bn: "আমাদের এআই এজেন্ট বাংলায় কল ধরে, নিজেও কল দেয়। অর্ডার নেয়, ডেলিভারি কনফার্ম করে, বাকি টাকার কথা মনে করিয়ে দেয়। দিন-রাত চব্বিশ ঘণ্টা।",
  },
  answers: { en: "A call comes in, it picks up.", bn: "কল এলেই ধরে।" },
  understands: { en: "Change your mind, and it keeps up.", bn: "কাস্টমার কথা পাল্টালেও ধরে ফেলে।" },
  writes: { en: "It writes the order down and reads it back.", bn: "অর্ডার লিখে, আবার পড়ে শোনায়।" },
} satisfies Record<string, Copy>;

/** What the agent does, in the order the 3D scene shows it. Each line finishes a sentence that starts with `call.agent`. Parvej OK'd these six on 2026-12-23. */
export const jobs = [
  { id: "order", en: "takes orders", bn: "অর্ডার নেয়" },
  { id: "delivery", en: "confirms deliveries", bn: "ডেলিভারি কনফার্ম করে" },
  { id: "dues", en: "reminds people about dues", bn: "বাকির কথা মনে করায়" },
  { id: "booking", en: "logs bookings", bn: "সিরিয়াল লিখে রাখে" },
  { id: "questions", en: "answers customers' questions", bn: "কাস্টমারের প্রশ্নের জবাব দেয়" },
  // The word joiner keeps ফলো-আপ on one line.
  { id: "followup", en: "follows up automatically", bn: "নিজেই ফলো-\u2060আপ করে" },
] as const satisfies (Copy & { id: string })[];

/** The sample order call. Parvej OK'd these seven lines on 2026-12-23. */
export type CallLine = { who: "agent" | "customer"; bn: string; en: string };

export const sampleCall: CallLine[] = [
  { who: "agent", bn: "আসসালামু আলাইকুম, বলুন কী লাগবে?", en: "Assalamu alaikum, what can I get you?" },
  { who: "customer", bn: "আপনাদের পেজে যে কালো পাঞ্জাবিটা দেখলাম, ওইটা একটা লাগবে।", en: "That black panjabi on your page, I want one of those." },
  { who: "agent", bn: "জি, কালো পাঞ্জাবি একটা। কোন সাইজ দেবো?", en: "Sure, one black panjabi. Which size?" },
  { who: "customer", bn: "চল্লিশ দেন। না না, বিয়াল্লিশ দেন, ভাইয়ার জন্য নিচ্ছি তো।", en: "Forty. No no, make it forty-two, it's for my brother." },
  { who: "agent", bn: "আচ্ছা, বিয়াল্লিশ করে দিলাম। ডেলিভারি কোথায় হবে?", en: "Okay, I've made it forty-two. Where should we deliver?" },
  { who: "customer", bn: "মিরপুর দশে।", en: "Mirpur 10." },
  { who: "agent", bn: "কালো পাঞ্জাবি একটা, সাইজ বিয়াল্লিশ, যাবে মিরপুর দশে। ঠিক আছে তো?", en: "One black panjabi, size forty-two, going to Mirpur 10. Is that right?" },
];

/** The same call spoken by two Soniox voices. `words` is when each word starts, in seconds, line by line. */
export const sampleVoice = {
  src: "/media/calls/sample-panjabi-karan-bn.mp3",
  seconds: 25.24,
  words: [
    [0.17, 0.61, 1.21, 1.63, 1.71],
    [2.57, 3.02, 3.44, 3.62, 4.04, 4.54, 5.24, 5.66, 5.83],
    [6.89, 7.4, 7.73, 8.24, 8.92, 9.28, 9.52],
    [10.36, 10.8, 11.56, 11.74, 12.24, 12.68, 13.36, 13.68, 14.03, 14.38],
    [15.02, 15.6, 16.11, 16.29, 17.15, 17.65, 17.92],
    [18.89, 19.4],
    [20.24, 20.57, 21.08, 21.52, 21.85, 22.46, 22.8, 23.23, 23.62, 24.17, 24.42],
  ],
};

export const call = {
  incoming: { en: "Incoming call", bn: "কল আসছে" },
  agent: { en: "AI agent", bn: "এআই এজেন্ট" },
  dealer: { en: "Dealer", bn: "ডিলার" },
  customer: { en: "Customer", bn: "কাস্টমার" },
  listen: { en: "Hear the call", bn: "কলটা শুনুন" },
  order: { en: "Order", bn: "অর্ডার" },
  item: { en: "Item", bn: "পণ্য" },
  size: { en: "Size", bn: "সাইজ" },
  delivery: { en: "Delivery", bn: "ডেলিভারি" },
} satisfies Record<string, Copy>;

/** Only shown when NEXT_PUBLIC_PRIYA_TALK is on. Parvej OK'd these lines on 2026-12-25. */
export const talk = {
  title: { en: "Give it one minute. Just talk.", bn: "এক মিনিট কথা বলে দেখুন।" },
  start: { en: "Call Priya", bn: "প্রিয়াকে কল দিন" },
  // While it rings: Parvej, 2026-12-25
  ringing: { en: "Calling…", bn: "কল যাচ্ছে…" },
  stillRinging: { en: "Almost there, still connecting…", bn: "আরেকটু, লাইন লাগছে…" },
  listening: { en: "Yes, go ahead.", bn: "জি, বলুন।" },
  end: { en: "Hang up", bn: "কল কাটুন" },
  // Before the clock of the call: "সময় বাকি ২:৪৫". Asked for by Parvej, 2026-12-25
  left: { en: "Time left", bn: "সময় বাকি" },
  // While she thinks for longer than usual, one after the other: Parvej picked all three on 2026-12-25
  wait1: { en: "One second…", bn: "এক সেকেন্ড…" },
  wait2: { en: "Yes, just a moment…", bn: "জি, বলছি…" },
  wait3: { en: "Let me check…", bn: "একটু দেখছি…" },
  blocked: { en: "Your mic is off. Hear this call for now.", bn: "মাইক অফ আছে। আপাতত এই কলটা শুনুন।" },
  busy: { en: "Priya is on another call. Hear this one for now.", bn: "প্রিয়া আরেকটা কলে আছে। আপাতত এই কলটা শুনুন।" },
  closed: { en: "Priya can't take calls right now. Hear this one for now.", bn: "প্রিয়াকে এখন কলে পাওয়া যাচ্ছে না। আপাতত এই কলটা শুনুন।" },
} satisfies Record<string, Copy>;

export const proof = {
  number: { en: "2,100+", bn: "২,১০০+" },
  label: { en: "calls made by our agents. Each light is one call.", bn: "কল করে ফেলেছে আমাদের এজেন্টরা। একেকটা আলো মানে একেকটা কল।" },
  // v6_web_proof, with the client named: Parvej OK'd the name for this page on 2026-12-23
  story: {
    en: "For SS Agro, our agent calls dealers in Bangla and takes their orders.",
    bn: "এস এস এগ্রোর জন্য আমাদের এজেন্ট বাংলায় ডিলারদের কল করে আর অর্ডার নেয়।",
  },
} satisfies Record<string, Copy>;

/**
 * One client's results, figures from Parvej on 2026-12-23. Sara Agro's saved calls back the
 * calls and leads. Bookings made on the call alone are under 1,000 tons; Parvej confirmed
 * that orders his client's team closed afterwards take it past 1,000. The hours are his estimate and must stay marked as one.
 */
export const results = {
  title: { en: "So what came of all those calls?", bn: "এত কল করে লাভ কী হলো?" } as Copy,
  lead: { en: "This is one client, SS Agro. From 2,100+ calls:", bn: "শুধু এস এস এগ্রোর হিসাবটাই দেখুন। ২,১০০+ কল থেকে:" } as Copy,
  rows: [
    {
      kind: "leads",
      number: { en: "800+", bn: "৮০০+" },
      label: { en: "leads", bn: "লিড" },
      note: { en: "Each dot is one call. The orange ones became leads.", bn: "একেকটা ফোঁটা একেকটা কল। কমলা রঙের ফোঁটাগুলো থেকে লিড এসেছে।" },
    },
    {
      kind: "tons",
      number: { en: "1,000+ tons", bn: "১,০০০+ টন" },
      label: { en: "of orders", bn: "মালের অর্ডার" },
      note: { en: "This is what 1,000 tons looks like, at about 14 tons a truck.", bn: "এক গাড়িতে প্রায় ১৪ টন ধরলে, ১,০০০ টন মানে এতগুলো গাড়ি।" },
    },
    {
      kind: "hours",
      number: { en: "2–4 hours", bn: "২–৪ ঘণ্টা" },
      label: { en: "saved every day", bn: "সময় বাঁচে প্রতিদিন" },
      note: { en: "Our estimate. The team gets that time back for other work.", bn: "এটা আমাদের আনুমানিক হিসাব। সময়টা টিম অন্য কাজে দিতে পারে।" },
    },
  ] as { kind: "leads" | "tons" | "hours"; number: Copy; label: Copy; note: Copy }[],
};

/** `at` is in seconds. The words are what was said on the call, as transcribed by Soniox. */
export type Caption = { at: number; who: "agent" | "dealer"; bn: string; en: string };
/** `peaks` is the loudness of the clip itself, 6 to 100. */
export type RealCallClip = { src: string; seconds: number; title: Copy; note: Copy; peaks: number[]; captions: Caption[] };

/**
 * Real calls, shortened. The clips hold no company name, person or price.
 * LAUNCH GATE: do not deploy until the client and each dealer have agreed to publish them.
 */
export const realCalls = {
  title: { en: "Hear it with your own ears.", bn: "নিজের কানেই শুনুন।" } as Copy,
  play: { en: "Play", bn: "চালান" } as Copy,
  pause: { en: "Pause", bn: "থামান" } as Copy,
  clips: [
    {
      src: "/media/calls/lead-qualify-bn.mp3",
      seconds: 16.1,
      title: { en: "Do they need stock? It finds out first.", bn: "মাল লাগবে কি না, আগেই জেনে নেয়।" },
      note: {
        en: "Asks how many truckloads, then says it will call back. A real call, shortened. Name and price cut out.",
        bn: "কয় গাড়ি লাগবে শুনে নেয়, পরে আবার কল দেবে বলে রাখে। আসল কল, একটু ছোট করা। নাম আর দাম কেটে দেওয়া।",
      },
      peaks: [51, 96, 100, 86, 61, 7, 6, 6, 6, 6, 9, 46, 100, 59, 64, 52, 19, 8, 6, 40, 95, 81, 55, 48, 60, 6, 6, 81, 98, 100, 88, 84, 69, 6, 70, 76, 73, 80, 65, 66, 34, 6, 6, 6, 6, 42, 59, 88, 85, 75, 64, 13, 6, 76, 98, 79, 69, 61, 75, 83, 58, 45, 32, 25, 79, 74, 57, 50, 57, 21, 13, 6],
      captions: [
        { at: 0, who: "agent", bn: "এখন কি মাল লাগবে?", en: "Do you need stock now?" },
        { at: 2.6, who: "dealer", bn: "হ্যাঁ, মাল তো লাগবে।", en: "Yes, I do need stock." },
        { at: 4.2, who: "agent", bn: "কয় গাড়ি লাগবে আপনার?", en: "How many truckloads do you need?" },
        { at: 6, who: "dealer", bn: "২ গাড়ি, ২ গাড়ি।", en: "Two, two truckloads." },
        { at: 7.6, who: "dealer", bn: "বাজারের পরে আপনাগোরে জানাই।", en: "I'll let you know after the market." },
        { at: 9.8, who: "agent", bn: "আচ্ছা, সমস্যা নাই ভাই।", en: "Okay, no problem." },
        { at: 11.6, who: "agent", bn: "বাজারের পরে আপনার সময় আবার কল দিব। ভালো থাকবেন, আল্লাহ হাফেজ।", en: "I'll call again after the market. Take care, goodbye." },
      ],
    },
    {
      src: "/media/calls/dealer-order-bn.mp3",
      seconds: 14.5,
      title: { en: "No app. Ten truckloads, ordered by phone.", bn: "অ্যাপ লাগেনি। ফোনেই দশ গাড়ির অর্ডার।" },
      note: {
        en: "A dealer orders and the agent takes the booking. Also a real call, shortened. Name and price cut out.",
        bn: "ডিলার অর্ডার দিচ্ছেন, এজেন্ট বুকিং নিচ্ছে। এটাও আসল কল, একটু ছোট করা। নাম আর দাম কেটে দেওয়া।",
      },
      peaks: [18, 100, 100, 73, 66, 71, 33, 6, 6, 9, 6, 6, 6, 8, 85, 82, 70, 23, 6, 6, 6, 13, 43, 60, 53, 6, 6, 6, 6, 45, 66, 38, 70, 100, 71, 72, 85, 58, 54, 75, 28, 44, 74, 68, 59, 60, 88, 73, 63, 46, 30, 6, 16, 88, 55, 87, 6, 45, 88, 83, 60, 59, 29, 6, 6, 6, 39, 66, 38, 45, 36, 6],
      captions: [
        { at: 0, who: "agent", bn: "কয় গাড়ি লাগবে আপনার?", en: "How many truckloads do you need?" },
        { at: 2.7, who: "dealer", bn: "১০ গাড়ি লাগবে। কখন ডেলিভারি?", en: "I need ten. When is delivery?" },
        { at: 5.8, who: "agent", bn: "জি, ডেলিভারি চিটাগাং ডিপো থেকে। আপনার গাড়ি পাঠায়, মাল নিয়ে যাবেন।", en: "Delivery is from the Chittagong depot. Send your trucks and pick it up." },
        { at: 10.5, who: "agent", bn: "১০ গাড়ি। বুকিং দিয়ে দিচ্ছেন তো?", en: "Ten truckloads. Are you booking it?" },
        { at: 13.2, who: "dealer", bn: "হ্যাঁ, বুকিং দিব।", en: "Yes, I'll book." },
      ],
    },
  ] as RealCallClip[],
};

export const pains = {
  title: { en: "Do these sound familiar?", bn: "এই ঝামেলাগুলো চেনা লাগছে?" } as Copy,
  groups: [
    {
      id: "shops",
      name: { en: "Online shops", bn: "অনলাইন শপ" } as Copy,
      rows: [
        {
          pain: { en: "They order, then refuse the parcel. You pay for delivery both ways.", bn: "অর্ডার করে, পরে আর পার্সেল নেয় না। আসা-যাওয়ার খরচ আপনার।" },
          fix: { en: "Calls to confirm before the parcel leaves. If they don't want it, you don't send it.", bn: "পার্সেল ছাড়ার আগেই কল দিয়ে কনফার্ম করে। যে নেবে না, তার পার্সেল আর পাঠাতে হয় না।" },
        },
        {
          pain: { en: "The rider calls, the customer doesn't pick up. The parcel comes back.", bn: "রাইডার কল দেয়, কাস্টমার ধরে না। পার্সেল ফেরত।" },
          fix: { en: "Calls the day before to find out when they'll be home.", bn: "আগের দিন কল দিয়ে জেনে নেয়, কখন বাসায় থাকবে।" },
        },
        {
          pain: { en: "“How much?” “Delivery charge?” “When will I get it?” The same thing all day.", bn: "“দাম কত?” “ডেলিভারি চার্জ কত?” “কবে পাব?” সারাদিন এই এক কথা।" },
          fix: { en: "The agent takes these calls. Even at two in the morning.", bn: "এসব কল এজেন্টই ধরে। রাত দুইটায় হলেও।" },
        },
      ],
    },
    {
      id: "dealers",
      name: { en: "Dealers and distribution", bn: "ডিলার ও ডিস্ট্রিবিউশন" } as Copy,
      rows: [
        {
          pain: { en: "The dealer runs out and you hear about it later. By then they've stocked up from a competitor.", bn: "ডিলারের মাল শেষ, আপনি খবর পান পরে। ততক্ষণে অন্য কোম্পানির মাল ঢুকে গেছে।" },
          fix: { en: "Calls before the stock runs out and takes the order.", bn: "স্টক শেষ হওয়ার আগেই কল দিয়ে অর্ডার নিয়ে নেয়।" },
        },
        {
          pain: { en: "Who likes calling again and again about dues? It costs you time, and the relationship too.", bn: "বাকি টাকার জন্য বারবার ফোন দিতে কার ভালো লাগে? সময়ও যায়, সম্পর্কও নষ্ট হয়।" },
          fix: { en: "Reminds them politely. Asks when they'll pay and writes it down.", bn: "ভদ্রভাবে মনে করিয়ে দেয়। কবে দেবেন, জেনে লিখে রাখে।" },
        },
        {
          pain: { en: "On busy days order calls get missed, or get written down wrong.", bn: "ব্যস্ত সময়ে অর্ডারের কল মিস হয়, নাহলে খাতায় ভুল ওঠে।" },
          fix: { en: "Takes several calls at once, and reads each order back so it goes in right.", bn: "একসাথে কয়েকটা কল ধরে। অর্ডার লিখে পড়ে শোনায়, যাতে ভুল না থাকে।" },
        },
      ],
    },
    {
      id: "clinics",
      name: { en: "Clinics and diagnostics", bn: "ক্লিনিক ও ডায়াগনস্টিক" } as Copy,
      rows: [
        {
          pain: { en: "One person at reception, three phones ringing. Whoever can't get through books somewhere else.", bn: "রিসেপশনে একজন, ফোন বাজছে তিনটা। যে লাইন পায় না, সে অন্য জায়গায় সিরিয়াল নেয়।" },
          fix: { en: "Takes the calls all at once and writes down each booking. You just confirm.", bn: "একসাথে সব কল ধরে, সিরিয়াল লিখে রাখে। আপনারা শুধু কনফার্ম করে দেন।" },
        },
        {
          pain: { en: "The patient books, then doesn't show up. The doctor sits and waits.", bn: "সিরিয়াল নিয়ে রোগী আর আসে না। ডাক্তার বসে থাকেন।" },
          fix: { en: "Calls the day before to remind them. If they can't come, it notes a new time.", bn: "আগের দিন কল দিয়ে মনে করিয়ে দেয়। আসতে না পারলে নতুন সময় লিখে রাখে।" },
        },
        {
          pain: { en: "The report is ready. Nobody has time to tell the patient.", bn: "রিপোর্ট রেডি, রোগীকে জানানোর সময় কারও নেই।" },
          fix: { en: "Calls the patient as soon as the report is ready.", bn: "রিপোর্ট রেডি হলেই রোগীকে কল দিয়ে জানায়।" },
        },
      ],
    },
    {
      id: "services",
      name: { en: "Travel, internet and services", bn: "ট্রাভেল, ইন্টারনেট ও সার্ভিস" } as Copy,
      rows: [
        {
          pain: { en: "They asked in the morning, you called in the afternoon. By then they'd talked to someone else.", bn: "সকালে খোঁজ নিল, আপনি কল দিলেন বিকেলে। ততক্ষণে অন্য জায়গায় কথা হয়ে গেছে।" },
          fix: { en: "Calls within minutes and finds out what they need.", bn: "কয়েক মিনিটেই কল দেয়, কী লাগবে জেনে নেয়।" },
        },
        {
          pain: { en: "People say “I'll let you know”, and nobody calls them again.", bn: "“পরে জানাবো” বলে যারা চলে যায়, তাদের আর কল দেওয়া হয় না।" },
          fix: { en: "Calls each of them once, on the day you say.", bn: "যেদিন বলবেন, সবাইকে একবার করে কল দেয়।" },
        },
        {
          pain: { en: "The line goes down, everyone calls at once, and your team takes the heat.", bn: "লাইন গেলেই সবাই একসাথে কল দেয়, আর রাগ ঝাড়ে আপনার টিমের ওপর।" },
          fix: { en: "Takes the calls. Solves what it can and tells your team the rest.", bn: "সব কল ধরে। যা পারে সমাধান দেয়, বাকিটা আপনার টিমকে জানায়।" },
        },
      ],
    },
  ] as { id: string; name: Copy; rows: { pain: Copy; fix: Copy }[] }[],
};

export const records = {
  title: { en: "Who said what, right in front of you.", bn: "কার সাথে কী কথা হলো, সব আপনার হাতে।" } as Copy,
  // Facts F8
  lead: {
    en: "The recording, a summary and the details from every call. On WhatsApp, by email or on a dashboard, whichever suits you.",
    bn: "প্রতিটা কলের রেকর্ডিং, সামারি আর দরকারি তথ্য পাবেন। হোয়াটসঅ্যাপে, ইমেইলে বা ড্যাশবোর্ডে, যেটায় আপনার সুবিধা।",
  } as Copy,
  includes: { en: "Recording + summary", bn: "রেকর্ডিং + সামারি" } as Copy,
  label: { en: "Sample call list", bn: "নমুনা কল লিস্ট" } as Copy,
  rows: [
    { time: "10:02", kind: "order", result: { en: "Order taken: 12 bags of urea, 50 kg", bn: "৫০ কেজির ১২ বস্তা ইউরিয়া, অর্ডার নেওয়া শেষ" } },
    { time: "10:04", kind: "due", result: { en: "Promised to pay on Sunday", bn: "বলেছেন, রবিবার টাকা দেবেন" } },
    { time: "10:05", kind: "person", result: { en: "Asked for a person. Your team was notified", bn: "মানুষের সাথে কথা বলতে চান, টিমকে জানানো হয়েছে" } },
    { time: "10:07", kind: "missed", result: { en: "Didn't pick up", bn: "ফোন ধরেননি" } },
  ] as { time: string; kind: "order" | "due" | "person" | "missed"; result: Copy }[],
};

export const setup = {
  title: { en: "We build it. We run it.", bn: "বানানো থেকে চালানো, সব আমরা দেখি।" } as Copy,
  steps: [
    {
      name: { en: "Tell us about your calls", bn: "কী ধরনের কল, আমাদের বলুন" },
      // Facts F9
      body: {
        en: "Tell us what you sell, what people ask on the phone, and what you want done. If you have old call recordings, even better.",
        bn: "কী বিক্রি করেন, ফোনে মানুষ কী জানতে চায়, কী কাজ করাতে চান, এটুকু বললেই শুরু করা যায়। আগের কল রেকর্ডিং থাকলে আরও ভালো।",
      },
    },
    {
      name: { en: "We build it and test it", bn: "আমরা বানাই, টেস্ট করি" },
      // Facts F9
      body: {
        en: "A basic agent is ready in a few days. If there's more to it, it takes a bit longer.",
        bn: "বেসিক এজেন্ট কয়েক দিনেই রেডি। কাজ বেশি হলে সময় একটু বেশি লাগে।",
      },
    },
    {
      name: { en: "Calls begin, and we stay with you", bn: "কল শুরু, আমরা পাশেই আছি" },
      // v6_web_faq_management
      body: {
        en: "After it's built, we also monitor it, update it and keep improving it.",
        bn: "এজেন্ট তৈরি করার পর সেটার মনিটরিং, আপডেট আর ইমপ্রুভমেন্টের কাজও আমরা করি।",
      },
    },
  ] as { name: Copy; body: Copy }[],
};

/** The company answers, so every line says "we". Lines marked with facts are drafts. */
export const faq = {
  title: { en: "What else would you like to know?", bn: "আর কী জানতে চান?" } as Copy,
  lead: { en: "Straight questions, straight answers.", bn: "সোজা প্রশ্ন, সোজা উত্তর।" } as Copy,
  items: [
    {
      q: { en: "Can it do call center work?", bn: "কল সেন্টারের কাজ কি এটা দিয়ে হবে?" },
      // Parvej OK'd the Bangla on 2026-12-25.
      a: {
        en: "Yes, a lot of it. It answers calls, makes them too, takes orders and confirms deliveries.",
        bn: "হ্যাঁ, অনেকটাই। কল ধরে, নিজেও কল দেয়, অর্ডার নেয়, ডেলিভারি কনফার্ম করে।",
      },
    },
    {
      q: { en: "What if it makes a mistake?", bn: "ভুল করলে?" },
      // v6_web_obj_mistakes
      a: {
        en: "Mistakes can happen. That's why we test the agent before it goes live, then keep monitoring and improving it.",
        bn: "ভুল হতেই পারে। এজন্য এজেন্ট চালু করার আগে আমরা টেস্ট করি, আর পরেও মনিটর করে ইমপ্রুভ করি।",
      },
    },
    {
      q: { en: "Why not just hire another person?", bn: "লোক রাখলেই তো হয়?" },
      // Facts F21, v6_web_faq_hours
      a: {
        en: "You'll still need people. But one person can only take one call at a time, and goes home at night. The agent takes several at once, at night and on holidays too. Let it answer the same old questions, and let your team focus on closing deals and looking after customers.",
        bn: "লোক তো লাগবেই। কিন্তু একজন মানুষ একবারে একটা কলই ধরতে পারে, রাতে বাসায়ও যায়। এজেন্ট একসাথে কয়েকটা কল ধরে, রাতে আর ছুটির দিনেও। একই কথা বারবার বলার কাজটা এজেন্ট করুক, আপনার টিম সময় দিক ডিল ক্লোজ করতে আর কাস্টমার ধরে রাখতে।",
      },
    },
    {
      q: { en: "What if the caller wants a person?", bn: "কাস্টমার যদি মানুষের সাথে কথা বলতে চায়?" },
      // Facts F12
      a: {
        en: "The agent transfers the call to someone on your team, if your phone system allows it. If not, it takes a message and tells your team on WhatsApp, so they can call back. We set up who gets told, and when, the way you want.",
        bn: "আপনার ফোন সিস্টেম সাপোর্ট করলে এজেন্ট কলটা সরাসরি আপনার টিমের কাউকে ট্রান্সফার করে দেয়। না করলে মেসেজ রেখে হোয়াটসঅ্যাপে টিমকে জানায়, যাতে তারা কল ব্যাক করতে পারে। কখন কাকে জানাবে, সেটা আপনি যেভাবে বলবেন সেভাবেই সেট করে দিই।",
      },
    },
    {
      q: { en: "Can I keep my number?", bn: "এখনকার নাম্বারেই চলবে?" },
      // v6_web_faq_number, with "আপনার" on this page only: Parvej OK'd it on 2026-12-23
      a: {
        en: "Yes, we can use your current number if your phone system supports it. If needed, we can give you a separate one.",
        bn: "আপনার বর্তমান নাম্বার দিয়েও সেটআপ করা যাবে, যদি ফোন সিস্টেমটা সাপোর্ট করে। প্রয়োজনে আলাদা নাম্বারও দেওয়া যাবে।",
      },
    },
    {
      q: { en: "Will it work with my software?", bn: "আমার সফটওয়্যারের সাথে চলবে?" },
      // Facts F23
      a: {
        en: "CRM, ERP, accounts, stock or your online shop: we can connect to it if the software supports outside connections (an API). Not sure? Tell us its name and we'll check.",
        bn: "সিআরএম, ইআরপি, হিসাবের সফটওয়্যার, স্টক বা অনলাইন শপ, সবকিছুর সাথেই কানেক্ট করা যায়, যদি সফটওয়্যারটায় বাইরে থেকে কানেক্ট করার ব্যবস্থা (এপিআই) থাকে। আছে কি না জানেন না? নামটা বলুন, আমরা দেখে দেবো।",
      },
    },
    {
      q: { en: "Do you train AI on my data?", bn: "আমাদের ডেটা দিয়ে এআই ট্রেইন করবেন না তো?" },
      // v6_web_faq_training
      a: {
        en: "Your data is not used to train AI models.",
        bn: "আপনাদের ডেটা এআই মডেল ট্রেইন করার জন্য ব্যবহার করা হয় না।",
      },
    },
    {
      q: { en: "How much does it cost?", bn: "খরচ কেমন?" },
      // Structure from Parvej's pricing plan (2026-12-23), Facts F26, v6_web_price_quote. No amounts here.
      a: {
        en: "There's a one-time setup fee, then a monthly plan. You pay half the setup fee to start, we make 50 free calls to your own list, and you pay the other half after seeing the results. Each plan comes with a set number of call minutes, so fewer calls means a smaller plan. How complex the work is and which software it connects to also factor in. Share the details and Parvej will work out a quote for you.",
        bn: "একবার সেটআপ ফি, তারপর মাসে মাসে প্ল্যান। শুরুতে অর্ধেক সেটআপ ফি দেবেন, আমরা আপনার লিস্টে ৫০টা কল ফ্রি করে দেখাবো, বাকি অর্ধেক রেজাল্ট দেখার পর। প্রতি প্ল্যানে কলের মিনিট ধরা থাকে, তাই কল কম হলে প্ল্যানও ছোট। কাজটা কতটা জটিল আর কোন সফটওয়্যারের সাথে কানেক্ট করতে হবে, সেটাও দেখতে হয়। এগুলো জানালে পারভেজ ভাই আপনার জন্য একটা কোটেশন করে দেবেন।",
      },
    },
  ] as { q: Copy; a: Copy }[],
};

export const form = {
  title: { en: "How many calls a day? Tell us.", bn: "দিনে কয়টা কল, বলুন।" },
  // Facts F13, F27
  points: [
    { en: "A call within an hour, in sha Allah. At night, the next morning", bn: "ইনশাআল্লাহ এক ঘণ্টার মধ্যে কল, রাতে দিলে সকালে" },
    { en: "30 minutes on Google Meet, with a demo", bn: "গুগল মিটে ৩০ মিনিট, ডেমোও দেখবেন" },
    { en: "It's all free", bn: "পুরোটাই ফ্রি" },
  ],
  // Offer from Parvej's pricing plan; he OK'd showing it on 2026-12-23, with 50% of the setup fee paid first.
  offer: {
    en: "Like the demo? Start with half the setup fee. We'll make 50 calls to your own list, free. Pay the other half after you've seen the results.",
    bn: "ডেমো ভালো লাগলে অর্ধেক সেটআপ ফি দিয়ে শুরু। আপনার নিজের লিস্টে ৫০টা কল ফ্রি করে দেখাবো। বাকি অর্ধেক রেজাল্ট দেখার পর।",
  },
  fit: {
    en: "This works best if you handle 50 or more calls a day. If it's only 10 or 15, you probably don't need us yet.",
    bn: "দিনে ৫০টার বেশি কল থাকলে সবচেয়ে কাজে দেবে। ১০–১৫টা হলে এখনই দরকার নেই।",
  },
  name: { en: "Your name", bn: "আপনার নাম" },
  company: { en: "Company name", bn: "কোম্পানির নাম" },
  phone: { en: "Phone number", bn: "ফোন নাম্বার" },
  volume: { en: "Roughly how many calls a day?", bn: "দিনে মোটামুটি কয়টা কল?" },
  proof: { en: "SS Agro: 2,100+ calls · 800+ leads · 1,000+ tons of orders", bn: "এস এস এগ্রো: ২,১০০+ কল · ৮০০+ লিড · ১,০০০+ টন মালের অর্ডার" },
  submit: { en: "Get a free demo", bn: "ফ্রি ডেমো নিন" },
  sending: { en: "Sending…", bn: "পাঠানো হচ্ছে…" },
  badPhone: { en: "Please check the number. It should look like 01712345678.", bn: "নাম্বারটা আরেকবার দেখুন। এমন হবে: 01712345678" },
  captcha: { en: "Please tick the robot check box first.", bn: "আগে রোবট চেকের ঘরে টিক দিন।" },
  failed: { en: "That didn't send. Please try again, or message us on WhatsApp.", bn: "পাঠানো যায়নি। আবার চেষ্টা করুন, নাহলে হোয়াটসঅ্যাপে মেসেজ দিন।" },
  doneTitle: { en: "Got it. Thank you!", bn: "পেয়ে গেছি। ধন্যবাদ!" },
  doneBodyDay: { en: "We'll call you within an hour, in sha Allah, to set up your demo.", bn: "ডেমোর সময় ঠিক করতে ইনশাআল্লাহ এক ঘণ্টার মধ্যে আপনাকে কল দেবো।" },
  doneBodyNight: { en: "We'll call you in the morning, in sha Allah, to set up your demo.", bn: "ডেমোর সময় ঠিক করতে ইনশাআল্লাহ সকালে আপনাকে কল দেবো।" },
  pickTime: { en: "Pick a meeting time now", bn: "এখনই মিটিংয়ের সময় ঠিক করুন" },
} satisfies Record<string, Copy | Copy[]>;

/** `en` is what lands in our inbox, whichever language the visitor used. */
export const volumeOptions: Copy[] = [
  { en: "0–20", bn: "০–২০" },
  { en: "20–50", bn: "২০–৫০" },
  { en: "50–200", bn: "৫০–২০০" },
  { en: "200–1,000", bn: "২০০–১,০০০" },
  { en: "1,000+", bn: "১,০০০+" },
];
