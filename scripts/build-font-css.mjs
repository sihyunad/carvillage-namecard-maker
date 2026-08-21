// Noto Sans KR 자체 호스팅 자산을 만든다.
//
// 왜 필요한가: 캔버스는 Noto Sans KR로 글자를 그린다. 이 폰트를 Google Fonts에서
// 받아오면 그 요청이 막히거나 느릴 때 조용히 맑은 고딕으로 대체되고, 저장되는
// PNG 명함의 글꼴이 달라진다. 그래서 subset woff2를 public/fonts 로 내려받아
// 직접 서빙한다.
//
// 실행: node scripts/build-font-css.mjs
//   - public/fonts/*.woff2        (없는 것만 내려받음)
//   - app/fonts.css               (@font-face 정의)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONT_DIR = path.join(ROOT, "public", "fonts");
const OUT_CSS = path.join(ROOT, "app", "fonts.css");

const WEIGHTS = "400;500;600;700;800";
const SRC = `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@${WEIGHTS}&display=swap`;
// woff2 subset을 받으려면 최신 브라우저로 보여야 한다. 기본 UA로는 ttf를 준다.
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const css = await (await fetch(SRC, { headers: { "User-Agent": UA } })).text();

// URL별로 묶는다. 가변 폰트라 subset 파일 하나가 400~800을 전부 담고 있어
// 원본 CSS에는 같은 파일이 weight마다 한 번씩, 5중으로 들어 있다.
const blocks = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
if (!blocks.length) throw new Error("@font-face 를 못 찾았다. 응답 형식이 바뀌었는지 확인할 것");

const byUrl = new Map();
for (const block of blocks) {
  const url = block.match(/url\((https:\/\/[^)]+\.woff2)\)/)?.[1];
  const range = block.match(/unicode-range:\s*([^;]+);/)?.[1]?.trim();
  const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
  if (!url || !range || !weight) throw new Error("파싱 실패:\n" + block);
  const seen = byUrl.get(url);
  if (!seen) byUrl.set(url, { range, weights: new Set([weight]) });
  else if (seen.range !== range) throw new Error("같은 파일에 unicode-range 가 둘: " + url);
  else seen.weights.add(weight);
}

const entries = [...byUrl.entries()];
const shapes = new Set(entries.map(([, v]) => [...v.weights].sort().join(",")));
if (shapes.size !== 1) throw new Error("subset마다 weight 구성이 다르다: " + [...shapes].join(" / "));
const weights = [...entries[0][1].weights].map(Number).sort((a, b) => a - b);
const min = weights[0];
const max = weights[weights.length - 1];

fs.mkdirSync(FONT_DIR, { recursive: true });
let fetched = 0;
await Promise.all(
  entries.map(async ([url]) => {
    const file = path.join(FONT_DIR, url.split("/").pop());
    if (fs.existsSync(file) && fs.statSync(file).size > 0) return;
    const buf = Buffer.from(await (await fetch(url, { headers: { "User-Agent": UA } })).arrayBuffer());
    if (buf.subarray(0, 4).toString("hex") !== "774f4632") throw new Error("woff2 가 아니다: " + url);
    fs.writeFileSync(file, buf);
    fetched += 1;
  }),
);

const out = [
  "/* 자동 생성 파일 — 직접 고치지 말 것. scripts/build-font-css.mjs 로 다시 만든다.",
  "   Noto Sans KR, SIL Open Font License 1.1 (상업적 사용 가능).",
  `   가변 폰트라 subset 파일 하나가 weight ${min}~${max}을 모두 담는다.`,
  `   원본 @font-face ${blocks.length}개를 파일 기준 ${entries.length}개로 합쳤다. */`,
  "",
];
for (const [url, { range }] of entries) {
  out.push(
    "@font-face {",
    "  font-family: 'Noto Sans KR';",
    "  font-style: normal;",
    `  font-weight: ${min} ${max};`,
    "  font-display: swap;",
    `  src: url(/fonts/${url.split("/").pop()}) format('woff2');`,
    `  unicode-range: ${range};`,
    "}",
  );
}
fs.writeFileSync(OUT_CSS, out.join("\n") + "\n");

console.log(
  `@font-face ${blocks.length} -> ${entries.length}개 · weight ${weights.join("/")} · ` +
    `woff2 새로 받음 ${fetched}개 / 전체 ${entries.length}개 · ` +
    `${(fs.statSync(OUT_CSS).size / 1024).toFixed(1)}KB`,
);
