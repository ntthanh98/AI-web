# Mochi Web (giai đoạn 1 — demo giao diện) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng web app tĩnh tái tạo cửa sổ "Đào • XiaoZhi" (mặt Mochi neon, mini mode, chuỗi hội thoại giả lập) trong `app/` của repo `AI-web`, deploy được trên Vercel.

**Architecture:** React + Vite + TS. Một reducer thuần giữ toàn bộ trạng thái hội thoại/UI; một `DemoTransport` phát sự kiện `phase/emotion/caption` theo thời gian; hook `useMochi` nối hai phần và chạy vòng `requestAnimationFrame` cho `mouthLevel`. UI chia thành `MochiWindow` (khung + thanh trên + trạng thái + đáy), `MochiFace` (SVG/CSS + hạt viền), `MiniMode`, `SettingsSheet`, `TextInputRow`.

**Tech Stack:** React 19, Vite, TypeScript, Vitest + jsdom + @testing-library/react, CSS Modules + CSS variables. pnpm.

**Spec:** `web/specs/2026-12-07-mochi-web-design.md`

## Global Constraints

- Thư mục app: `web/app/`, **không** tạo `pnpm-workspace.yaml`; lockfile riêng trong `app/`.
- Không sửa `web/docs/`, `web/package.json`, `web/vercel.json` (docs giữ nguyên).
- QML là nguồn chuẩn cho màu/số đo: chữ trạng thái `#65f6ff` (offline `#ff9bcb`), viền khung `#6731ac` + `#3430357b` cố định, hạt đổi màu theo phase (`#98faff` idle/speaking, `#6affdb` listening, `#b88cff` thinking, `#ff91a9` offline), nhấn `#65f6ff`, nền `#000`, caption `#dbd9e9`, nhãn trên `#98abb9`.
- Kích thước khung: `clamp(340px, min(450px, 49vh), 450px)` rộng, cao `= rộng × 16/9`; mobile < 640px full-screen.
- Ngôn ngữ: `vi` (mặc định), `en`, `zh`; lưu `localStorage["mochi.locale"]`; mọi nhãn qua dict, không hardcode.
- Không backend, không secret, không env bắt buộc. Không thêm thư viện animation/UI ở giai đoạn 1.
- `pnpm build` và `pnpm test` phải pass trước khi push.

## Review Focus

- Bấm nói liên tục khi đang `listening/thinking/speaking` → phải restart sạch, không kẹt phase, không chồng timer.
- Tab bị ẩn giữa `thinking/speaking` → quay lại không kẹt mouth ở giá trị cũ, caption vẫn đúng.
- Gửi text rỗng/toàn khoảng trắng hoặc rất dài (10k ký tự) → không gửi rỗng, caption kẹp 2 dòng, không phá layout.
- `localStorage` bị chặn (Safari private) hoặc chứa giá trị lạ → app vẫn boot với `vi`.
- `prefers-reduced-motion` + `offline` cùng lúc → không hạt chuyển động, màu hạt hồng tĩnh, chữ `Mất kết nối`.

---

### Task 1: Scaffold `app/` + tooling

**Files:**
- Create: `app/package.json`, `app/index.html`, `app/tsconfig.json`, `app/tsconfig.node.json`, `app/vite.config.ts`, `app/vercel.json`, `app/.gitignore`, `app/src/main.tsx`, `app/src/App.tsx`, `app/src/vite-env.d.ts`, `app/src/styles/global.css`
- Test: `app/src/smoke.test.tsx`

**Interfaces:**
- Produces: `pnpm dev/build/preview/test` chạy trong `app/`; `App` default export; `vitest` cấu hình `environment: "jsdom"`, `setupFiles: ["src/test-setup.ts"]`.

- [ ] **Step 1:** `cd app` (tạo thư mục), chạy `pnpm init` rồi `pnpm add react react-dom` và `pnpm add -D vite @vitejs/plugin-react typescript vitest jsdom @testing-library/react @testing-library/jest-dom @types/react @types/react-dom`.
- [ ] **Step 2:** Viết `vite.config.ts` (`react()` + `test: { environment: "jsdom", setupFiles: "./src/test-setup.ts", globals: true }`), `tsconfig.json` (strict, `jsx: "react-jsx"`, `types: ["vitest/globals"]`), script `test: "vitest run"`, `build: "tsc -b && vite build"`.
- [ ] **Step 3:** Viết test fail `smoke.test.tsx`:

