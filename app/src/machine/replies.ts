export interface ReplyRule {
  id: string;
  test: (normalized: string) => boolean;
  replies: string[];
}

const has = (words: string[]) => (text: string) => words.some((w) => text.includes(w));

export const REPLIES: ReplyRule[] = [
  {
    id: "identity",
    test: has(["bạn là ai", "bạn tên gì", "tên bạn", "bạn là gì"]),
    replies: [
      "Mình là Đào, trợ lý giọng nói của py-xiaozhi — bản web demo giao diện.",
      "Mình là Đào, được dựng lại từ app Windows py-xiaozhi.",
    ],
  },
  {
    id: "weather",
    test: has(["thời tiết", "trời mưa", "nắng", "dự báo"]),
    replies: [
      "Bản demo chưa nối dữ liệu thời tiết thật, nhưng ngoài trời trông thật tuyệt để mở cửa sổ.",
      "Mình chưa tra được thời tiết trong bản demo. Khi nối trợ lý thật, mình sẽ kiểm tra giúp bạn.",
    ],
  },
  {
    id: "time",
    test: has(["mấy giờ", "giờ rồi", "bây giờ", "hôm nay"]),
    replies: [
      "Bản demo chưa đọc được đồng hồ, nhưng mình luôn sẵn sàng bất cứ lúc nào.",
      "Giờ trên máy bạn là giờ đẹp nhất trong ngày — và mình đang ở đây.",
    ],
  },
  {
    id: "thanks",
    test: has(["cảm ơn", "cám ơn", "thank"]),
    replies: ["Không có gì! Rất vui được giúp bạn.", "Cảm ơn bạn, nghe vậy mình vui lắm."],
  },
  {
    id: "bye",
    test: has(["tạm biệt", "chào nhé", "đi nhé", "bye"]),
    replies: ["Tạm biệt nhé! Khi nào cần, bạn quay lại gọi mình.", "Hẹn gặp lại bạn!"],
  },
  {
    id: "sing",
    test: has(["hát", "bài hát", "nhạc"]),
    replies: [
      "Bản demo chưa phát được nhạc, nhưng mình có thể ngân nga vài nốt: la la lá~",
      "Mình chưa có giọng hát thật, nhưng sẵn sàng bật nhạc khi có bản đầy đủ.",
    ],
  },
  {
    id: "story",
    test: has(["kể chuyện", "câu chuyện", "kể mình nghe"]),
    replies: [
      "Ngày xửa ngày xưa, có một chú mèo nhỏ sống trong chiếc máy tính... và nó luôn lắng nghe bạn.",
      "Mình kể bạn nghe chuyện về py-xiaozhi: một trợ lý nhỏ, chạy được trên cả máy tính lẫn Raspberry Pi.",
    ],
  },
  {
    id: "greet",
    test: has(["xin chào", "chào", "hello", "hi"]),
    replies: [
      "Chào bạn! Mình là Đào, rất vui được gặp bạn.",
      "Hế lô! Hôm nay bạn muốn trò chuyện gì?",
    ],
  },
];

const DEFAULT_REPLIES: string[] = [
  "Mình nghe rồi! Bản demo này chưa nối trợ lý thật, nhưng mình luôn sẵn sàng trò chuyện.",
  "Hay đấy! Khi có bản đầy đủ, mình sẽ trả lời bạn bằng giọng nói thật.",
  "Mình ghi nhận rồi nhé. Bạn muốn thử bấm nút nói hoặc đổi biểu cảm không?",
];

/** Pick a canned Vietnamese reply for the given text. `rng` picks among a category's variants. */
export function pickReply(text: string, rng: () => number = () => 0): string {
  const normalized = text.toLowerCase().trim();
  const rule = REPLIES.find((r) => r.test(normalized));
  const pool = rule ? rule.replies : DEFAULT_REPLIES;
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[index];
}

export function clampCaption(text: string, max = 120): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export const DEMO_EMOTIONS = ["neutral", "happy", "laughing", "shy"] as const;

export function randomEmotion(rng: () => number = Math.random): string {
  const index = Math.min(DEMO_EMOTIONS.length - 1, Math.floor(rng() * DEMO_EMOTIONS.length));
  return DEMO_EMOTIONS[index];
}
