"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

type CardData = {
  name: string;
  position: string;
  team: string;
  mobile: string;
  phone: string;
  fax: string;
  email: string;
  registration: string;
  company: string;
  address: string;
};

// 010번부터는 제휴사에서 받은 완성 시안(1609x884)을 원본으로 삼는다.
// 시안에서 로고 영역만 잘라 흰 바탕에 얹고 나머지 글자는 전부 새로 그리므로,
// 시안에 박혀 있던 이전 담당자 정보가 결과물에 남을 수 없다.
const SRC_WIDTH = 1609;
const SRC_HEIGHT = 884;
const SRC_SCALE = 1600 / SRC_WIDTH;
const SRC_OFFSET_Y = (900 - SRC_HEIGHT * SRC_SCALE) / 2;

// 시안 좌표 -> 1600x900 캔버스 좌표. mx는 가로 길이 환산에도 그대로 쓴다.
const mx = (value: number) => value * SRC_SCALE;
const my = (value: number) => value * SRC_SCALE + SRC_OFFSET_Y;

// 시안에서 잘라낼 로고 영역(시안 좌표계 기준)이다.
type LogoSpec = {
  src: string;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

type Template = {
  id: string;
  name: string;
  description: string;
  color: string;
  defaultPhone: string;
  // 있으면 배경 PNG 대신 흰 바탕에 이 로고를 얹어 명함을 구성한다.
  logo?: LogoSpec;
  draw: (
    ctx: CanvasRenderingContext2D,
    data: CardData,
    color: string,
  ) => void;
};

const initialData: CardData = {
  name: "박해경",
  position: "팀장",
  team: "영업팀",
  mobile: "010-1234-1234",
  phone: "1600-8723",
  fax: "02-1234-1234",
  email: "hy.park@carvillage.kr",
  registration: "10-12345678",
  company: "(주) 시현신차장기렌터카",
  address: "경기도 부천시 원미구 상일로 126, 908호 (상동, 뉴법조타운)",
};

const fields: {
  key: keyof CardData;
  label: string;
  placeholder: string;
  wide?: boolean;
}[] = [
  { key: "name", label: "이름", placeholder: "박해경" },
  { key: "position", label: "직책", placeholder: "과장" },
  { key: "team", label: "부서 / 팀", placeholder: "계약관리팀" },
  { key: "mobile", label: "핸드폰", placeholder: "010-0000-0000" },
  { key: "phone", label: "유선전화", placeholder: "1600-0000" },
  { key: "fax", label: "팩스번호", placeholder: "02-0000-0000" },
  { key: "email", label: "이메일", placeholder: "name@example.com", wide: true },
  {
    key: "registration",
    label: "여신협회 등록번호",
    placeholder: "00-00000000",
    wide: true,
  },
  { key: "company", label: "사업자명", placeholder: "(주) 회사명", wide: true },
  { key: "address", label: "주소", placeholder: "사업장 주소", wide: true },
];

function font(size: number, weight = 400) {
  return `${weight} ${size}px "Noto Sans KR", "Malgun Gothic", sans-serif`;
}

function clean(value: string) {
  return value.trim();
}

function drawBase(
  ctx: CanvasRenderingContext2D,
  data: CardData,
  accent: string,
  options?: { accentBlock?: boolean; companySuffix?: string },
) {
  ctx.fillStyle = "#fff";
  // Keep the lower edge of the partner logo visible in the upper-right corner.
  // The original name only occupies the left side of this narrow transition band.
  // Cover from x=0 and start at 306, not 312: template 002 has a blue tab running
  // down to y=311 that reaches x=156, so it used to poke out past the accent block
  // below it and leave a lighter 4px stripe along the block's top edge.
  ctx.fillRect(0, 306, 772, 38);
  ctx.fillRect(0, 344, 1600, 433);
  if (options?.accentBlock !== false) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 312, 122, 158);
  }
  ctx.fillStyle = "#050505";
  ctx.textAlign = "left";
  ctx.font = font(68, 700);
  ctx.fillText(clean(data.name), 184, 392);
  ctx.font = font(42, 600);
  ctx.fillText(
    [clean(data.position), clean(data.team)].filter(Boolean).join(" / "),
    184,
    458,
  );
  ctx.font = font(32);
  ctx.fillText(
    `${clean(data.company)}${options?.companySuffix ?? ""}`,
    184,
    545,
  );
  ctx.fillText(clean(data.address), 184, 585);
  drawContact(ctx, "T", data.phone, 184, 670, accent);
  drawContact(ctx, "M", data.mobile, 184, 728, accent);
  drawContact(ctx, "F", data.fax, 680, 670, accent);
  drawContact(ctx, "E", data.email, 680, 728, accent);
}