```tsx
render(<App />);
expect(screen.getByRole("main")).toBeInTheDocument();
```

- [ ] **Step 4:** Chạy `pnpm test` → FAIL (App chưa có `main`).
- [ ] **Step 5:** Viết `App` tối thiểu `<main className="stage" />` + `test-setup.ts` import `@testing-library/jest-dom/vitest`; chạy `pnpm test` → PASS, `pnpm build` → PASS.
- [ ] **Step 6:** Commit `chore(app): scaffold react vite app`.

---

### Task 2: Types + reducer

**Files:**
- Create: `app/src/machine/types.ts`, `app/src/machine/machine.ts`
- Test: `app/src/machine/machine.test.ts`

**Interfaces:**
- Produces:
  - `type Phase = "idle" | "listening" | "thinking" | "speaking" | "offline"`
  - `type Face = "idle" | "listening" | "thinking" | "speaking" | "happy" | "sleepy" | "wink" | "surprised" | "confused" | "shy" | "sad" | "laughing"`
  - `interface State { phase: Phase; emotion: string; previewFace: Face | null; mouthLevel: number; caption: string; mode: "manual" | "auto"; connection: "online" | "offline"; settingsOpen: boolean; inputOpen: boolean; mini: boolean; pinned: boolean; particles: boolean; speed: "fast" | "normal" | "slow"; reducingMotion: boolean }`
  - `initialState: State`
  - `reducer(state: State, action: Action): State`
  - `Action` union: `{type:"start_talk"} | {type:"finish_talk"} | {type:"typing_submit", text: string} | {type:"set_phase", phase: Phase} | {type:"set_caption", caption: string} | {type:"set_emotion", emotion: string} | {type:"set_mouth", level: number} | {type:"abort"} | {type:"toggle_mode"} | {type:"set_connection", connection: "online"|"offline"} | {type:"retry"} | {type:"toggle_settings"} | {type:"set_settings", open: boolean} | {type:"toggle_input"} | {type:"set_input", open: boolean} | {type:"set_mini", mini: boolean} | {type:"toggle_pin"} | {type:"set_particles", on: boolean} | {type:"set_speed", speed: State["speed"]} | {type:"set_reducing_motion", on: boolean} | {type:"preview_face", face: Face | null}`
  - `talkLabelKey(state: State): "button.retry" | "button.sendSpeech" | "button.autoStart" | "button.holdToTalk"`

**Rules to pin in tests:**
- `start_talk` từ `idle` → `listening`, caption giữ nguyên; từ `speaking/thinking` → `listening` (restart, `mouthLevel: 0`); từ `offline` → giữ `offline`.
- `finish_talk` chỉ đổi `listening → thinking`; `typing_submit` với text đã trim → `thinking` + `caption: ""`; text rỗng → state không đổi.
- `set_phase` `"speaking"` → `mouthLevel` giữ; `"idle" | "listening" | "thinking" | "offline"` → `mouthLevel: 0`.
- `abort` → `phase: "idle"`, `mouthLevel: 0`.
- `set_connection` `"offline"` → `phase: "offline"`, `mouthLevel: 0`; `"online"` → `phase: "idle"`.
- `retry` chỉ có tác dụng khi `connection === "offline"` → `connection: "online"`, `phase: "idle"`.
- `toggle_mode` đảo `manual/auto`; `set_mini(true)` → `mini: true`, `settingsOpen: false`, `inputOpen: false`.
- `talkLabelKey`: offline → `button.retry`; listening + manual → `button.sendSpeech`; auto → `button.autoStart`; còn lại → `button.holdToTalk`.

