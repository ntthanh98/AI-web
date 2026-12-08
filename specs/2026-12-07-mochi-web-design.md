# Mochi Web — bản web giống app Windows "Đào • XiaoZhi" (Giai đoạn 1: demo giao diện)

Ngày: 2026-12-07
Trạng thái: chờ duyệt
Repo: `ntthanh98/AI-web` (nhánh `main`)

---

## 1. Mục đích và lý do

Người dùng đã deploy bản tài liệu VitePress của py-xiaozhi lên Vercel, nhưng thứ họ thực sự muốn là **trải nghiệm app Windows "Đào • XiaoZhi" ngay trên web**, không phải một trang docs.

Giai đoạn 1 làm bản **demo giao diện chạy được**: mở link là thấy đúng cửa sổ "Đào", mặt Mochi neon biết thở/nháy mắt/đổi biểu cảm, bấm nói thì chạy đúng chuỗi trạng thái `idle → listening → thinking → speaking → idle`, gõ chữ thì có câu trả lời mẫu. Không backend, không tài khoản, deploy tĩnh.

Giai đoạn 1 là **nền kiến trúc** cho giai đoạn 2 (nói chuyện thật với server XiaoZhi qua WebSocket/MQTT + audio Opus): mọi thứ đi qua một state machine + transport interface, nên giai đoạn 2 chỉ thay transport và thêm xử lý audio, không viết lại UI.

## 2. Mục tiêu

- Tái tạo **đúng** cửa sổ chính của app QML `mochi-release` (không phải ảnh docs cũ):
  - Khung frameless nền đen, viền neon kép bo góc, hạt sáng chạy quanh chu vi.
  - Mặt Mochi: mắt/miệng dạng "glow pill", 12 biểu cảm, nháy mắt ngẫu nhiên, tự buồn ngủ sau 75 giây rảnh.
  - Thanh trên: `Đào · v…` + nút **Mini / − / ×**.
  - Dòng trạng thái giữa: `Đang suy nghĩ…` / `Đang nói` / `Mất kết nối` / trạng thái rảnh.
  - Đáy: dòng hội thoại 2 dòng + hàng nút **[Bấm để nói][■][⚙]**. Ô nhập chữ **ẩn**, hiện khi bấm vào dòng hội thoại hoặc nhấn `/` (xem §7.3).
  - **Mini mode** 254×266: `Đào` + **[Ghim][Mở lớn]** + trạng thái + **[Bấm để nói][■ Dừng]**.
  - Bảng **Cài đặt** tối giản, có tab xem trước 12 biểu cảm.
- Chuỗi hội thoại giả lập chạy mượt, có "mouth level" dao động khi nói để miệng mở/đóng theo.
- Chuyển ngôn ngữ **vi / en / zh** (mặc định `vi`), lưu localStorage.
- Responsive: desktop hiển thị như một "cửa sổ app" đặt giữa nền tối; mobile full-screen không viền cửa sổ.
- Tôn trọng `prefers-reduced-motion`, điều hướng bàn phím, aria-label.
- Build tĩnh, deploy Vercel, không phụ thuộc server.

## 3. Không nằm trong phạm vi (giai đoạn 1)

- Kết nối thật tới server XiaoZhi (WebSocket/MQTT), kích hoạt thiết bị, token.
- Thu micro thật → Opus, phát TTS thật, wake word (Sherpa-ONNX).
- Nhạc YouTube/server, waveform nhạc thật, nhắc hẹn, tự cập nhật, tray, phím tắt toàn cục, chụp màn hình, điều khiển âm lượng hệ thống.
- Toàn bộ cây Cài đặt của app desktop (chỉ 3 tab tối giản).
- Thay đổi site tài liệu hiện có (giữ nguyên, không đụng vào `docs/`).

## 4. Anti-goals (làm xong vẫn tính là thất bại nếu…)

- Trông giống một chatbot chung chung thay vì "Đào".
- Mặt Mochi là ảnh tĩnh hoặc GIF — phải là hình học vẽ lại, animate theo trạng thái.
- Phải chạy backend mới xem được.
- Làm hỏng hoặc thay thế site docs đang chạy.
- Hiệu ứng nặng, giật trên máy yếu/điện thoại.

## 5. Ràng buộc