function drawContact(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  x: number,
  y: number,
  color: string,
  size = 42,
) {
  ctx.textAlign = "left";
  ctx.font = font(size, 500);
  ctx.fillStyle = color;
  ctx.fillText(label, x, y);
  ctx.fillStyle = "#080808";
  ctx.fillText(clean(value), x + 50, y);
}

// 010번대 명함의 연락처는 라벨과 값의 크기가 서로 달라 별도 헬퍼를 쓴다.
function drawLogoContact(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  x: number,
  y: number,
  color: string,
) {
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  ctx.font = font(43);
  ctx.fillText(label, x, y);
  ctx.fillStyle = "#000000";
  ctx.font = font(41);
  ctx.fillText(clean(value), x + mx(50), y);
}

// 010번대 공통 레이아웃. 좌표와 글자 크기는 제휴사 시안을 픽셀 단위로 실측한 값이다.
// blockShift는 우측 직책/이름 묶음의 세로 위치 차이(시안 좌표 기준)를 보정한다.
// 로고가 높은 메리츠 시안은 이 묶음이 농협보다 121px 위에 있다.
function drawLogoCard(
  ctx: CanvasRenderingContext2D,
  data: CardData,
  accent: string,
  blockShift: number,
) {
  const right = mx(1495);

  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.font = font(33, 700);
  ctx.fillText(
    [clean(data.position), clean(data.team)].filter(Boolean).join(" / "),
    right,
    my(289.8 + blockShift),
  );

  // 이름은 시안처럼 자간을 벌린다. letterSpacing은 마지막 글자 뒤에도 간격을
  // 넣으므로 그만큼 빼야 오른쪽 끝이 맞는다. 미지원 브라우저에서는 자간만
  // 빠지고 나머지 배치는 그대로 유지된다.
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  const previousSpacing = spaced.letterSpacing;
  const tracking = mx(30);
  spaced.letterSpacing = `${tracking}px`;
  ctx.font = font(113, 700);
  ctx.fillStyle = "#000000";
  ctx.textAlign = "left";
  const name = clean(data.name);
  const nameWidth = ctx.measureText(name).width - (name ? tracking : 0);
  ctx.fillText(name, right - nameWidth, my(425.7 + blockShift));
  spaced.letterSpacing = previousSpacing ?? "0px";

  ctx.strokeStyle = "#6d6e70";
  ctx.lineWidth = mx(4);
  ctx.beginPath();
  ctx.moveTo(mx(107), my(495.5));
  ctx.lineTo(mx(1503), my(495.5));
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = font(27);
  ctx.fillText(
    [clean(data.company), clean(data.address)].filter(Boolean).join(" "),
    mx(109),
    my(634),
  );

  drawLogoContact(ctx, "T", data.phone, mx(109), my(707), accent);
  drawLogoContact(ctx, "M", data.mobile, mx(109), my(764), accent);
  drawLogoContact(ctx, "F", data.fax, mx(601), my(707), accent);
  drawLogoContact(ctx, "M", data.email, mx(601), my(764), accent);

  ctx.textAlign = "right";
  ctx.fillStyle = "#6d6e70";
  ctx.font = font(26);
  ctx.fillText("신차장기렌터카", mx(1503), my(767.8));
}

