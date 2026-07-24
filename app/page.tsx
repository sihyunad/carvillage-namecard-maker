"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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

type Template = {
  id: string;
  name: string;
  description: string;
  color: string;
  defaultPhone: string;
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
  ctx.fillRect(0, 312, 1600, 465);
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
    draw: (ctx, data, color) => drawBase(ctx, data, color),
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
];

async function paintCard(
  canvas: HTMLCanvasElement,
  data: CardData,
  template: Template,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await document.fonts.ready;
  const image = new window.Image();
  image.src = `/templates/${template.id}.png`;
  await image.decode();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, 1600, 900);
  template.draw(ctx, data, template.color);
}

function CardCanvas({
  data,
  template,
}: {
  data: CardData;
  template: Template;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSaving, setIsSaving] = useState(false);

  const renderCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await paintCard(canvas, data, template);
  }, [data, template]);

  useEffect(() => {
    renderCard();
  }, [renderCard]);

  const download = async () => {
    if (isSaving) return;
    setIsSaving(true);
    await renderCard();
    const canvas = canvasRef.current;
    if (!canvas) {
      setIsSaving(false);
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        setIsSaving(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `${clean(data.name) || "명함"}_${template.name}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setIsSaving(false);
    }, "image/png");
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
      <button
        className="download-button"
        type="button"
        onClick={download}
        disabled={isSaving}
      >
        <span aria-hidden="true">↓</span>
        {isSaving ? "이미지 저장 준비 중…" : "PNG 이미지 저장"}
      </button>
    </>
  );
}

function TemplateThumbnail({
  data,
  template,
}: {
  data: CardData;
  template: Template;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void paintCard(
      canvas,
      { ...data, phone: template.defaultPhone },
      template,
    );
  }, [data, template]);

  return (
    <canvas
      ref={canvasRef}
      width={1600}
      height={900}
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