- Vercel static hosting; repo `AI-web` (SHA-1) đã hoạt động; mỗi push `main` auto-deploy.
- pnpm + Node 22 (theo `AGENTS.md` của workspace).
- React + Vite + TypeScript (người dùng đã chốt, xem Approaches).
- Không secret, không env bắt buộc.
- App nằm trong thư mục `app/` của repo, **project Vercel riêng**, Root Directory `app`. Site docs giữ project hiện tại, Root Directory `./`, không đổi gì. Lý do: không rủi ro cho bản docs đang chạy; hai bản build độc lập; cùng một repo theo yêu cầu "dùng luôn AI-web".

## 6. Approaches đã cân nhắc

| | Cách | Ưu | Nhược |
|---|---|---|---|
| A | Vue 3 + Vite + TS | Cùng stack VitePress, nhẹ | Hệ sinh thái animation/3D/audio ít "đồ chơi" hơn |
| **B (đã chọn)** | **React + Vite + TS** | Framer Motion / R3F / shadcn cho giai đoạn sau; nhiều thư viện audio & state machine; trần tính năng cao hơn | Lệch stack với docs (không ảnh hưởng vì app tách riêng) |
| C | HTML/CSS/JS thuần | Nhanh nhất | Khó mở rộng sang voice thật, khó test |

Người dùng chọn **B**, kèm yêu cầu "dùng luôn AI-web".

## 7. Thiết kế

### 7.1 Kiến trúc tổng thể

```
AI-web/
├── docs/                     # VitePress (giữ nguyên, project Vercel #1)
├── app/                      # NEW — React app (project Vercel #2, Root Directory: app)
│   ├── package.json          # độc lập, lockfile riêng, KHÔNG dùng pnpm workspace
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── styles/tokens.css     # biến màu/kích thước lấy từ MainWindow.qml + MochiFace.qml
│       ├── machine/              # state machine + transport interface
│       │   ├── types.ts
│       │   ├── machine.ts        # reducer thuần, test được
│       │   ├── demoTransport.ts  # giả lập hội thoại
│       │   └── replies.ts        # câu trả lời mẫu theo vi/en/zh
│       ├── components/
│       │   ├── MochiWindow.tsx   # khung + thanh trên + trạng thái + đáy
│       │   ├── MochiFace.tsx     # SVG/CSS face + hạt viền
│       │   ├── ControlBar.tsx
│       │   ├── MiniMode.tsx
│       │   ├── SettingsSheet.tsx
│       │   └── FaceGallery.tsx
│       ├── i18n/ (vi.ts, en.ts, zh.ts, useI18n.ts)
│       └── hooks/ (useMochiMachine.ts, useReducedMotion.ts, useWindowChrome.ts)
└── specs/                    # tài liệu thiết kế (không được VitePress build)
```

- **Không** tạo `pnpm-workspace.yaml` ở root để tránh Vercel/pnpm gộp dependency giữa docs và app. `app/` có `pnpm-lock.yaml` riêng.
- Root `package.json` + `vercel.json` của docs không sửa.
- Thêm `app/vercel.json` (framework `vite`, output `dist`) để project #2 không cần cấu hình tay.

### 7.2 Mô hình trạng thái

Một reducer thuần, một chiều:

```ts
type Phase = "idle" | "listening" | "thinking" | "speaking" | "offline";
// 12 biểu cảm đúng theo MochiFace.qml (danh sách "faces")
type Face = "idle" | "listening" | "thinking" | "speaking" | "happy" | "sleepy"
          | "wink" | "surprised" | "confused" | "shy" | "sad" | "laughing";

interface State {
  phase: Phase;
  emotion: string;         // cảm xúc thô từ nguồn (vd "loving", "crying"); map sang Face
  previewFace: Face | null; // ép biểu cảm để xem trước, null = theo phase/emotion
  mouthLevel: number;      // 0..1, cập nhật ~30fps khi speaking
  caption: string;         // dòng hội thoại 2 dòng
  mode: "manual" | "auto";
  connection: "online" | "offline";  // toggle trong Cài đặt để demo trạng thái lỗi
  settingsOpen: boolean;
  inputOpen: boolean;      // ô nhập chữ đang mở
  mini: boolean;
  pinned: boolean;         // mini luôn nổi trên nội dung
  talkStartedAt?: number;
}
```

Biểu cảm hiển thị tính đúng như `MochiFace.qml`:

```
expression = previewFace
  ?? (phase === "offline" ? "sad"
    : phase === "speaking" ? (emotionMap[emotion] ?? "speaking")
    : phase === "idle" && sleepy ? "sleepy"
    : phase)                                  // idle | listening | thinking
```

`emotionMap`: happy/loving/excited/relaxed → `happy`; sleepy → `sleepy`; winking → `wink`; surprised/shocked → `surprised`; confused → `confused`; embarrassed → `shy`; sad/crying → `sad`; laughing/funny/silly → `laughing`; thinking → `thinking`. Không có `neutral`: khi emotion là `neutral` thì rơi về phase (idle → `idle`).

- `sendTalk()` (manual): `idle/offline? → listening` → sau khi "thu" xong → `thinking` → `speaking` (caption chạy chữ) → `idle`.
- `auto` mode: một cú bấm chạy trọn chuỗi (không cần giữ), nút đổi nhãn theo `main.button.start_chat`.
- Gõ chữ + Enter/gửi: `thinking` 700ms → `speaking` câu trả lời mẫu khớp từ khoá, không khớp thì câu mặc định.
- `offline` (bật trong Cài đặt): trạng thái `Mất kết nối` màu `#ff9bcb`, hạt viền đổi màu hồng `#ff91a9` (viền khung **giữ nguyên** static như QML), nút đổi thành **Thử lại**; bấm vào thì giả lập kết nối lại.
- `thinking` quá 20s → tự về `idle` (giống `_waiting` timer 20000ms trong `main_model.py`).
- `mouthLevel` chỉ > 0 khi `speaking`, làm mượt `lerp` 0.30 khi giảm / 0.63 khi tăng (giống `_sample_mouth`).
- Transport interface để giai đoạn 2 cắm vào:

```ts
interface AssistantTransport {
  connect(): void;
  disconnect(): void;
  sendAudio(chunk: ArrayBuffer): void;
  sendText(text: string): void;
  abort(): void;
  on(event: "phase" | "emotion" | "caption" | "mouth", cb: (v: any) => void): void;
}
```

Giai đoạn 1 dùng `DemoTransport` (timer + kịch bản). Giai đoạn 2 thêm `WebSocketTransport` trỏ tới backend bridge; UI và machine không đổi.

### 7.3 Giao diện — cửa sổ chính

Kích thước theo đúng công thức `MainWindow.qml`, không cố định 450×800:

```
width  = clamp(340, min(450, 0.49 * innerHeight), 450)
height = round(width * 16 / 9)
```

→ màn 1440×900: 450×800; laptop 1366×768: 376×669; màn thấp <600px: khung co tiếp nhưng không nhỏ hơn 340 rộng, trang được phép cuộn dọc. Toàn bộ số đo bên trong (lề 24, mặt 77%/52%, caption 78%, đáy 7.6%, chữ 11/13/14px) tính theo % hoặc theo `width` như QML, nên khung co là cả layout co, không cần breakpoint riêng. Trên web: khung đặt giữa nền gradient tối (gần đen, vignette nhẹ), bo góc, viền neon kép. Mobile (<640px): app full-screen, bỏ khung ngoài, giữ viền neon bên trong, tôn trọng `safe-area-inset` và `100dvh`.

```
┌──────────────────────────────────────┐   nền đen #000
│ Đào · 1.0.0          [Mini] [−] [×]  │   24px lề, chữ 11px #98abb9
│                                      │
│           Đang suy nghĩ…             │   y ≈ 15% chiều cao, 14px, màu theo phase
│                                      │
│      ╭──╮            ╭──╮            │   mắt: pill glow, 83×83 (mặc định)
│      ╰──╯            ╰──╯            │
│              ▬▬▬                     │   miệng: pill, cao theo mouthLevel
│                                      │
│                                      │
│   "câu trả lời / lời thoại 2 dòng"   │   78% rộng, 14px #dbd9e9, tối đa 2 dòng
│      [ Bấm để nói ] [■] [⚙]         │   139×40, 38×40, 38×40
└──────────────────────────────────────┘
```

Chi tiết hành vi:

- **Thanh trên**: `Đào · {version}` (version lấy từ `package.json` app). `Mini` chuyển mini mode; `−` ẩn khung vào "thanh dock" nhỏ ở góc (trên web: thu gọn thành pill `Đào` bấm để mở lại); `×` mở hộp xác nhận "Đóng Đào?" với 2 lựa chọn "Đóng" (về trạng thái nghỉ, hiện nút mở lại) hoặc "Ở lại". Trên web không thể thoát tab nên `×` = "tắt" app trong trang.
- **Dòng trạng thái**: `thinking → "Đang suy nghĩ…"`, `offline → "Mất kết nối"`, `speaking → "Đang nói"`, còn lại lấy `statusText` i18n (`Sẵn sàng`, `Đang nghe…`). Màu **theo QML**: `#65f6ff` cho mọi trạng thái, riêng `offline` là `#ff9bcb`. (Màu tím/ngọc của hạt viền KHÔNG áp lên chữ trạng thái — bản thiết kế trước ghi sai, QML là chuẩn.)
- **Nút nói**: nhãn theo `talkLabel` của QML: offline → `Thử lại`; listening & manual → `Gửi lời nói`; auto → nhãn auto; còn lại → `Bấm để nói`. Giữ chuột/`Space` khi manual = đang thu; thả ra = gửi (giống "hold to talk"), bấm nhanh vẫn chạy được chuỗi.
- **Nút ■**: hiện khi `speaking`/`thinking` (hoặc đang phát "nhạc" giả lập — không có ở giai đoạn 1). Bấm → `abort()` → `idle`.
- **Nút ⚙**: mở/đóng Cài đặt, đổi màu khi mở (`#23444d`).
- **Phím tắt**: `Ctrl+Space` = nói (như app desktop), `/` = mở ô nhập chữ, `Esc` đóng ô nhập/Cài đặt/mini.
- **Ô nhập chữ (ẩn)**: main window thật không có ô nhập, nên mặc định không hiển thị. Bấm vào dòng hội thoại (hoặc phím `/`) → hàng nhập trượt ra ngay dưới hàng nút, cao 40px, gồm `XTextField` + nút **Gửi**, cách hàng nút 8px; mặt Mochi thu nhẹ 18px để nhường chỗ. Gửi xong hoặc `Esc` → đóng, layout trở lại đúng QML. Trên mobile, mở ô nhập đẩy khung theo `dvh` để bàn phím ảo không che nút.
- Caption: hiển thị text đang nói; khi `speaking` chạy hiệu ứng gõ chữ 18–28ms/ký tự, cuộn tối đa 2 dòng, hết thì giữ 2.5s.

### 7.4 Mặt Mochi

Vẽ bằng **SVG + CSS** (không Canvas): mắt/miệng là các `rect` bo tròn có gradient + 2 lớp halo mờ, khớp `GlowPill` của QML; đường cười là `path` stroke `#cafff4`; hạt viền dùng `offset-path`/`offset-distance` với đường bo góc, hoặc dùng SVG `<animateMotion>`.

Khung: inset 10px, bo góc 24px, viền 2px `#6731ac` + quầng 4px `#3430357b` — **cố định, không đổi theo phase** (QML chỉ đổi màu hạt: `thinking #b88cff`, `listening #6affdb`, `offline #ff91a9`, còn lại `#98faff`).

Quy tắc biểu cảm (rút từ `MochiFace.qml`; **QML là chuẩn** — số đo dưới đây là quy đổi ở khung 450×800, builder bám công thức gốc khi khung co):

| Biểu cảm | Mắt | Miệng |
|---|---|---|
| `idle` | pill 83×83 | pill mảnh 80×12 |
| `listening` | pill rộng 93×~93 (to hơn) | chấm tròn nhỏ |
| `thinking` | mắt trái nhích lên + lệch phải, mắt phải squint | pill nhỏ lệch phải |
| `speaking` | pill | mở/đóng theo `mouthLevel`, tối đa ~55px |
| `happy` | cung cong (smile eyes) | cung cong |
| `laughing` | cung cong | miệng mở to |
| `sleepy` | pill dẹt | pill nhỏ |
| `wink` | mắt trái squint | pill |
| `surprised` | pill to | miệng mở |
| `confused` | mắt phải squint, lệch | pill lệch |
| `shy` | pill cao hơn | chấm tròn |
| `sad` | pill xoay ∓13° | cung cong ngược |