const templates: Template[] = [
  {
    id: "001",
    name: "카빌리지 오렌지",
    description: "기본형 · 오렌지",
    color: "#f36f00",
    defaultPhone: "1600-8723",
    draw: (ctx, data, color) => drawBase(ctx, data, color),
  },
  {
    id: "002",
    name: "카빌리지 블루",
    description: "기본형 · 블루",
    color: "#2d65e8",
    defaultPhone: "1600-8723",
    draw: (ctx, data, color) => {
      drawBase(ctx, data, color);
      // 002.png has a stray 3x3 blue speck baked in under the "카" of the logo
      // (around x=1136..1138, y=178..180). Everything around it is white, so
      // just paint it out.
      ctx.fillStyle = "#fff";
      ctx.fillRect(1133, 176, 8, 7);
    },
  },
  {
    id: "003",
    name: "CJ 온스타일",
    description: "제휴형 · 오렌지",
    color: "#f36f00",
    defaultPhone: "1600-8723",
    draw: (ctx, data, color) => drawBase(ctx, data, color),
  },
  {
    id: "004",
    name: "롯데렌터카 My car",
    description: "세일즈 파트너",
    color: "#111111",
    defaultPhone: "1600-4292",
    draw: (ctx, data) => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(55, 395, 1500, 455);
      ctx.fillStyle = "#050505";
      ctx.textAlign = "left";
      ctx.font = font(68, 700);
      ctx.fillText(clean(data.name), 92, 505);
      ctx.font = font(44, 600);
      ctx.fillText(
        [clean(data.position), clean(data.team)].filter(Boolean).join(" / "),
        350,
        505,
      );
      ctx.font = font(32);
      ctx.fillText(`${clean(data.company)} | Sales Partner`, 92, 585);
      ctx.fillText(clean(data.address), 92, 630);
      drawContact(ctx, "T", data.phone, 92, 740, "#111");
      drawContact(ctx, "F", data.fax, 480, 740, "#111");
      drawContact(ctx, "M", data.mobile, 925, 740, "#111");
      drawContact(ctx, "E", data.email, 92, 805, "#111");
    },
  },
  {
    id: "005",
    name: "KB캐피탈",
    description: "다이렉트 렌터카",
    color: "#ffb800",
    defaultPhone: "1600-6196",
    draw: (ctx, data) => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(210, 365, 1320, 435);
      ctx.textAlign = "right";
      ctx.fillStyle = "#050505";
      ctx.font = font(64, 700);
      ctx.fillText(clean(data.name), 1485, 475);
      ctx.font = font(52, 600);
      ctx.fillText(clean(data.mobile), 1485, 540);
      ctx.font = font(38);
      ctx.fillText(
        `여신금융협회 등록번호 Code ${clean(data.registration)}`,
        1485,
        600,
      );
      ctx.fillText(clean(data.address), 1485, 650);
      ctx.font = font(36);
      ctx.fillText(
        `TEL. ${clean(data.phone)}  FAX. ${clean(data.fax)}  E-mail. ${clean(data.email)}`,
        1485,
        710,
      );
      ctx.font = font(26);
      ctx.fillStyle = "#777";
      ctx.fillText(clean(data.company), 1485, 760);
    },
  },
  {
    id: "006",
    name: "카메이트",
    description: "KT알파 쇼핑",
    color: "#2fc7ad",
    defaultPhone: "1600-6072",
    draw: (ctx, data, color) => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(65, 305, 1440, 430);
      ctx.textAlign = "left";
      ctx.fillStyle = "#050505";
      ctx.font = font(68, 700);
      ctx.fillText(clean(data.name), 108, 402);
      ctx.font = font(44, 600);
      ctx.fillText(
        [clean(data.position), clean(data.team)].filter(Boolean).join(" / "),
        342,
        402,
      );
      ctx.fillStyle = "#a3a3a3";
      ctx.font = font(31);
      ctx.fillText(`${clean(data.company)} | ${clean(data.address)}`, 108, 465);
      drawContact(ctx, "T", data.phone, 125, 602, color);
      drawContact(ctx, "M", data.mobile, 125, 678, color);
      drawContact(ctx, "F", data.fax, 800, 602, color);
      drawContact(ctx, "E", data.email, 800, 678, color);
    },
  },
  {
    id: "007",
    name: "차맵",
    description: "장기렌트 가격비교",
    color: "#cf171d",
    defaultPhone: "1670-8856",
    draw: (ctx, data, color) => drawBase(ctx, data, color),
  },
  {
    id: "008",
    name: "신세계 라이브쇼핑",
    description: "차맵 제휴형",
    color: "#cf171d",
    defaultPhone: "1670-8856",
    draw: (ctx, data, color) => drawBase(ctx, data, color),
  },
  {
    id: "009",
    name: "하나캐피탈",
    description: "하나금융 제휴형",
    color: "#009b82",
    defaultPhone: "",
    draw: (ctx, data) => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(1040, 45, 515, 260);
      ctx.fillRect(42, 610, 1480, 245);
      ctx.textAlign = "right";
      ctx.fillStyle = "#050505";
      ctx.font = font(74, 700);
      ctx.fillText(clean(data.name), 1515, 165);
      ctx.font = font(46, 500);
      ctx.fillText(
        [clean(data.position), clean(data.team)].filter(Boolean).join(" / "),
        1515,
        260,
      );
      ctx.textAlign = "left";
      ctx.font = font(40);
      ctx.fillText(`${clean(data.company)} | ${clean(data.address)}`, 72, 685);
      ctx.font = font(36);
      ctx.fillText(
        `T  ${clean(data.phone)}   M  ${clean(data.mobile)}   F  ${clean(data.fax)}`,
        72,
        765,
      );
      ctx.fillText(`E  ${clean(data.email)}`, 72, 825);
    },
  },
  {
    id: "010",
    name: "NH농협캐피탈",
    description: "제휴형 · 블루",
    color: "#125cab",
    defaultPhone: "1600-8723",
    logo: { src: "/templates/010-nh.png", sx: 107, sy: 97, sw: 951, sh: 121 },
    draw: (ctx, data, color) => drawLogoCard(ctx, data, color, 0),
  },
  {
    id: "011",
    name: "메리츠캐피탈",
    description: "제휴형 · 레드",
    color: "#ee3a23",
    defaultPhone: "1600-8723",
    logo: {
      src: "/templates/011-meritz.png",
      sx: 108,
      sy: 85,
      sw: 529,
      sh: 271,
    },
    draw: (ctx, data, color) => drawLogoCard(ctx, data, color, -121),
  },
];