- [ ] **Step 1:** Viết `machine.test.ts` với các case trên (import `initialState`, `reducer`, `talkLabelKey`).
- [ ] **Step 2:** `pnpm test src/machine/machine.test.ts` → FAIL (module chưa có).
- [ ] **Step 3:** Viết `types.ts` + `machine.ts` (reducer thuần, switch đủ nhánh, `initialState` mode manual, particles true, speed normal).
- [ ] **Step 4:** `pnpm test src/machine/machine.test.ts` → PASS.
- [ ] **Step 5:** Commit `feat(app): conversation state machine`.

---

### Task 3: Face expression resolution

**Files:**
- Create: `app/src/machine/face.ts`
- Test: `app/src/machine/face.test.ts`

**Interfaces:**
- Produces: `resolveFace(phase: Phase, emotion: string, sleepy: boolean, previewFace: Face | null): Face`; `EMOTION_MAP: Record<string, Face>`; `faceLabelKey(face: Face): string` trả `face.<face>`.

**Rules:**
- `previewFace` thắng mọi thứ.
- `offline` → `sad`; `speaking` → `EMOTION_MAP[emotion] ?? "speaking"`; `idle && sleepy` → `sleepy`; còn lại chính `phase`.
- Map: happy/loving/excited/relaxed→happy; sleepy→sleepy; winking→wink; surprised/shocked→surprised; confused→confused; embarrassed→shy; sad/crying→sad; laughing/funny/silly→laughing; thinking→thinking; `neutral` không có trong map.

- [ ] **Step 1:** Viết test 4 case (offline+sad, speaking+loving→happy, speaking+neutral→speaking, idle+sleepy→sleepy, previewFace `wink` trên offline → `wink`).
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết `face.ts`.
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): face expression resolution`.

---

### Task 4: Replies + caption clamp

**Files:**
- Create: `app/src/machine/replies.ts`
- Test: `app/src/machine/replies.test.ts`

**Interfaces:**
- Produces: `type Locale = "vi" | "en" | "zh"`; `pickReply(locale: Locale, text: string): string`; `clampCaption(text: string, max?: number): string`; `randomEmotion(rng?: () => number): string`.
- `pickReply` khớp keyword không phân biệt hoa/thường, theo thứ tự: chào (`chào|hello|hi|xin chào|你好|您好`), thời tiết (`thời tiết|weather|天气`), giờ (`giờ|mấy giờ|time|几点`), bạn là ai (`bạn là ai|who are you|你是谁`), cảm ơn (`cảm ơn|thanks|thank you|谢谢`), tạm biệt (`tạm biệt|bye|再见`), hát (`hát|sing|唱`), kể chuyện (`kể chuyện|story|故事`), mặc định.
- Mỗi ngôn ngữ có ≥ 12 câu, không rỗng. `clampCaption("x".repeat(500), 120)` → dài ≤ 121 và kết thúc bằng `…`.

- [ ] **Step 1:** Test fail: `pickReply("vi","Xin chào")` khác default; `pickReply` của 3 ngôn ngữ trả chuỗi khác nhau; `clampCaption("a".repeat(300), 100).length === 101`; `randomEmotion` với rng cố định trả phần tử thuộc `["neutral","happy","laughing","thinking","shy"]`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết `replies.ts` (bảng `{ match: RegExp, replies: Record<Locale, string[]> }`, chọn câu theo `text.length % replies.length` để ổn định khi test; `DEFAULT` tương tự).
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): demo replies`.

---

### Task 5: i18n

**Files:**
- Create: `app/src/i18n/vi.ts`, `app/src/i18n/en.ts`, `app/src/i18n/zh.ts`, `app/src/i18n/index.ts`, `app/src/i18n/storage.ts`
- Test: `app/src/i18n/i18n.test.ts`, `app/src/i18n/storage.test.ts`

**Interfaces:**
- Produces: `type Dict = typeof vi`; `dicts: Record<Locale, Dict>`; `useI18n(): { locale: Locale; setLocale(l: Locale): void; t: (key: string) => string }`; `readLocale(): Locale`; `writeLocale(l: Locale): void`.
- `t` nhận key phẳng dạng `"button.holdToTalk"`, `"face.idle"`, `"replies"` không cần; trả key nếu thiếu.
- `readLocale` bọc `localStorage` trong try/catch, chỉ trả `vi/en/zh`, mặc định `vi`.