- Nháy mắt: mỗi 2.7–5s, hạ chiều cao mắt còn 13% trong 88ms rồi mở lại (chỉ khi không talking và không preview biểu cảm).
- Buồn ngủ: `idle` liên tục 75s → `sleepy`.
- Hạt viền: 34 hạt, kích thước 4px + halo 14px, tốc độ vòng/giây theo phase (`thinking 0.45`, `listening 0.33`, `speaking 0.30`, `offline 0.10`, `idle 0.17`), độ sáng nhấp nhô theo `mouthLevel` khi nói.
- `prefers-reduced-motion`: tắt hạt chạy, tắt nháy mắt tự động, giảm transition, vẫn đổi biểu cảm tức thì.
- Kích thước mặt: `min(77% rộng, 52% cao)` → ~346×218 ở 450×800; co giãn theo khung.

### 7.5 Mini mode

- Kích thước 254×266. Hiển thị dạng **card nổi cố định góc dưới-phải** khi `mini`, có thể kéo bằng chuột (chỉ trong trang), nút **Ghim** = `position: fixed` + `z-index` cao (mô phỏng always-on-top).
- Nội dung: hàng đầu `Đào` + `[Ghim][Mở lớn]`; giữa là mặt Mochi thu nhỏ; đáy là trạng thái 1 dòng (`Sẵn sàng` mặc định) + `[Bấm để nói][■ Dừng]`.
- Khi mini, cửa sổ chính ẩn (không render song song để đỡ CPU); chuyển mode bằng animation 200ms.
- Mobile: mini mode mở thành bottom sheet.

### 7.6 Cài đặt (tối giản)

Panel trượt từ phải (desktop) / bottom sheet (mobile), nền `#0b0d16`, cùng ngôn ngữ viền neon:

1. **Hiển thị**: ngôn ngữ (vi/en/zh), bật/tắt hiệu ứng hạt, mật độ animation (đầy đủ/giảm).
2. **Hội thoại**: chế độ `Thủ công / Tự động`, giả lập `Mất kết nối` (toggle), tốc độ trả lời mẫu (nhanh/vừa/chậm).
3. **Mặt**: 12 nút xem trước biểu cảm + nút "Tự động".
4. **Giới thiệu**: phiên bản, link tới docs (hằng số `DOCS_URL`, hiện là `https://ai-web-two-blue.vercel.app` — cập nhật nếu project docs được đổi tên) và GitHub.
5. Chân panel: ghi chú "Bản demo giao diện — giọng nói thật sẽ có ở bản tiếp theo".

Không có tab âm thanh/thiết bị/thông báo ở giai đoạn 1 (không có gì thật để cấu hình).

### 7.7 Nội dung giả lập

- Bộ câu trả lời mẫu theo 3 ngôn ngữ, ~12 câu mỗi ngôn ngữ, gán theo từ khoá: chào hỏi, thời tiết, giờ, bạn là ai, cảm ơn, tạm biệt, hát, kể chuyện, còn lại = câu mặc định.
- Khi `speaking`, caption hiển thị câu trả lời và `emotion` đổi ngẫu nhiên trong {`neutral`, `happy`, `laughing`, `thinking`, `shy`}; `neutral` rơi về biểu cảm của phase.
- Có nút demo "Thử biểu cảm" trong tab Mặt.

### 7.8 Trang bọc ngoài khung app

- Nền trang: gradient tối `#05060c → #0b0f1a` + vignette; ở desktop thêm vài đốm sáng mờ rất nhẹ (không gây nhiễu).
- Góc trên-trái: nhãn nhỏ `py-xiaozhi` + link **Tài liệu** trỏ sang site docs (URL cấu hình qua hằng số `DOCS_URL`).
- Góc dưới: dòng chú thích nhỏ `Bản demo giao diện · chưa kết nối trợ lý thật`.
- Mobile: bỏ nền trang, app full-screen, có `safe-area-inset`.

### 7.9 i18n

- Ba file `vi.ts`, `en.ts`, `zh.ts` cùng shape, type `Dict` để thiếu key là lỗi TypeScript.
- Mặc định `vi`; đọc `localStorage.mochi.locale`; đồng bộ `<html lang>`.
- Toàn bộ nhãn lấy từ dict — không hardcode tiếng Việt trong component (khác app QML hiện tại, nơi một số nhãn còn hardcode).

### 7.10 Hiệu năng & chất lượng