// 배경/로고 원본은 템플릿마다 한 장뿐이라 한 번만 디코드해 재사용한다.
// 이게 없으면 한 글자 입력할 때마다 열한 장을 새로 디코드한다.
const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string) {
  let pending = imageCache.get(src);
  if (!pending) {
    // decode()가 아니라 load 이벤트를 기다린다. decode()가 반환하는 약속은
    // 문서가 백그라운드에 있는 동안 해소되지 않아, 숨은 탭에서 열어두면 명함이
    // 영영 빈 채로 남는다. drawImage는 로드만 끝났으면 알아서 그린다.
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`이미지를 불러오지 못했다: ${src}`));
      image.src = src;
    });
    // 실패한 약속을 캐시에 남기면 한 번의 통신 오류가 영구 고장이 된다.
    // 요청이 중단되면 decode()가 거부되므로 캐시에서 지워 다음에 다시 받게 한다.
    pending.catch(() => {
      if (imageCache.get(src) === pending) imageCache.delete(src);
    });
    imageCache.set(src, pending);
  }
  return pending;
}

// 첫 요청이 끊기는 일은 드물지만 있다(개발 서버 리로드, 일시적 통신 오류).
// 그때 명함이 빈 채로 남지 않도록 한 번 더 받아본다.
async function loadImageTwice(src: string) {
  try {
    return await loadImage(src);
  } catch {
    return loadImage(src);
  }
}

