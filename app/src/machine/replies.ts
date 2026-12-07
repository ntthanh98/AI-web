import type { Locale } from "./types";

export interface ReplyRule {
  id: string;
  test: (normalized: string) => boolean;
  replies: Record<Locale, string[]>;
}

const has = (words: string[]) => (text: string) => words.some((w) => text.includes(w));

export const REPLIES: ReplyRule[] = [
  {
    id: "identity",
    test: has(["bạn là ai", "who are you", "你是谁", "你叫什么"]),
    replies: {
      vi: [
        "Mình là Đào, trợ lý giọng nói của py-xiaozhi — bản web demo giao diện.",
        "Mình là Đào, được dựng lại từ app Windows py-xiaozhi.",
      ],
      en: [
        "I'm Đào, the voice assistant from py-xiaozhi — a web UI demo.",
        "I'm Đào, rebuilt from the py-xiaozhi Windows app.",
      ],
      zh: [
        "我是 Đào，py-xiaozhi 的语音助手——这是网页界面演示。",
        "我是 Đào，从 py-xiaozhi 的 Windows 应用重绘而来。",
      ],
    },
  },
  {
    id: "weather",
    test: has(["thời tiết", "weather", "天气"]),
    replies: {
      vi: [
        "Bản demo chưa nối dữ liệu thời tiết thật, nhưng ngoài trời trông thật tuyệt để mở cửa sổ.",
        "Mình chưa tra được thời tiết trong bản demo. Khi nối trợ lý thật, mình sẽ kiểm tra giúp bạn.",
      ],
      en: [
        "This demo has no live weather feed yet, but it looks like a good day to open a window.",
        "I can't read the forecast in the demo yet. With the real assistant, I'll check it for you.",
      ],
      zh: [
        "这个演示还没有接入实时天气，不过今天看起来很值得开窗透透气。",
        "演示版还查不到天气，等接入真正的助手后我马上帮你查。",
      ],
    },
  },
  {
    id: "time",
    test: has(["mấy giờ", "giờ", "time", "几点", "时间"]),
    replies: {
      vi: [
        "Bản demo chưa đọc được đồng hồ, nhưng mình luôn sẵn sàng bất cứ lúc nào.",
        "Giờ trên máy bạn là giờ đẹp nhất trong ngày — và mình đang ở đây.",
      ],
      en: [
        "The demo doesn't keep a clock, but I'm here whenever you need me.",
        "Your computer clock knows better than I do — I'm just happy to be here.",
      ],
      zh: [
        "演示版没有读取时钟，但我随时都在。",
        "你电脑上的时间一定比我准——我只负责陪你聊天。",
      ],
    },
  },
  {
    id: "thanks",
    test: has(["cảm ơn", "thank", "谢谢"]),
    replies: {
      vi: ["Không có gì! Rất vui được giúp bạn.", "Cảm ơn bạn, nghe vậy mình vui lắm."],
      en: ["You're welcome! Happy to help.", "Thank you — that makes me smile."],
      zh: ["不客气！很高兴能帮到你。", "谢谢你，听到这句我很开心。"],
    },
  },
  {
    id: "bye",
    test: has(["tạm biệt", "bye", "再见"]),
    replies: {
      vi: ["Tạm biệt nhé! Khi nào cần, bạn quay lại gọi mình.", "Hẹn gặp lại bạn!"],
      en: ["Goodbye! Come back and call me anytime.", "See you soon!"],
      zh: ["再见！需要的时候随时来找我。", "回头见！"],
    },
  },
  {
    id: "sing",
    test: has(["hát", "sing", "唱"]),
    replies: {
      vi: [
        "Bản demo chưa phát được nhạc, nhưng mình có thể ngân nga vài nốt: la la lá~",
        "Mình chưa có giọng hát thật, nhưng sẵn sàng bật nhạc khi có bản đầy đủ.",
      ],
      en: [
        "The demo can't play music yet, but here's a little hum: la la la~",
        "No real singing voice yet, but I'll play music once the full version lands.",
      ],
      zh: [
        "演示版还不能播放音乐，不过我可以哼两句：啦啦啦~",
        "还没有真正的歌声，等完整版上线就给你放音乐。",
      ],
    },
  },
  {
    id: "story",
    test: has(["kể chuyện", "story", "故事"]),
    replies: {
      vi: [
        "Ngày xửa ngày xưa, có một chú mèo nhỏ sống trong chiếc máy tính... và nó luôn lắng nghe bạn.",
        "Mình kể bạn nghe chuyện về py-xiaozhi: một trợ lý nhỏ, chạy được trên cả máy tính lẫn Raspberry Pi.",
      ],
      en: [
        "Once upon a time a tiny cat lived inside a computer... and it always listened to you.",
        "Here's a story: a small assistant that runs on desktops and Raspberry Pi alike.",
      ],
      zh: [
        "从前，有一只小猫住在一台电脑里……它一直在听你说话。",
        "给你讲个故事：一个小助手，既能在电脑上跑，也能在树莓派上跑。",
      ],
    },
  },
  {
    id: "greet",
    test: has(["chào", "hello", "hi", "hey", "你好", "您好"]),
    replies: {
      vi: ["Chào bạn! Mình là Đào, rất vui được gặp bạn.", "Hế lô! Hôm nay bạn muốn trò chuyện gì?"],
      en: ["Hi there! I'm Đào — lovely to meet you.", "Hello! What shall we talk about today?"],
      zh: ["你好！我是 Đào，很高兴见到你。", "嗨！今天想聊点什么？"],
    },
  },
];

const DEFAULT_REPLIES: Record<Locale, string[]> = {
  vi: [
    "Mình nghe rồi! Bản demo này chưa nối trợ lý thật, nhưng mình luôn sẵn sàng trò chuyện.",
    "Hay đấy! Khi có bản đầy đủ, mình sẽ trả lời bạn bằng giọng nói thật.",
    "Mình ghi nhận rồi nhé. Bạn muốn thử bấm nút nói hoặc đổi biểu cảm không?",
  ],
  en: [
    "I heard you! This demo isn't connected to the real assistant yet, but I'm always up for a chat.",
    "Nice one! In the full version I'll answer with a real voice.",
    "Noted. Want to try the talk button or preview a different face?",
  ],
  zh: [
    "我听到了！这个演示还没接上真正的助手，但我随时可以陪你聊。",
    "不错！等完整版上线，我会用真正的声音回答你。",
    "记下了。要不要试试说话按钮，或者换一个表情？",
  ],
};

/** Pick a canned reply for the given text. `rng` picks among a category's variants. */
export function pickReply(locale: Locale, text: string, rng: () => number = () => 0): string {
  const normalized = text.toLowerCase().trim();
  const rule = REPLIES.find((r) => r.test(normalized));
  const pool = rule ? rule.replies[locale] : DEFAULT_REPLIES[locale];
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[index];
}

export function clampCaption(text: string, max = 120): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export const DEMO_EMOTIONS = ["neutral", "happy", "laughing", "thinking", "shy"] as const;

export function randomEmotion(rng: () => number = Math.random): string {
  const index = Math.min(DEMO_EMOTIONS.length - 1, Math.floor(rng() * DEMO_EMOTIONS.length));
  return DEMO_EMOTIONS[index];
}