- Không thư viện animation nặng ở giai đoạn 1 (CSS transition + `requestAnimationFrame` cho mouth). Framer Motion chỉ thêm khi cần transition phức tạp ở giai đoạn 2.
- Vòng lặp mouth chỉ chạy khi `speaking`; hạt viền dùng CSS animation (compositor-friendly), tắt khi tab ẩn.
- Mục tiêu: bundle JS < 80KB gzip, LCP < 1.5s trên 4G, không layout shift.
- Kiểm tra: `pnpm build` + `pnpm test` (Vitest) phải pass; Lighthouse mobile ≥ 90 performance/accessibility.

### 7.11 Test

- Unit (Vitest): reducer chuyển trạng thái đúng (idle→listening→thinking→speaking→idle, abort, offline→retry, thinking timeout 20s), `talkLabel`, chọn câu trả lời theo từ khoá/ngôn ngữ, i18n đủ key.
- Component (React Testing Library): bấm nút nói đổi nhãn, mở/đóng Cài đặt, chuyển ngôn ngữ đổi text, mini mode render đúng bộ nút.
- Thủ công: so layout/màu với **QML** (nguồn chuẩn; không có ảnh app mới), người dùng xem bản chạy và góp ý; kiểm tra reduced-motion; 375px, 768px thấp, 1440px.

### 7.12 Deploy

1. Thêm `app/` vào repo `AI-web`, push `main` — docs tự deploy lại (không đổi output).
2. **Mình làm:** build + `pnpm preview` local, chạy hết test, kiểm tra chuỗi trạng thái/mini/ngôn ngữ trong trình duyệt; đưa URL preview local và hướng dẫn.
3. **Bạn làm:** Vercel → **Add New → Project** → import `ntthanh98/AI-web` → **Root Directory: `app`** → Framework **Vite** → Deploy. Project riêng, tên gợi ý `dao-xiaozhi` (URL `dao-xiaozhi.vercel.app` nếu còn trống).
4. **Mình làm tiếp:** sau khi có URL, kiểm tra `/`, nút nói, mini mode, đổi ngôn ngữ, reload giữ ngôn ngữ, link Tài liệu. Xong mới coi là hoàn thành.

### 7.13 Giai đoạn 2 (định hướng, không làm bây giờ)

- Backend bridge giữ WebSocket/MQTT tới server XiaoZhi (Node hoặc Python, chạy ngoài Vercel — Fly.io/Render/VPS), vì Vercel serverless không giữ kết nối dài.
- Trình duyệt: `getUserMedia` → WebAudio → Opus (WASM) → WebSocket; nhận TTS Opus → decode → phát.
- Kích hoạt thiết bị (màn hình ActivationWindow) + lưu token.
- Real mouth level từ audio; nhạc YouTube/server; wake word chỉ khi backend hỗ trợ (hoặc bỏ, vì web không chạy offline model tốt).
- Machine + transport interface ở giai đoạn 1 giữ nguyên; chỉ thêm implementation mới.

## 8. Những gì để builder tự quyết

- Tên component nhỏ, cách chia file trong `components/`.
- Dùng SVG `animateMotion` hay CSS `offset-path` cho hạt viền (chọn cái nhẹ và mượt hơn trên Safari).
- Có dùng Tailwind hay CSS thuần: **đề xuất CSS Modules + biến CSS** (bám sát số đo/màu trong `MainWindow.qml` + `MochiFace.qml`, ít dependency, dễ chỉnh về sau); builder có thể đổi nếu thấy Tailwind nhanh hơn, miễn không phá token.
- Nội dung chính xác của 12 câu trả lời mẫu mỗi ngôn ngữ.
- Easing/duration cụ thể cho từng animation (bám theo số trong QML khi có).
- Có thêm hiệu ứng âm thanh nhỏ (blip) hay không: **không** ở giai đoạn 1.

## 9. Rủi ro đã biết

- **Sai lệch thị giác** so với app Qt thật (font, blur, gradient) — giảm thiểu bằng cách bám đúng số đo/mã màu trong QML và so layout từng bước; chấp nhận khác biệt nhỏ do engine render, người dùng góp ý sau khi chạy.
- **Web không có "always on top" thật** — mini + Ghim chỉ là `position: fixed` trong tab.
- **Mobile**: khung 450×800 không vừa; dùng layout full-screen riêng (đã nêu).
- **Hai project Vercel cùng repo**: nếu sau này muốn một domain duy nhất (app ở `/`, docs ở `/docs`) thì cần build gộp — để giai đoạn sau, không làm bây giờ.