// document.fonts.ready 는 "이미 요청된" 폰트만 기다린다. 그런데 캔버스는 DOM과
// 달리 글자를 그려도 폰트 로딩을 유발하지 않는다. Noto Sans KR은 유니코드 구간별
// subset으로 쪼개져 있어서, 화면 어디에도 없는 한글이 이름에 들어오면 그 subset은
// 로드된 적이 없고 그 글자만 대체 글꼴로 그려진다. 그릴 문자열을 넘겨 필요한
// subset을 먼저 받아둔다.
async function ensureFonts(data: CardData) {
  const text = Object.values(data).join("") + "신차장기렌터카TMFE";
  await Promise.all(
    [400, 500, 600, 700].map((weight) =>
      document.fonts
        .load(`${weight} 100px "Noto Sans KR"`, text)
        // 폰트를 못 받아도 대체 글꼴로 그리는 편이 아무것도 안 그리는 것보다 낫다.
        .catch(() => undefined),
    ),
  );
}

// scale은 캔버스가 1600x900의 몇 배인지다. 썸네일은 작게 그려 입력 반응을 살린다.
async function paintCard(
  canvas: HTMLCanvasElement,
  data: CardData,
  template: Template,
  scale = 1,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await ensureFonts(data);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 1600, 900);

  if (template.logo) {
    // 흰 바탕에 시안의 로고 영역만 잘라 얹는다.
    const { src, sx, sy, sw, sh } = template.logo;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1600, 900);
    const logo = await loadImageTwice(src);
    ctx.drawImage(logo, sx, sy, sw, sh, mx(sx), my(sy), mx(sw), mx(sh));
  } else {
    const image = await loadImageTwice(`/templates/${template.id}.png`);
    ctx.drawImage(image, 0, 0, 1600, 900);
  }

  template.draw(ctx, data, template.color);
}

// 값이 잠잠해질 때까지 기다렸다가 반영한다.
function useDebounced<T>(value: T, delay: number) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

function CardCanvas({
  data,
  template,
}: {
  data: CardData;
  template: Template;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await paintCard(canvas, data, template);
  }, [data, template]);

  useEffect(() => {
    renderCard();
  }, [renderCard]);

  const prepareDownload = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      event.preventDefault();
      return;
    }
    event.currentTarget.href = canvas.toDataURL("image/png");
    event.currentTarget.download = `${clean(data.name) || "명함"}_${template.name}.png`;
  };

  return (
    <>
      <div className="canvas-shell">
        <canvas
          ref={canvasRef}
          width={1600}
          height={900}
          aria-label={`${template.name} 명함 미리보기`}
        />
      </div>
      <a
        className="download-button"
        href="#"
        download={`${clean(data.name) || "명함"}_${template.name}.png`}
        onClick={prepareDownload}
      >
        <span aria-hidden="true">↓</span>
        PNG 이미지 저장
      </a>
    </>
  );
}

// 썸네일은 화면에서 300px 남짓으로 보이므로 절반 해상도면 충분하다.
// 전체 해상도로 그리면 한 글자 입력할 때마다 1600x900 캔버스 열한 장을
// 다시 칠하게 된다.
const THUMB_SCALE = 0.5;

function TemplateThumbnail({
  data,
  template,
}: {
  data: CardData;
  template: Template;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // 입력 중에는 목록 전체를 매 타건마다 다시 그릴 이유가 없다.
  const deferred = useDebounced(data, 200);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void paintCard(
      canvas,
      { ...deferred, phone: template.defaultPhone },
      template,
      THUMB_SCALE,
    );
  }, [deferred, template]);

  return (
    <canvas
      ref={canvasRef}
      width={1600 * THUMB_SCALE}
      height={900 * THUMB_SCALE}
      aria-label={`${template.name} 디자인 미리보기`}
    />
  );
}

