/* ============================================================
   원장 메이커 — 성장 청사진(Blueprint) 렌더 엔진 v1
   - 딥 네이비(#0F1E36) 도면 배경 + 정밀 그리드 + 화이트/시안/골드 라인
   - Lv.1 1인 공부방(책상 하나) → Lv.5 교육 브랜드 본사(탑·월 5천)까지
     레벨마다 건물 너비·층수·창문·간판·학생 수가 확실히 커지는 도면
   - 앱 메인 스테이지 / 성적표 카드 / 5단계 로드맵 썸네일 / 광고 소재 공용
   - 가상 좌표계 180 × 110 (u = W / 180)
   ============================================================ */
(function (global) {
'use strict';

const C = {
  bgTop: "#081428", bgMid: "#0F2347", bgBot: "#173C6C",
  grid: "rgba(124,190,255,0.075)", gridMajor: "rgba(124,190,255,0.19)",
  ink: "#EAF4FF", inkDim: "rgba(234,244,255,0.46)",
  cyan: "#5AD1FF", cyanBright: "#8FE4FF",
  gold: "#FFD24D", goldDeep: "#D9A227",
  body: "#1C437E", bodyDark: "#14315F", band: "#2A5BA3",
  warm: "#FFD86B", glass: "rgba(122,224,255,0.28)", glassDark: "rgba(8,20,42,0.72)",
  skin: "#F8D9B6", hair: "#0E1A30", mint: "#7FE7C4", coral: "#FF9B7C"
};

const GY = 90.5;   // 메인 도면 지면선 (y)

/* 레벨 메타 — 앱의 LEVELS 와 같은 이름/재원 수. top = 지면에서 건물 꼭대기까지 높이(도면 단위) */
const LEVEL_INFO = [
  { lv: 1, name: "1인 공부방", short: "1인 공부방", students: 5,  top: 30 },
  { lv: 2, name: "동네 소수정예", short: "동네 소수정예", students: 30, top: 42 },
  { lv: 3, name: "대기자 생기는 학원", short: "대기자 학원", students: 60, top: 56 },
  { lv: 4, name: "2관 확장 원장", short: "2관 확장", students: 100, top: 70 },
  { lv: 5, name: "월 5천 전설의 원장", short: "월 5천 전설", students: 150, top: 86 }
];

/* 메인 스테이지 프레임 (중심 x, 지면 y, 배율) */
const MAIN_FRAME = {
  1: { cx: 90, cy: GY, s: 1 }, 2: { cx: 90, cy: GY, s: 1 }, 3: { cx: 88, cy: GY, s: 1 },
  4: { cx: 90, cy: GY, s: 1 }, 5: { cx: 88, cy: GY, s: 1 }
};
/* 로드맵 썸네일 프레임 — 건물이 썸네일을 꽉 채우도록 */
const MINI_FRAME = {
  1: { cx: 90, cy: 103, s: 1.68 }, 2: { cx: 90, cy: 103, s: 1.30 }, 3: { cx: 90, cy: 103, s: 1.04 },
  4: { cx: 90, cy: 103, s: 0.99 }, 5: { cx: 90, cy: 103, s: 0.96 }
};
/* 솔로(건물만) 도면의 가로 폭 — 성장 청사진 오버뷰의 열 너비 계산용 */
const SOLO_W = { 1: 48.8, 2: 78.8, 3: 89, 4: 141, 5: 131 };

const FONT = "Galmuri11, 'Gowun Dodum', 'Noto Sans KR', sans-serif";

/* ---------- 기본 유틸 ---------- */
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function txt(ctx, s, x, y, size, color, align, base) {
  ctx.font = size + "px " + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = base || "alphabetic";
  ctx.fillText(s, x, y);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}
function fitTxt(ctx, s, x, y, maxW, size, color, align, base) {
  let px = size;
  ctx.font = px + "px " + FONT;
  while (ctx.measureText(s).width > maxW && px > 1.2) { px -= 0.1; ctx.font = px + "px " + FONT; }
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = base || "alphabetic";
  ctx.fillText(s, x, y);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  return px;
}

/* ---------- 도면 배경 (그리드 + 지면 + 해칭 + 프레임) ---------- */
function drawBlueprintBg(ctx, o) {
  o = o || {};
  const gy = o.gy == null ? GY : o.gy;
  const mini = !!o.mini;

  // 하늘(딥 네이비 → 코발트)
  const g = ctx.createLinearGradient(0, 0, 0, 110);
  g.addColorStop(0, C.bgTop); g.addColorStop(0.55, C.bgMid); g.addColorStop(1, C.bgBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 180, 110);

  // 무대 뒤 은은한 코발트 글로우
  const rg = ctx.createRadialGradient(90, gy - 26, 4, 90, gy - 26, 88);
  rg.addColorStop(0, "rgba(80,150,255,0.24)");
  rg.addColorStop(0.55, "rgba(80,150,255,0.07)");
  rg.addColorStop(1, "rgba(80,150,255,0)");
  ctx.fillStyle = rg; ctx.fillRect(0, 0, 180, 110);

  // 잔 그리드 (4.5 단위)
  ctx.lineWidth = 0.22; ctx.strokeStyle = C.grid; ctx.beginPath();
  for (let x = 0; x <= 180.01; x += 4.5) { ctx.moveTo(x, 0); ctx.lineTo(x, 110); }
  for (let y = 0; y <= 110.01; y += 4.5) { ctx.moveTo(0, y); ctx.lineTo(180, y); }
  ctx.stroke();
  // 굵은 그리드 (22.5 단위)
  ctx.lineWidth = 0.42; ctx.strokeStyle = C.gridMajor; ctx.beginPath();
  for (let x = 0; x <= 180.01; x += 22.5) { ctx.moveTo(x, 0); ctx.lineTo(x, 110); }
  for (let y = 0; y <= 110.01; y += 22.5) { ctx.moveTo(0, y); ctx.lineTo(180, y); }
  ctx.stroke();
  // 기준점 십자 마크
  ctx.strokeStyle = "rgba(143,228,255,0.34)"; ctx.lineWidth = 0.35; ctx.beginPath();
  for (let x = 45; x < 180; x += 45) for (let y = 45; y < 110; y += 45) {
    ctx.moveTo(x - 1.5, y); ctx.lineTo(x + 1.5, y);
    ctx.moveTo(x, y - 1.5); ctx.lineTo(x, y + 1.5);
  }
  ctx.stroke();

  // 땅 단면 (지면선 아래) + 대각 해칭
  ctx.fillStyle = "rgba(4,11,24,0.62)"; ctx.fillRect(0, gy, 180, 110 - gy);
  ctx.save(); ctx.beginPath(); ctx.rect(0, gy, 180, 110 - gy); ctx.clip();
  ctx.strokeStyle = "rgba(90,209,255,0.14)"; ctx.lineWidth = 0.3; ctx.beginPath();
  for (let i = -34; i < 200; i += 3.4) { ctx.moveTo(i, gy); ctx.lineTo(i + 16, gy + 16); }
  ctx.stroke(); ctx.restore();
  // 지면선 (화이트 + 시안 이중선)
  ctx.strokeStyle = "rgba(234,244,255,0.92)"; ctx.lineWidth = 0.72;
  ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(180, gy); ctx.stroke();
  ctx.strokeStyle = "rgba(90,209,255,0.6)"; ctx.lineWidth = 0.32;
  ctx.beginPath(); ctx.moveTo(0, gy + 0.9); ctx.lineTo(180, gy + 0.9); ctx.stroke();

  // 도면 외곽 프레임 + 모서리 틱
  if (!mini) {
    ctx.strokeStyle = "rgba(234,244,255,0.26)"; ctx.lineWidth = 0.4;
    ctx.strokeRect(2.4, 2.4, 175.2, 105.2);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 0.6;
    [[2.4, 2.4, 1, 1], [177.6, 2.4, -1, 1], [2.4, 107.6, 1, -1], [177.6, 107.6, -1, -1]].forEach(c => {
      ctx.beginPath();
      ctx.moveTo(c[0] + c[2] * 5, c[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + c[3] * 5);
      ctx.stroke();
    });
  }
}

/* ---------- 건축 요소 (로컬 좌표: 건물 중심 x=0, 지면 y=0, 위는 음수) ---------- */
function block(ctx, x, y, w, h, fill, lw) {
  ctx.fillStyle = fill || C.body;
  ctx.fillRect(x, y, w, h);
  // 좌상단 하이라이트 면
  ctx.fillStyle = "rgba(120,190,255,0.10)";
  ctx.fillRect(x, y, w, Math.min(h, 2.2));
  ctx.strokeStyle = C.ink; ctx.lineWidth = lw == null ? 0.85 : lw;
  ctx.strokeRect(x, y, w, h);
}
function slab(ctx, x, y, w, h) {
  h = h || 1.6;
  ctx.fillStyle = "#2E63B0"; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6; ctx.strokeRect(x, y, w, h);
}
function floorLine(ctx, x, w, y) {
  ctx.strokeStyle = "rgba(234,244,255,0.78)"; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  ctx.strokeStyle = "rgba(90,209,255,0.45)"; ctx.lineWidth = 0.28;
  ctx.beginPath(); ctx.moveTo(x + 0.8, y + 0.85); ctx.lineTo(x + w - 0.8, y + 0.85); ctx.stroke();
}

/* 창문: mode 1 = 불 켜진 노란 창, 2 = 시안 유리창, 0 = 어두운 창 */
function bpWin(ctx, x, y, w, h, mode) {
  if (mode === 1) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#FFE58F"); g.addColorStop(1, "#FFC94A");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  } else if (mode === 2) {
    ctx.fillStyle = "rgba(122,224,255,0.30)"; ctx.fillRect(x, y, w, h);
  } else {
    ctx.fillStyle = C.glassDark; ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5; ctx.strokeRect(x, y, w, h);
  // 창살
  ctx.strokeStyle = mode === 1 ? "rgba(11,24,48,0.55)" : "rgba(234,244,255,0.55)";
  ctx.lineWidth = 0.32; ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // 반사 하이라이트
  if (mode === 1) { ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x + 0.7, y + 0.7, Math.min(2.4, w * 0.3), 0.65); }
  else if (mode === 2) { ctx.fillStyle = "rgba(210,245,255,0.55)"; ctx.fillRect(x + 0.7, y + 0.7, Math.min(2.4, w * 0.3), 0.65); }
  // 창틀 아래 실
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(x - 0.8, y + h + 0.6); ctx.lineTo(x + w + 0.8, y + h + 0.6); ctx.stroke();
}

function bpDoor(ctx, x, y, w, h) {
  ctx.fillStyle = "#0A1F3C"; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6; ctx.strokeRect(x, y, w, h);
  const gh = Math.min(h * 0.4, 7.4);
  ctx.fillStyle = "rgba(122,224,255,0.30)"; ctx.fillRect(x + 1.1, y + 1.1, w - 2.2, gh);
  ctx.strokeStyle = "rgba(234,244,255,0.6)"; ctx.lineWidth = 0.32;
  ctx.strokeRect(x + 1.1, y + 1.1, w - 2.2, gh);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 1.1); ctx.lineTo(x + w / 2, y + 1.1 + gh); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(x + w - 1.7, y + h * 0.6, 0.62, 0, Math.PI * 2); ctx.fill();
  // 문 앞 계단
  ctx.fillStyle = "rgba(234,244,255,0.22)"; ctx.fillRect(x - 1.2, y + h - 0.9, w + 2.4, 0.9);
}

function bpAwning(ctx, x, w, y, h) {
  h = h || 4.2;
  const n = Math.max(3, Math.round(w / 5.2));
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? "#1C4479" : C.gold;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.lineTo(x + i * sw + sw / 2, y + h + 1.15);
    ctx.lineTo(x + i * sw, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(234,244,255,0.8)"; ctx.lineWidth = 0.32; ctx.stroke();
  }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(x - 0.7, y); ctx.lineTo(x + w + 0.7, y); ctx.stroke();
}

function bpSign(ctx, str, cx, cy, maxW, size, style) {
  let px = size, tw = 0;
  if (str) {
    ctx.font = px + "px " + FONT;
    while (ctx.measureText(str).width > maxW && px > 1.4) { px -= 0.1; ctx.font = px + "px " + FONT; }
    tw = ctx.measureText(str).width;
  }
  const pw = str ? Math.min(maxW + 2.6, tw + 3.6) : maxW + 1.2;
  const ph = size + 2.3;
  const x = cx - pw / 2, y = cy - ph / 2;
  if (style === "outline") {
    ctx.fillStyle = "rgba(11,24,48,0.92)"; rrect(ctx, x, y, pw, ph, 1.0); ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 0.5; ctx.stroke();
    if (str) txt(ctx, str, cx, cy + px * 0.02, px, C.gold, "center", "middle");
  } else {
    ctx.fillStyle = C.gold; rrect(ctx, x, y, pw, ph, 1.05); ctx.fill();
    ctx.strokeStyle = "rgba(234,244,255,0.92)"; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.strokeStyle = "rgba(11,24,48,0.35)"; ctx.lineWidth = 0.25;
    rrect(ctx, x + 0.62, y + 0.62, pw - 1.24, ph - 1.24, 0.62); ctx.stroke();
    if (str) txt(ctx, str, cx, cy + px * 0.02, px, "#0B1830", "center", "middle");
  }
  return ph;
}

function flowbox(ctx, x, y, w) {
  ctx.fillStyle = "rgba(90,209,255,0.24)"; ctx.fillRect(x, y, w, 1.8);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.35; ctx.strokeRect(x, y, w, 1.8);
  const n = Math.max(3, Math.round(w / 4.8));
  for (let i = 0; i < n; i++) {
    const fx = x + (i + 0.5) * w / n;
    ctx.strokeStyle = C.mint; ctx.lineWidth = 0.3;
    ctx.beginPath(); ctx.moveTo(fx, y - 0.4); ctx.lineTo(fx, y + 1.2); ctx.stroke();
    ctx.fillStyle = i % 3 === 1 ? C.cyan : C.gold;
    ctx.beginPath(); ctx.arc(fx, y - 0.7, 0.72, 0, Math.PI * 2); ctx.fill();
  }
}

function bpTree(ctx, x, s) {
  s = s || 1;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.75 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, -9.5 * s); ctx.stroke();
  ctx.lineCap = "butt";
  ctx.lineWidth = 0.5;
  [[0, -17, 5.4], [-3.3, -13.4, 3.9], [3.2, -13.8, 3.7]].forEach(c => {
    ctx.fillStyle = "rgba(90,209,255,0.13)";
    ctx.strokeStyle = C.cyan;
    ctx.beginPath(); ctx.arc(x + c[0] * s, c[1] * s, c[2] * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  ctx.fillStyle = "rgba(127,231,196,0.5)";
  ctx.beginPath(); ctx.arc(x - 1.6 * s, -18.4 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();
}

function bpPlant(ctx, x) {
  ctx.fillStyle = "#2A5BA3"; ctx.fillRect(x - 2.6, -4.2, 5.2, 4.2);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(x - 2.6, -4.2, 5.2, 4.2);
  ctx.strokeStyle = C.mint; ctx.lineWidth = 0.55; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, -4.2); ctx.lineTo(x, -9.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, -5.6); ctx.quadraticCurveTo(x - 3.4, -7.2, x - 3.8, -9.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, -6.2); ctx.quadraticCurveTo(x + 3.2, -7.8, x + 3.6, -10.6); ctx.stroke();
  ctx.fillStyle = C.mint;
  ctx.beginPath(); ctx.arc(x - 0.2, -10.2, 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 4.0, -10.4, 0.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3.8, -11.2, 0.9, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = "butt";
}

function bpFlag(ctx, x, topY, h, color) {
  // topY: 깃대 꽂히는 기준 y (보통 지붕선), h: 깃대 길이
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x, topY - h); ctx.stroke();
  ctx.fillStyle = color || C.gold;
  ctx.beginPath();
  ctx.moveTo(x, topY - h);
  ctx.lineTo(x + 8.4, topY - h + 1.7);
  ctx.lineTo(x, topY - h + 4.6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.4; ctx.stroke();
}

function bpKey(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 1.15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, 0, 1.75, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1.4, 1.3); ctx.lineTo(3.7, 3.6); ctx.moveTo(2.7, 2.7); ctx.lineTo(3.5, 1.9); ctx.stroke();
  ctx.lineCap = "butt";
  ctx.restore();
}

function bpTrophy(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1);
  ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-3.2, 0); ctx.lineTo(3.2, 0); ctx.lineTo(2.4, 3.4); ctx.lineTo(1.1, 4.4); ctx.lineTo(1.1, 5.8);
  ctx.lineTo(2.5, 5.8); ctx.lineTo(2.5, 7.0); ctx.lineTo(-2.5, 7.0); ctx.lineTo(-2.5, 5.8); ctx.lineTo(-1.1, 5.8);
  ctx.lineTo(-1.1, 4.4); ctx.lineTo(-2.4, 3.4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-3.1, 1.5, 1.35, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(3.1, 1.5, 1.35, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(-1.8, 0.8, 0.9, 2.0);
  ctx.restore();
}

function bpSpark(ctx, x, y, r, color, alpha) {
  ctx.save();
  if (alpha != null) ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color || C.gold;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill(); ctx.restore();
}
function sparkles(ctx, list, t) {
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    const a = 0.28 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9));
    bpSpark(ctx, s[0], s[1], s[2], s[3] || C.gold, a);
  }
}