**Keys bắt buộc (đủ cho mọi component):**
`app.name`, `app.version`, `status.idle`, `status.listening`, `status.thinking`, `status.speaking`, `status.offline`, `button.holdToTalk`, `button.sendSpeech`, `button.retry`, `button.autoStart`, `button.stop`, `button.settings`, `mode.manual`, `mode.auto`, `mode.switchToAuto`, `mode.switchToManual`, `window.mini`, `window.minimize`, `window.close`, `window.closeTitle`, `window.closeMessage`, `window.closeConfirm`, `window.closeStay`, `caption.waiting`, `caption.typeHere`, `input.placeholder`, `input.send`, `input.close`, `mini.pin`, `mini.expand`, `mini.stop`, `mini.ready`, `settings.title`, `settings.display`, `settings.conversation`, `settings.face`, `settings.about`, `settings.language`, `settings.particles`, `settings.particlesOn`, `settings.particlesOff`, `settings.motion`, `settings.motionFull`, `settings.motionReduced`, `settings.offline`, `settings.offlineHint`, `settings.speed`, `settings.speedFast`, `settings.speedNormal`, `settings.speedSlow`, `settings.faceAuto`, `settings.version`, `settings.docs`, `settings.github`, `settings.note`, `shell.docs`, `shell.note`, `face.idle`, `face.listening`, `face.thinking`, `face.speaking`, `face.happy`, `face.sleepy`, `face.wink`, `face.surprised`, `face.confused`, `face.shy`, `face.sad`, `face.laughing`.

- [ ] **Step 1:** Test fail: mọi key của `vi` có trong `en` và `zh`; `readLocale` với localStorage ném lỗi vẫn trả `"vi"`; `readLocale` với `"fr"` trả `"vi"`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết 3 dict đủ key (bản dịch thật, không placeholder), `index.ts` (`dicts`, `useI18n` dùng `useState` + `useEffect` set `document.documentElement.lang`), `storage.ts`.
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): i18n vi en zh`.

---

### Task 6: Demo transport

**Files:**
- Create: `app/src/machine/transport.ts`, `app/src/machine/demoTransport.ts`
- Test: `app/src/machine/demoTransport.test.ts`

**Interfaces:**
- Produces:

```ts
export type TransportEvent =
  | { type: "phase"; phase: Phase }
  | { type: "caption"; caption: string }
  | { type: "emotion"; emotion: string };

export interface AssistantTransport {
  startListening(): void;
  finishListening(): void;
  sendText(text: string): void;
  abort(): void;
  dispose(): void;
  on(cb: (e: TransportEvent) => void): () => void;
}

export function createDemoTransport(opts: {
  locale: Locale;
  speed: "fast" | "normal" | "slow";
}): AssistantTransport;
```

- Thời lượng (nhân `speed`: fast 0.65, normal 1, slow 1.5): listening 2200ms, thinking 1200ms (sendText: 700ms), speaking `clamp(1800, 320 * caption.length, 9000)`.
- `startListening` huỷ mọi timer cũ rồi phát `phase listening`; `finishListening` phát `thinking`; `abort` phát `phase idle` và huỷ timer; mỗi lần phase mới phải clear timer cũ (không chồng).
- Khi `thinking` xong: chọn reply bằng `pickReply(locale, lastText)`, phát `caption`, `emotion` random, `phase speaking`, rồi hết thời lượng → `phase idle`.
- `sendText` bỏ qua text rỗng sau trim.

- [ ] **Step 1:** Test fail với `vi.useFakeTimers()`: startListening → nhận `listening`; advance 2200 → `thinking`; advance 1200 → `caption` + `speaking`; advance đủ → `idle`; gọi `startListening` giữa chuỗi → chỉ có một chuỗi chạy (sau advance không có `thinking` cũ); `sendText("")` không phát gì; `abort` → `idle` và `advanceTimersByTime(20000)` không phát thêm.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết `transport.ts` + `demoTransport.ts` (một `timers: ReturnType<typeof setTimeout>[]`, helper `clearAll`).
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): demo transport`.

---

### Task 7: `useMochi` hook