export default function Home() {
  const [data, setData] = useState<CardData>(initialData);
  const [templateId, setTemplateId] = useState("001");
  const selected = templates.find((item) => item.id === templateId) ?? templates[0];

  useEffect(() => {
    const stored = window.localStorage.getItem("namecard-data-v3");
    if (stored) {
      try {
        const restored = { ...initialData, ...JSON.parse(stored) };
        queueMicrotask(() => setData(restored));
      } catch {
        window.localStorage.removeItem("namecard-data-v3");
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("namecard-data-v3", JSON.stringify(data));
  }, [data]);

  const update = (key: keyof CardData, value: string) => {
    setData((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    const firstTemplate = templates[0];
    setData({ ...initialData, phone: firstTemplate.defaultPhone });
    setTemplateId(firstTemplate.id);
  };

  const selectTemplate = (template: Template) => {
    setTemplateId(template.id);
    setData((current) => ({ ...current, phone: template.defaultPhone }));
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="명함 제작소 홈">
          <span className="brand-mark">N</span>
          <span>
            <strong>명함 제작소</strong>
            <small>CARVILLAGE BUSINESS CARD MAKER</small>
          </span>
        </a>
        <div className="topbar-note">
          <span className="status-dot" />
          입력 내용은 이 기기에만 저장됩니다
        </div>
      </header>

      <section className="hero" id="top">
        <div>
          <span className="eyebrow">상담원 전용 명함 제작 도구</span>
          <h1>
            내 정보만 입력하면,
            <br />
            <em>명함 이미지가 바로 완성됩니다.</em>
          </h1>
          <p>
            원하는 제휴사 디자인을 고르고 정보를 입력하세요.
            <br />
            실시간 미리보기 그대로 고화질 PNG 파일로 저장할 수 있습니다.
          </p>
        </div>
        <div className="hero-step" aria-label="이용 순서">
          <span>01 정보 입력</span>
          <i />
          <span>02 디자인 선택</span>
          <i />
          <span>03 이미지 저장</span>
        </div>
      </section>

      <section className="workspace">
        <div className="editor-panel">
          <div className="section-heading">
            <div>
              <span className="step-number">01</span>
              <h2>명함 정보 입력</h2>
            </div>
            <button className="text-button" type="button" onClick={reset}>
              입력값 초기화
            </button>
          </div>
          <p className="section-description">
            입력한 내용은 오른쪽 미리보기에 실시간으로 반영됩니다.
          </p>
          <div className="form-grid">
            {fields.map((field) => (
              <label className={field.wide ? "wide" : ""} key={field.key}>
                <span>{field.label}</span>
                <input
                  value={data[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) => update(field.key, event.target.value)}
                />
              </label>
            ))}
          </div>
          <div className="autosave visible">
            ✓ 이 기기에 자동 저장됨
          </div>
        </div>

        <div className="preview-panel">
          <div className="section-heading">
            <div>
              <span className="step-number">03</span>
              <h2>미리보기 및 저장</h2>
            </div>
            <span className="resolution">1600 × 900 px</span>
          </div>
          <p className="section-description">
            선택한 디자인의 최종 이미지입니다.
          </p>
          <CardCanvas data={data} template={selected} />
          <p className="download-help">
            저장 버튼을 누르면 인쇄·메신저 공유에 적합한 PNG 파일로 내려받습니다.
          </p>
        </div>
      </section>

      <section className="template-section">
        <div className="section-heading template-title">
          <div>
            <span className="step-number">02</span>
            <h2>디자인 선택</h2>
          </div>
          <span className="template-count">총 {templates.length}개 디자인</span>
        </div>
        <p className="section-description">
          제휴사와 용도에 맞는 디자인을 선택하세요.
        </p>
        <div className="template-grid">
          {templates.map((template) => (
            <button
              type="button"
              key={template.id}
              className={`template-card ${
                template.id === templateId ? "selected" : ""
              }`}
              onClick={() => selectTemplate(template)}
              aria-pressed={template.id === templateId}
            >
              <span className="thumb">
                <TemplateThumbnail data={data} template={template} />
                {template.id === templateId && (
                  <b className="selected-badge">✓ 선택됨</b>
                )}
              </span>
              <span className="template-meta">
                <strong>{template.name}</strong>
                <small>{template.description}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer>
        <div>
          <strong>명함 제작소</strong>
          <span>상담원의 빠른 업무를 위한 사내용 도구</span>
        </div>
        <p>
          Noto Sans KR은 SIL Open Font License로 상업적 사용이 가능합니다.
          <br />
          입력 정보와 생성 이미지는 서버로 전송되지 않습니다.
        </p>
      </footer>
    </main>
  );
}