/* ---------- 사람 (로컬 좌표: 발이 y=0) ---------- */
function bpKid(ctx, x, opt) {
  const o = opt || {};
  const s = o.s || 0.92;
  const body = o.color || C.cyan;
  const hair = o.hair || C.hair;
  ctx.save(); ctx.translate(x, 0); ctx.scale(s, s);
  // 그림자
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath(); ctx.ellipse(0, 0.3, 3.4, 0.85, 0, 0, Math.PI * 2); ctx.fill();
  // 다리
  ctx.fillStyle = "#0B1830"; ctx.strokeStyle = "rgba(234,244,255,0.78)"; ctx.lineWidth = 0.3;
  rrect(ctx, -2.05, -4.8, 1.7, 4.3, 0.5); ctx.fill(); ctx.stroke();
  rrect(ctx, 0.35, -4.8, 1.7, 4.3, 0.5); ctx.fill(); ctx.stroke();
  // 신발
  rrect(ctx, -2.5, -1.0, 2.2, 1.0, 0.4); ctx.fill(); ctx.stroke();
  rrect(ctx, 0.3, -1.0, 2.2, 1.0, 0.4); ctx.fill(); ctx.stroke();
  // 옷
  ctx.fillStyle = body;
  rrect(ctx, -2.75, -10.5, 5.5, 6.1, 1.7); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.48; ctx.stroke();
  // 팔
  ctx.strokeStyle = body; ctx.lineWidth = 1.25; ctx.lineCap = "round";
  if (o.cheer) {
    ctx.beginPath(); ctx.moveTo(-2.3, -9.3); ctx.lineTo(-4.4, -12.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2.3, -9.3); ctx.lineTo(4.4, -12.9); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-2.4, -9.2); ctx.lineTo(-3.3, -5.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2.4, -9.2); ctx.lineTo(3.3, -5.7); ctx.stroke();
  }
  ctx.lineCap = "butt";
  // 손
  ctx.fillStyle = C.skin;
  if (o.cheer) {
    ctx.beginPath(); ctx.arc(-4.5, -13.1, 0.72, 0, Math.PI * 2); ctx.arc(4.5, -13.1, 0.72, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(-3.4, -5.35, 0.72, 0, Math.PI * 2); ctx.arc(3.4, -5.35, 0.72, 0, Math.PI * 2); ctx.fill();
  }
  // 머리
  ctx.fillStyle = C.skin;
  ctx.beginPath(); ctx.arc(0, -12.9, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.42; ctx.stroke();
  // 머리카락
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(0, -13.05, 2.26, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill();
  // 눈 · 입
  ctx.fillStyle = "#0B1830";
  ctx.beginPath(); ctx.arc(-0.78, -12.82, 0.4, 0, Math.PI * 2); ctx.arc(0.78, -12.82, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8E4A3C"; ctx.lineWidth = 0.3;
  ctx.beginPath(); ctx.arc(0, -12.15, 0.72, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  ctx.restore();
}

function bpDirector(ctx, x, lvl) {
  ctx.save(); ctx.translate(x, 0); ctx.scale(1.14, 1.14);
  // 그림자
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.ellipse(0, 0.3, 4.2, 1.0, 0, 0, Math.PI * 2); ctx.fill();
  // 망토 (Lv.4, Lv.5)
  if (lvl >= 4) {
    ctx.fillStyle = lvl === 5 ? "rgba(255,210,77,0.92)" : "#2C5EA8";
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(-2.6, -10.8); ctx.lineTo(-5.6, -2.0); ctx.lineTo(-2.4, -3.0); ctx.lineTo(0, -1.5);
    ctx.lineTo(2.4, -3.0); ctx.lineTo(5.6, -2.0); ctx.lineTo(2.6, -10.8); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  // 다리 · 신발
  ctx.fillStyle = "#0B1830"; ctx.strokeStyle = "rgba(234,244,255,0.8)"; ctx.lineWidth = 0.3;
  rrect(ctx, -2.1, -4.7, 1.7, 4.2, 0.5); ctx.fill(); ctx.stroke();
  rrect(ctx, 0.4, -4.7, 1.7, 4.2, 0.5); ctx.fill(); ctx.stroke();
  rrect(ctx, -2.6, -0.95, 2.3, 0.95, 0.4); ctx.fill(); ctx.stroke();
  rrect(ctx, 0.3, -0.95, 2.3, 0.95, 0.4); ctx.fill(); ctx.stroke();
  // 의상
  const outfit = [null, "#C8EBFF", "#FF9E7C", "#5AD1FF", "#2C5EA8", "#FFD24D"][lvl];
  ctx.fillStyle = outfit;
  rrect(ctx, -2.9, -10.4, 5.8, 6.2, 1.7); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5; ctx.stroke();
  if (lvl === 1) {               // 앞치마
    ctx.fillStyle = "rgba(70,160,235,0.95)";
    rrect(ctx, -1.9, -8.2, 3.8, 4.0, 0.9); ctx.fill();
  } else if (lvl === 2) {        // 브이넥
    ctx.strokeStyle = "rgba(234,244,255,0.9)"; ctx.lineWidth = 0.42;
    ctx.beginPath(); ctx.moveTo(-1.3, -10.4); ctx.lineTo(0, -7.6); ctx.lineTo(1.3, -10.4); ctx.stroke();
  } else if (lvl === 3) {        // 명찰
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(1.6, -8.4, 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(11,24,48,0.55)"; ctx.lineWidth = 0.3; ctx.stroke();
  } else if (lvl === 4) {        // 금장 트림
    ctx.fillStyle = C.gold; ctx.fillRect(-2.9, -10.4, 5.8, 1.05);
    ctx.beginPath(); ctx.arc(0, -7.5, 0.72, 0, Math.PI * 2); ctx.fill();
  } else {                       // Lv.5 사선 리본 + 금장
    ctx.fillStyle = "#FF7E5F";
    ctx.beginPath(); ctx.moveTo(-2.6, -10.2); ctx.lineTo(-0.6, -10.2); ctx.lineTo(0.9, -4.4); ctx.lineTo(-1.1, -4.4); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = "rgba(11,24,48,0.4)"; ctx.lineWidth = 0.25; ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0.7, -8.0, 0.9, 0, Math.PI * 2); ctx.fill();
  }
  // 팔
  ctx.strokeStyle = outfit; ctx.lineWidth = 1.35; ctx.lineCap = "round";
  if (lvl >= 5) {
    ctx.beginPath(); ctx.moveTo(-2.8, -9.4); ctx.lineTo(-5.0, -12.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2.8, -9.4); ctx.lineTo(5.1, -11.5); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-2.8, -9.2); ctx.lineTo(-3.7, -5.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2.8, -9.2); ctx.lineTo(3.7, -5.5); ctx.stroke();
  }
  ctx.lineCap = "butt";
  // 손
  ctx.fillStyle = C.skin;
  if (lvl >= 5) {
    ctx.beginPath(); ctx.arc(-5.1, -12.9, 0.76, 0, Math.PI * 2); ctx.arc(5.2, -11.7, 0.76, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(-3.8, -5.2, 0.76, 0, Math.PI * 2); ctx.arc(3.8, -5.2, 0.76, 0, Math.PI * 2); ctx.fill();
  }
  // 머리
  ctx.fillStyle = C.skin;
  ctx.beginPath(); ctx.arc(0, -12.9, 2.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.stroke();
  // 머리카락
  ctx.fillStyle = C.hair;
  ctx.beginPath(); ctx.arc(0, -13.1, 2.62, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-2.2, -12.5, 0.68, 1.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2.2, -12.5, 0.68, 1.45, 0, 0, Math.PI * 2); ctx.fill();
  // 눈
  ctx.fillStyle = "#0B1830";
  ctx.beginPath(); ctx.arc(-0.85, -12.75, 0.42, 0, Math.PI * 2); ctx.arc(0.85, -12.75, 0.42, 0, Math.PI * 2); ctx.fill();
  // 안경 (Lv.2+)
  if (lvl >= 2) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.32;
    ctx.beginPath(); ctx.arc(-0.95, -12.75, 0.98, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.95, -12.75, 0.98, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.05, -12.75); ctx.lineTo(0.05, -12.75); ctx.stroke();
  }
  // 입
  ctx.strokeStyle = "#8E4A3C"; ctx.lineWidth = 0.32;
  ctx.beginPath(); ctx.arc(0, -11.85, 0.72, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  // 레벨별 소품
  if (lvl === 1) {           // 책 한 권
    ctx.fillStyle = C.cyan; rrect(ctx, 3.8, -7.8, 2.7, 3.3, 0.4); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.35; ctx.stroke();
  } else if (lvl === 2) {    // 포인터
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55;
    ctx.beginPath(); ctx.moveTo(4.2, -5.2); ctx.lineTo(7.8, -12.0); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(7.9, -12.2, 0.95, 0, Math.PI * 2); ctx.fill();
  } else if (lvl === 3) {    // 클립보드
    ctx.fillStyle = "#EAF4FF"; rrect(ctx, 3.9, -8.6, 3.4, 4.5, 0.5); ctx.fill();
    ctx.strokeStyle = "rgba(11,24,48,0.7)"; ctx.lineWidth = 0.3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4.6, -7.1); ctx.lineTo(6.6, -7.1); ctx.moveTo(4.6, -5.6); ctx.lineTo(6.6, -5.6); ctx.stroke();
  } else if (lvl === 4) {    // 열쇠 두 개
    bpKey(ctx, -5.8, -8.8, 0.95); bpKey(ctx, 5.0, -8.8, 0.95);
  } else {                   // Lv.5 왕관 + 트로피
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(-2.7, -15.0); ctx.lineTo(-2.7, -17.5); ctx.lineTo(-1.3, -16.3); ctx.lineTo(0, -18.0);
    ctx.lineTo(1.3, -16.3); ctx.lineTo(2.7, -17.5); ctx.lineTo(2.7, -15.0); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 0.35; ctx.stroke();
    bpTrophy(ctx, 4.6, -11.6, 0.62);
    bpSpark(ctx, 0, -18.6, 0.9, "#FFF3C4", 0.95);
  }
  ctx.restore();
}

/* ---------- Lv.1 — 1인 공부방: 책상 하나, 작은 1층 공부방 ---------- */
function lv1(ctx, academy, t, o) {
  const solo = o.solo;
  const W = 46, H = 30, x0 = -W / 2, top = -H;
  if (!solo) {
    // 책상 (밖, 왼쪽): 상판 + 다리 + 책 더미 + 스탠드
    ctx.fillStyle = "#2E63B0"; ctx.fillRect(-56, -14.2, 24, 2.6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55; ctx.strokeRect(-56, -14.2, 24, 2.6);
    ctx.fillStyle = "rgba(234,244,255,0.16)"; ctx.fillRect(-54.2, -11.6, 1.8, 11.6); ctx.fillRect(-38.6, -11.6, 1.8, 11.6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45;
    ctx.strokeRect(-54.2, -11.6, 1.8, 11.6); ctx.strokeRect(-38.6, -11.6, 1.8, 11.6);
    // 책 더미
    ctx.fillStyle = C.cyan; ctx.fillRect(-53.4, -16.4, 7.6, 2.0); ctx.strokeRect(-53.4, -16.4, 7.6, 2.0);
    ctx.fillStyle = C.gold; ctx.fillRect(-52.4, -18.6, 5.8, 2.0); ctx.strokeRect(-52.4, -18.6, 5.8, 2.0);
    ctx.fillStyle = C.coral; ctx.fillRect(-51.6, -20.8, 4.2, 2.0); ctx.strokeRect(-51.6, -20.8, 4.2, 2.0);
    // 스탠드
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-38.6, -14.2); ctx.lineTo(-38.6, -24.6); ctx.lineTo(-34.6, -22.6); ctx.stroke();
    ctx.fillStyle = C.gold;
    ctx.beginPath(); ctx.moveTo(-35.4, -23.8); ctx.lineTo(-31.2, -24.6); ctx.lineTo(-32.4, -20.4); ctx.lineTo(-35.8, -21.4); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.fillStyle = "rgba(255,220,120,0.20)";
    ctx.beginPath(); ctx.moveTo(-35.4, -21.4); ctx.lineTo(-32.4, -20.4); ctx.lineTo(-29.0, -14.2); ctx.lineTo(-36.6, -14.2); ctx.closePath(); ctx.fill();
    // 화분
    bpPlant(ctx, -27.5);
  }
  // 본체
  block(ctx, x0, top, W, H, C.body, 0.85);
  // 간판 띠
  ctx.fillStyle = C.band; ctx.fillRect(x0, top, W, 6.4);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(x0, top, W, 6.4);
  bpSign(ctx, academy, 0, top + 3.2, W - 7, 3.5);
  slab(ctx, x0 - 1.4, top - 1.5, W + 2.8, 1.5);
  // 창문 1개 (불 켜진 교실)
  bpWin(ctx, x0 + 4.4, top + 10.6, 13.6, 12.4, 1);
  flowbox(ctx, x0 + 4.4, top + 23.6, 13.6);
  // 문
  bpDoor(ctx, x0 + W - 15.6, -17.8, 10.4, 17.8);
  // 사람
  if (!solo) {
    bpKid(ctx, 30.5, { color: C.cyan });
    bpDirector(ctx, 42.5, 1);
  }
  sparkles(ctx, [[-50, -24, 1.1], [26, -34, 0.9, C.cyan], [46, -22, 0.8], [8, -36, 0.8, C.cyan]], t);
}

/* ---------- Lv.2 — 동네 소수정예: 어닝 달린 제대로 된 학원 ---------- */
function lv2(ctx, academy, t, o) {
  const solo = o.solo;
  const W = 76, H = 42, x0 = -W / 2, top = -H;
  if (!solo) bpTree(ctx, -50, 1);
  block(ctx, x0, top, W, H, C.body, 0.9);
  // 간판 띠
  ctx.fillStyle = C.band; ctx.fillRect(x0, top, W, 6.8);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(x0, top, W, 6.8);
  bpSign(ctx, academy, 0, top + 3.4, W - 8, 4.0);
  slab(ctx, x0 - 1.5, top - 1.6, W + 3, 1.6);
  // 어닝
  bpAwning(ctx, x0 + 1.8, W - 3.6, top + 8.2, 4.2);
  // 창문 2개 (노란 창 + 시안 창)
  bpWin(ctx, -35.5, -24.0, 17.5, 15.2, 1);
  bpWin(ctx, 18.0, -24.0, 17.5, 15.2, 2);
  flowbox(ctx, -35.5, -8.1, 17.5);
  flowbox(ctx, 18.0, -8.1, 17.5);
  // 문
  bpDoor(ctx, -6.8, -24.0, 13.6, 24.0);
  if (!solo) {
    bpFlag(ctx, 46, 0, 27, C.gold);
    bpKid(ctx, -27, { color: C.gold });
    bpKid(ctx, -18.5, { color: C.cyan });
    bpKid(ctx, -10, { color: C.coral });
    bpDirector(ctx, 29.5, 2);
  }
  sparkles(ctx, [[-58, -28, 1.1], [55, -31, 0.9, C.cyan], [0, -50, 0.9], [44, -46, 1.0, C.cyan]], t);
}

/* ---------- Lv.3 — 대기자 생기는 학원: 2층 + 대기 줄 ---------- */
function lv3(ctx, academy, t, o) {
  const solo = o.solo;
  const W = 86, H = 56, x0 = -W / 2, top = -H;
  if (!solo) bpFlag(ctx, -58, 0, 25, C.gold);
  block(ctx, x0, top, W, H, C.body, 0.95);
  // 2층/1층 구분선
  floorLine(ctx, x0, W, -28);
  // 간판 띠 + 옥상
  ctx.fillStyle = C.band; ctx.fillRect(x0, top, W, 6.8);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(x0, top, W, 6.8);
  bpSign(ctx, academy, 0, top + 3.4, W - 8, 4.2);
  slab(ctx, x0 - 1.5, top - 1.6, W + 3, 1.6);
  if (!solo) bpFlag(ctx, 30, top, 9, C.gold);
  // 2층 창문 4개
  [-35.4, -16.4, 2.6, 21.6].forEach((wx, i) => bpWin(ctx, wx, -46.8, 13.8, 11.6, i % 2 ? 2 : 1));
  // 1층 창문 + 문 + 어닝
  bpWin(ctx, -37.0, -23.0, 15.0, 14.2, 1);
  bpWin(ctx, 22.0, -23.0, 15.0, 14.2, 2);
  bpAwning(ctx, -11.4, 22.8, -29.4, 4.0);
  bpDoor(ctx, -6.8, -21.4, 13.6, 21.4);
  if (!solo) {
    // "대기" 안내판 + 줄 선 대기자 4명
    ctx.fillStyle = "rgba(11,24,48,0.92)"; rrect(ctx, 52.2, -26.4, 14.4, 9.6, 1.2); ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 0.5; ctx.stroke();
    txt(ctx, "대기", 59.4, -21.4, 3.6, C.gold, "center", "middle");
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55;
    ctx.beginPath(); ctx.moveTo(59.4, -16.8); ctx.lineTo(59.4, 0); ctx.stroke();
    bpKid(ctx, 48, { color: C.cyan });
    bpKid(ctx, 55.5, { color: C.gold });
    bpKid(ctx, 63.2, { color: C.coral });
    bpKid(ctx, 70.6, { color: C.mint });
    bpDirector(ctx, -49.5, 3);
  }
  sparkles(ctx, [[-40, -66, 1.0], [38, -70, 0.9, C.cyan], [0, -74, 0.9], [62, -42, 0.8, C.cyan], [-62, -36, 0.8]], t);
}

/* ---------- Lv.4 — 2관 확장 원장: 3층 본관 + 2층 별관(2관) ---------- */
function lv4(ctx, academy, t, o) {
  const solo = o.solo;
  // ── 본관: x -76..-6, 3층, 높이 70 ──
  const mx = -76, mw = 70, MH = 70;
  block(ctx, mx, -MH, mw, MH, C.body, 0.95);
  floorLine(ctx, mx, mw, -46.7);
  floorLine(ctx, mx, mw, -23.3);
  ctx.fillStyle = C.band; ctx.fillRect(mx, -MH, mw, 6.6);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(mx, -MH, mw, 6.6);
  bpSign(ctx, academy, -41, -MH + 3.3, mw - 10, 4.0);
  slab(ctx, mx - 1.5, -MH - 1.6, mw + 3, 1.6);
  if (!solo) bpFlag(ctx, -16, -MH - 1.6, 9, C.gold);
  // 3층 창문
  [-69, -48.5, -28].forEach((wx, i) => bpWin(ctx, wx, -60.0, 13, 10.4, i % 2 ? 2 : 1));
  // 2층 창문
  [-69, -48.5, -28].forEach((wx, i) => bpWin(ctx, wx, -40.6, 13, 11.2, i % 2 ? 1 : 2));
  // 1층 창문 + 문 + 어닝
  bpWin(ctx, -68, -18.2, 13, 11.6, 1);
  bpWin(ctx, -28, -18.2, 13, 11.6, 2);
  bpAwning(ctx, -51.6, 20.4, -25.6, 4.0);
  bpDoor(ctx, -48.0, -21.4, 13.0, 21.4);

  // ── 하늘 연결 통로 (스카이 브리지) ──
  ctx.fillStyle = C.glass; ctx.fillRect(-6, -34, 8, 7);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55; ctx.strokeRect(-6, -34, 8, 7);
  ctx.strokeStyle = "rgba(234,244,255,0.6)"; ctx.lineWidth = 0.32;
  ctx.beginPath(); ctx.moveTo(-2, -34); ctx.lineTo(-2, -27); ctx.moveTo(-6, -30.5); ctx.lineTo(2, -30.5); ctx.stroke();

  // ── 별관 2관: x 2..62, 2층, 높이 46 ──
  block(ctx, 2, -46, 60, 46, C.body, 0.95);
  floorLine(ctx, 2, 60, -23);
  ctx.fillStyle = C.band; ctx.fillRect(2, -46, 60, 6.2);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.45; ctx.strokeRect(2, -46, 60, 6.2);
  bpSign(ctx, "2관", 32, -42.9, 44, 4.4);
  slab(ctx, 0.5, -47.6, 63, 1.6);
  // 2층 창문 3개
  [8, 25, 42].forEach((wx, i) => bpWin(ctx, wx, -37.2, 12, 10.0, i % 2 ? 1 : 2));
  // 1층 창문 + 문 + 어닝
  bpWin(ctx, 8, -18.2, 12, 11.6, 1);
  bpWin(ctx, 44, -18.2, 12, 11.6, 2);
  bpAwning(ctx, 21.6, 20.8, -25.6, 4.0);
  bpDoor(ctx, 25.5, -21.4, 13.0, 21.4);

  if (!solo) {
    // 건물 사이 깃발 줄 (가랜드)
    ctx.strokeStyle = "rgba(234,244,255,0.7)"; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.moveTo(-6, -45); ctx.quadraticCurveTo(-2, -41, 2, -45); ctx.stroke();
    [[-4.6, "#FFD24D"], [-2.6, "#FF9B7C"], [-0.6, "#5AD1FF"]].forEach(f => {
      ctx.fillStyle = f[1];
      ctx.beginPath(); ctx.moveTo(f[0] - 0.7, -43.6); ctx.lineTo(f[0] + 0.7, -43.6); ctx.lineTo(f[0], -41.6); ctx.closePath(); ctx.fill();
    });
    // 열쇠 소품
    bpKey(ctx, 67.5, -13.5, 1.25);
    bpSpark(ctx, 69.5, -17.5, 0.9, C.gold, 0.8);
    // 사람들
    bpKid(ctx, -67, { color: C.gold }); bpKid(ctx, -59, { color: C.cyan }); bpKid(ctx, -51, { color: C.coral });
    bpKid(ctx, 10.5, { color: C.mint }); bpKid(ctx, 19.5, { color: C.gold });
    bpDirector(ctx, -2, 4);
  }
  sparkles(ctx, [[-82, -58, 1.0], [-20, -82, 0.9, C.cyan], [34, -56, 0.9], [58, -70, 0.8, C.cyan], [72, -40, 0.8]], t);
}

/* ---------- Lv.5 — 월 5천 전설의 원장: 4층 본사 + 중앙 탑 + 월 5천 금패 ---------- */
function lv5(ctx, academy, t, o) {
  const solo = o.solo;
  const W = 128, x0 = -W / 2, H = 66, top = -H;   // 본관 -66..0, 4개 층
  block(ctx, x0, top, W, H, C.body, 1.0);
  [-49.5, -33, -16.5].forEach(y => floorLine(ctx, x0, W, y));
  // 간판 띠
  ctx.fillStyle = C.band; ctx.fillRect(x0, top, W, 6.4);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5; ctx.strokeRect(x0, top, W, 6.4);
  bpSign(ctx, academy, 0, top + 3.2, W - 16, 4.4);
  slab(ctx, x0 - 1.5, top - 1.7, W + 3, 1.7);

  // 4개 층 창문 (위 3개 층은 6개씩, 1층은 문 양옆 4개)
  const xs = [-60, -38.5, -17, 4.5, 26, 47.5];
  xs.forEach((wx, i) => bpWin(ctx, wx, -57.6, 12.4, 7.2, i % 2 ? 2 : 1));
  xs.forEach((wx, i) => bpWin(ctx, wx, -45.2, 12.4, 9.4, i % 2 ? 1 : 2));
  xs.forEach((wx, i) => bpWin(ctx, wx, -29.2, 12.4, 9.4, i % 2 ? 2 : 1));
  [-60, -38.5, 26, 47.5].forEach((wx, i) => bpWin(ctx, wx, -13.8, 12.4, 9.6, i % 2 ? 1 : 2));

  // 중앙 현관 + 황금 어닝
  bpAwning(ctx, -12.6, 25.2, -18.6, 4.2);
  bpDoor(ctx, -8, -16.5, 16, 16.5);
  ctx.fillStyle = C.gold; ctx.fillRect(-10, -0.9, 20, 0.9);

  // ── 중앙 탑 (월 5천 금패) ──
  ctx.fillStyle = C.body; ctx.fillRect(-15, -82, 30, 16);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.0; ctx.strokeRect(-15, -82, 30, 16);
  ctx.fillStyle = "rgba(120,190,255,0.12)"; ctx.fillRect(-15, -82, 30, 2.2);
  // 금패
  ctx.fillStyle = C.gold; rrect(ctx, -11.6, -77.8, 23.2, 9.4, 1.1); ctx.fill();
  ctx.strokeStyle = "rgba(234,244,255,0.95)"; ctx.lineWidth = 0.45; ctx.stroke();
  ctx.strokeStyle = "rgba(11,24,48,0.4)"; ctx.lineWidth = 0.28; rrect(ctx, -11.0, -77.2, 22.0, 8.2, 0.7); ctx.stroke();
  txt(ctx, "월 5천", 0, -72.9, 4.9, "#0B1830", "center", "middle");
  // 탑 처마 + 첨탑 + 별
  slab(ctx, -17.5, -84.2, 35, 2.2);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(0, -84.2); ctx.lineTo(0, -86.6); ctx.stroke();
  bpSpark(ctx, 0, -87.4, 1.7, C.gold, 0.95);
  // 탑 좌우 깃발
  if (!solo) {
    [[-52, C.gold], [-42, C.coral], [42, C.cyan], [52, C.gold]].forEach(f => {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(f[0], top - 1.7); ctx.lineTo(f[0], top - 8.6); ctx.stroke();
      ctx.fillStyle = f[1];
      ctx.beginPath(); ctx.moveTo(f[0], top - 8.6); ctx.lineTo(f[0] + 6.2, top - 7.2); ctx.lineTo(f[0], top - 5.0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 0.35; ctx.stroke();
    });
  }

  if (!solo) {
    // 트로피 (왼쪽)
    bpTrophy(ctx, -74, -22.5, 1.6);
    ctx.fillStyle = "#2A5BA3"; ctx.fillRect(-80, -9.5, 12, 9.5);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55; ctx.strokeRect(-80, -9.5, 12, 9.5);
    // 황금 코인 더미 (오른쪽)
    [[70, -4.6, 3.0], [76.5, -3.4, 2.6], [73.2, -8.2, 2.5], [79.5, -8.4, 2.2]].forEach(c => {
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(11,24,48,0.5)"; ctx.lineWidth = 0.35; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.beginPath(); ctx.arc(c[0] - c[2] * 0.3, c[1] - c[2] * 0.3, c[2] * 0.3, 0, Math.PI * 2); ctx.fill();
    });
    // 응원하는 아이들 6명
    [[-44, C.gold], [-35, C.cyan], [-26, C.coral], [26, C.mint], [35, C.gold], [44, C.cyan]].forEach(k => bpKid(ctx, k[0], { color: k[1], cheer: true }));
    bpDirector(ctx, 0, 5);
  }
  // 색종이 + 반짝임
  const confetti = [[-70, -70, C.coral], [-58, -78, C.gold], [-34, -87, C.cyan], [36, -86, C.gold], [58, -77, C.coral], [70, -66, C.cyan], [-80, -50, C.gold], [82, -46, C.coral], [-22, -90, C.gold], [22, -90, C.cyan], [-64, -40, C.cyan], [66, -30, C.gold]];
  confetti.forEach((c, i) => {
    const off = Math.sin(t * 1.4 + i * 1.7) * 1.3;
    ctx.save(); ctx.translate(c[0] + off, c[1]); ctx.rotate(Math.sin(t * 0.9 + i) * 0.5);
    ctx.fillStyle = c[2]; ctx.fillRect(-1.1, -0.8, 2.2, 1.6);
    ctx.restore();
  });
  sparkles(ctx, [[-88, -74, 1.1], [88, -62, 1.0, C.cyan], [64, -88, 0.9], [-44, -92, 0.9, C.cyan], [0, -97, 1.0]], t);
}

function drawLevel(ctx, lv, academy, t, o) {
  o = o || {};
  if (lv === 1) lv1(ctx, academy, t, o);
  else if (lv === 2) lv2(ctx, academy, t, o);
  else if (lv === 3) lv3(ctx, academy, t, o);
  else if (lv === 4) lv4(ctx, academy, t, o);
  else lv5(ctx, academy, t, o);
}

/* ---------- HUD: 레벨 핍 · 높이 눈금자 · 타이틀 블록 ---------- */
function drawHud(ctx, lv, t) {
  const info = LEVEL_INFO[lv - 1];

  // 좌상단: 5단계 진행 핍
  for (let i = 0; i < 5; i++) {
    const x = 5.6 + i * 4.2, y = 4.8, s = 3.0;
    if (i < lv - 1) { ctx.fillStyle = "rgba(90,209,255,0.92)"; ctx.fillRect(x, y, s, s); }
    else if (i === lv - 1) {
      ctx.fillStyle = C.gold; ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 0.4; ctx.strokeRect(x - 0.65, y - 0.65, s + 1.3, s + 1.3);
    } else { ctx.strokeStyle = "rgba(234,244,255,0.42)"; ctx.lineWidth = 0.4; ctx.strokeRect(x, y, s, s); }
  }
  txt(ctx, "BLUEPRINT · Lv." + lv + " / 5", 5.6, 12.1, 2.3, "rgba(143,228,255,0.85)");

  // 우측: 성장 높이 눈금자 (레벨별 지붕 높이)
  const rx = 175.2;
  ctx.strokeStyle = "rgba(234,244,255,0.42)"; ctx.lineWidth = 0.4;
  ctx.beginPath(); ctx.moveTo(rx, GY); ctx.lineTo(rx, GY - 86); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const L = LEVEL_INFO[i];
    const y = GY - L.top;
    const cur = (i === lv - 1);
    ctx.strokeStyle = cur ? C.gold : "rgba(143,228,255,0.5)";
    ctx.lineWidth = cur ? 0.85 : 0.4;
    ctx.beginPath(); ctx.moveTo(rx - (cur ? 4.8 : 3.0), y); ctx.lineTo(rx + 1.4, y); ctx.stroke();
    txt(ctx, String(L.lv), rx - (cur ? 10.4 : 4.6), y + 0.1, cur ? 3.1 : 2.5, cur ? C.gold : "rgba(143,228,255,0.62)", "right", "middle");
    if (cur) {
      ctx.fillStyle = C.gold;
      ctx.beginPath(); ctx.moveTo(rx - 9.0, y - 1.3); ctx.lineTo(rx - 9.0, y + 1.3); ctx.lineTo(rx - 6.2, y); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.setLineDash([1.6, 1.5]);
      ctx.strokeStyle = "rgba(255,210,77,0.42)"; ctx.lineWidth = 0.32;
      ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(rx - 9.8, y); ctx.stroke();
      ctx.restore();
    }
  }

  // 우하단: 타이틀 블록
  const bx = 118.4, by = 92.4, bw = 57.8, bh = 11.4;
  ctx.fillStyle = "rgba(5,13,29,0.88)"; rrect(ctx, bx, by, bw, bh, 1.0); ctx.fill();
  ctx.strokeStyle = "rgba(234,244,255,0.4)"; ctx.lineWidth = 0.4; ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillRect(bx, by, 1.05, bh);
  fitTxt(ctx, "성장 청사진 · Lv." + lv, bx + 3.1, by + 3.95, bw - 5.2, 3.0, C.gold);
  fitTxt(ctx, info.name + " · 원생 " + info.students + "명", bx + 3.1, by + 7.65, bw - 5.2, 2.7, C.ink);
  fitTxt(ctx, "DIRECTOR MAKER · @ahyoung.notes", bx + 3.1, by + 10.5, bw - 5.2, 2.1, "rgba(143,228,255,0.85)");

  // 좌하단: 기준선 표기
  ctx.strokeStyle = "rgba(234,244,255,0.5)"; ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(5.6, 93.8); ctx.lineTo(25.5, 93.8);
  ctx.moveTo(5.6, 92.6); ctx.lineTo(5.6, 95.0); ctx.moveTo(25.5, 92.6); ctx.lineTo(25.5, 95.0);
  ctx.stroke();
  txt(ctx, "±0.00 GROUND", 5.6, 97.2, 2.2, "rgba(234,244,255,0.5)");
  txt(ctx, "SCALE 1:100", 5.6, 100.6, 2.2, "rgba(234,244,255,0.5)");
}

/* ---------- 공개 API ---------- */
function drawScene(ctx, W, H, opt) {
  opt = opt || {};
  const lv = Math.max(1, Math.min(5, opt.level || 1));
  const t = opt.t || 0;
  const academy = String(opt.academy == null ? "" : opt.academy).trim().slice(0, 14);
  const mini = !!opt.mini;
  const solo = !!opt.solo;
  const u = W / 180;
  ctx.save();
  ctx.scale(u, u);
  const fr = mini ? MINI_FRAME[lv] : MAIN_FRAME[lv];
  drawBlueprintBg(ctx, { gy: fr.cy, mini });
  ctx.save();
  ctx.translate(fr.cx, fr.cy);
  ctx.scale(fr.s, fr.s);
  drawLevel(ctx, lv, (mini || solo) ? null : academy, t, { mini, solo });
  ctx.restore();
  if (!mini) drawHud(ctx, lv, t);
  ctx.restore();
}

/* 성장 청사진 오버뷰 — 5단계 학원이 사다리처럼 커지는 도면 한 장 */
function drawOverview(ctx, W, H, opt) {
  opt = opt || {};
  const lv = Math.max(1, Math.min(5, opt.level || 1));
  const t = opt.t || 0;
  const u = W / 180;
  ctx.save(); ctx.scale(u, u);
  const baseY = 88;
  drawBlueprintBg(ctx, { gy: baseY, mini: false });

  // 헤더
  txt(ctx, "성장 청사진", 8, 14.4, 6.8, C.gold);
  txt(ctx, "Lv.1 → Lv.5 · 내 학원이 커지는 설계도", 8, 20.0, 3.0, C.cyanBright);
  // 현재 레벨 배지
  const bw = 29, bx = 172 - bw, by = 6.6;
  ctx.fillStyle = "rgba(255,210,77,0.15)"; rrect(ctx, bx, by, bw, 7.0, 1.5); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 0.45; ctx.stroke();
  txt(ctx, "지금 Lv." + lv, bx + bw / 2, by + 3.6, 3.0, C.gold, "center", "middle");

  // 5단계 슬롯 (건물만 그려 사다리처럼 커지는 높이 비교)
  const SLOTS = [{ c: 11, w: 16 }, { c: 35, w: 26 }, { c: 66, w: 30 }, { c: 104, w: 42 }, { c: 151, w: 48 }];
  const tops = [];
  for (let i = 0; i < 5; i++) {
    const L = LEVEL_INFO[i];
    const s = SLOTS[i].w / SOLO_W[L.lv];
    const cur = (i === lv - 1), past = (i < lv - 1), future = (i > lv - 1);
    const topY = baseY - L.top * s;
    tops.push(topY);
    if (cur) {
      const fx = SLOTS[i].c - SLOTS[i].w / 2 - 2.2, fy = topY - 3.4;
      const fw = SLOTS[i].w + 4.4, fh = (baseY - fy) + 1.2;
      ctx.fillStyle = "rgba(255,210,77,0.10)"; rrect(ctx, fx, fy, fw, fh, 1.8); ctx.fill();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 0.55; rrect(ctx, fx, fy, fw, fh, 1.8); ctx.stroke();
    }
    ctx.save();
    if (future) ctx.globalAlpha = 0.6;
    ctx.translate(SLOTS[i].c, baseY);
    ctx.scale(s, s);
    drawLevel(ctx, L.lv, null, t, { mini: false, solo: true });
    ctx.restore();

    const col = cur ? C.gold : (past ? C.ink : "rgba(234,244,255,0.78)");
    txt(ctx, "Lv." + L.lv, SLOTS[i].c, baseY + 6.9, 3.8, col, "center");
    fitTxt(ctx, L.short, SLOTS[i].c, baseY + 11.1, SLOTS[i].w + 8, 3.0, col, "center");
    txt(ctx, "원생 " + L.students + "명", SLOTS[i].c, baseY + 14.7, 2.5,
      future ? "rgba(143,228,255,0.55)" : "rgba(143,228,255,0.95)", "center");
  }

  // 성장 곡선 (지붕 위 점선 + 화살촉)
  const pts = SLOTS.map((sl, i) => [sl.c, tops[i] - 4.4]);
  ctx.save();
  ctx.strokeStyle = "rgba(255,210,77,0.6)"; ctx.lineWidth = 0.5; ctx.setLineDash([2.2, 1.8]);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const px = pts[i - 1][0], py = pts[i - 1][1], cx = pts[i][0], cy = pts[i][1];
    const mx = (px + cx) / 2;
    ctx.bezierCurveTo(mx, py, mx, cy, cx, cy);
  }
  ctx.stroke(); ctx.restore();
  const lp = pts[pts.length - 1];
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(lp[0] + 3.6, lp[1] - 2.6); ctx.lineTo(lp[0] + 0.4, lp[1] - 0.9); ctx.lineTo(lp[0] + 2.2, lp[1] + 1.2); ctx.closePath(); ctx.fill();

  // 푸터
  txt(ctx, "원장 메이커 · @ahyoung.notes", 90, 107.0, 2.4, "rgba(234,244,255,0.62)", "center");
  ctx.restore();
}

global.DMBlueprint = {
  drawScene: drawScene,
  drawOverview: drawOverview,
  drawLevel: drawLevel,
  drawBlueprintBg: drawBlueprintBg,
  LEVEL_INFO: LEVEL_INFO,
  GY: GY
};
})(typeof window !== "undefined" ? window : this);