**Files:**
- Create: `app/src/hooks/useMochi.ts`, `app/src/hooks/useReducedMotion.ts`
- Test: `app/src/hooks/useMochi.test.tsx`

**Interfaces:**
- Produces: `useMochi(): { state: State; actions: { talk(): void; finishTalk(): void; submitText(text: string): void; abort(): void; retry(): void; toggleMode(): void; toggleSettings(): void; setSettings(open: boolean): void; openInput(open: boolean): void; setMini(mini: boolean): void; togglePin(): void; previewFace(face: Face | null): void; setParticles(on: boolean): void; setSpeed(s: State["speed"]): void; setConnection(c: State["connection"]): void } }`.
- Transport được tạo lại khi `locale`/`speed` đổi; mouth chạy bằng rAF chỉ khi `phase === "speaking"`, dùng công thức `level += (target - level) * (target > level ? 0.63 : 0.30)`, `target = 0.35 + 0.5 * |sin(t/90)|` (hoặc theo `Math.random()`), set `0` khi rời speaking.
- `visibilitychange` ẩn → dừng rAF, đặt `mouthLevel 0`; hiện lại → tiếp tục nếu vẫn speaking.
- `prefers-reduced-motion` → `reducingMotion: true` (dispatch), và `setReducingMotion` action.

- [ ] **Step 1:** Test fail (renderHook, fake timers): `talk()` → phase listening; advance 2200+1200 → speaking; `abort()` → idle + mouth 0; gọi `talk()` khi speaking → listening và mouth 0.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết hook (`useReducer`, `useEffect` tạo transport + subscribe dispatch, rAF trong `useEffect`). Viết `useReducedMotion` (matchMedia + listener, guard `window.matchMedia` undefined).
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): mochi state hook`.

---

### Task 8: MochiFace + particles

**Files:**
- Create: `app/src/components/MochiFace.tsx`, `app/src/components/MochiFace.module.css`, `app/src/components/FrameParticles.tsx`
- Test: `app/src/components/MochiFace.test.tsx`

**Interfaces:**
- Consumes: `resolveFace`, `Face`, `Phase`.
- Produces: `<MochiFace phase emotion sleepy previewFace mouthLevel reducedMotion />`; root `data-expression={expression}`, mắt có `data-testid="eye-0"`, `"eye-1"`, miệng `data-testid="mouth"`; `FrameParticles({ phase, mouthLevel, reducedMotion })` render `null` khi reducedMotion, ngược lại `data-testid="particles"` + 34 `<circle>`.
- Geometry: face box `width: 77%; aspect-ratio: 1 / 0.63`; eye width 24% (27% khi listening/surprised), `aspect-ratio: 1 / h` với h theo bảng; thinking dịch `left: 5.5%`, mắt trái `top: 26.5%`, phải squint 0.36; smile eyes là SVG path; mouth width 23% (dot 5.7%, open 16%, sleepy/thinking 11%), height theo mouthLevel khi talking; `curvedMouth` khi `!openMouth && (smile || sad)`. Màu `#cafff4`, gradient pill `#f1fffc→#c5fff4→#89f8df`, halo `box-shadow: 0 0 12px #54ffdc55, 0 0 28px #4dffdc33`.
- Blink: interval ngẫu nhiên 2700–5000ms, hạ `aspect-ratio` còn 0.13 trong 88ms; không blink khi `previewFace`, `reducedMotion`, talking, `phase === "offline"`.
- Sleepy: sau 75000ms `idle` → `sleepy` (component tự đếm, reset khi phase đổi).

- [ ] **Step 1:** Test fail: render phase `speaking`, emotion `loving` → `data-expression="happy"`; render `offline` → `sad`; render `previewFace="wink"` + phase `idle` → `wink`; `reducedMotion` → không có `particles`; phase `thinking` → 34 circle + `data-spark-color="#b88cff"`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết components + CSS (dùng biến `--mouth`, `--eye-h`; SVG `animateMotion` với path bo góc, `begin={-i*0.0028*dur}`).
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): mochi face and frame particles`.

---

### Task 9: Window, controls, mini, settings, input

**Files:**
- Create: `app/src/components/MochiWindow.tsx`, `MochiWindow.module.css`, `ControlBar.tsx`, `TextInputRow.tsx`, `MiniMode.tsx`, `SettingsSheet.tsx`, `FaceGallery.tsx`, `app/src/components/controls.module.css`
- Test: `app/src/components/MochiWindow.test.tsx`, `app/src/components/SettingsSheet.test.tsx`

**Interfaces:**
- Consumes: `useMochi` state/actions + `t`.
- Produces: `MochiWindow({ mochi })` render `.window` với `data-phase`, `data-mini`; titlebar `Đào · {version}`, nút `Mini`, `−`, `×`; nút nói text = `t(talkLabelKey(state))`; nút ■ chỉ khi `speaking|thinking`; nút ⚙ `aria-expanded`; caption `aria-live="polite"`, click mở input; `TextInputRow` submit trim, rỗng thì không gửi; `MiniMode` 254×266 với `[Ghim][Mở lớn]`, `[Bấm để nói][■ Dừng]`; `SettingsSheet` 4 tab, `role="dialog"`, `Esc` đóng; `FaceGallery` 12 nút + "Tự động", bấm → `previewFace`.
- `Ctrl+Space` gọi `talk()`; `/` mở input (khi không focus input); `Esc` đóng settings/input.
- `×` mở hộp thoại xác nhận trong khung (Đóng/Ở lại); "Đóng" → hiển thị trạng thái `closed` với nút mở lại (state cục bộ trong `MochiWindow`).

- [ ] **Step 1:** Test fail: bấm nút nói → `Đang nghe…`; advance timers → `Đang nói`; bấm ■ → `Sẵn sàng`; bấm ⚙ → dialog `Cài đặt`; đổi tab Mặt, bấm `Nháy mắt` → face `data-expression="wink"`; gõ `"   "` + Gửi → không đổi phase; đổi ngôn ngữ sang `en` → nút nói `Tap to talk`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết components + CSS (absolute bottom container `padding-bottom: 7.6%`, width 78%; face wrapper `bottom: inputOpen ? 46px : 0` transition 200ms; input row 40px).
- [ ] **Step 4:** Chạy → PASS. Commit `feat(app): window, controls, mini and settings`.

---

### Task 10: Shell, responsive, a11y, docs

**Files:**
- Modify: `app/src/App.tsx`, `app/src/styles/global.css`
- Create: `app/README.md`
- Test: `app/src/App.test.tsx`

**Interfaces:**
- Produces: shell header (link Tài liệu = `DOCS_URL = "https://ai-web-two-blue.vercel.app"`, GitHub link), footer note, stage gradient; mobile full-screen < 640px; `@media (prefers-reduced-motion: reduce)` tắt transition hạt/blink; `useI18n` ở App cấp cao nhất.

- [ ] **Step 1:** Test fail: App render `main`, có link Tài liệu đúng URL, footer note; bấm nút nói trong App → có `Đang nghe…`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết `App.tsx` nối `useI18n` + `useMochi` + `MochiWindow` + shell; CSS responsive; `README.md` (cách chạy, deploy, cấu trúc).
- [ ] **Step 4:** `pnpm test` + `pnpm build` → PASS; `pnpm preview` kiểm tra tay 1440×900, 1366×768, 390×844, reduced-motion.
- [ ] **Step 5:** Commit `feat(app): shell and responsive layout`.

---

### Task 11: Push + Vercel

**Files:**
- Modify: `app/vercel.json` (nếu cần), `web/AGENTS.md` (thêm mục app/deploy)

- [ ] **Step 1:** `node -e`/`tsc` build sạch; `pnpm test` xanh; `git status` chỉ có `app/`, `specs/`, `AGENTS.md`.
- [ ] **Step 2:** Commit + `git push origin main` (repo `ntthanh98/AI-web`).
- [ ] **Step 3:** Hướng dẫn người dùng: Vercel → Add New → Project → `AI-web` → Root Directory `app` → Framework Vite → Deploy; đặt tên project `dao-xiaozhi`.
- [ ] **Step 4:** Sau khi có URL: kiểm tra `/`, nút nói, mini, đổi ngôn ngữ, reload giữ ngôn ngữ, link Tài liệu; ghi kết quả.
