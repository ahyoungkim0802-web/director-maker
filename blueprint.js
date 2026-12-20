/* ============================================================
   원장 메이커 — 성장 청사진(도트 픽셀 아트 동네 학원 건물) 렌더 엔진 v3
   - 코드로 건물/사람을 그리지 않고, 미리 만든 고퀄리티 도트 픽셀 아트
     assets/lv1.png ~ lv5.png (1280×800, 파스텔 하늘 + 동네 골목·거리·학원 건물)를
     메인 스테이지 · 5단계 로드맵 오버뷰 · 성적표 카드 · 광고 소재에 공용으로 씁니다.
   - Lv.1 상가의 작은 단칸 공부방 → Lv.4 두 동이 붙은 1관·2관 → Lv.5 큰 학원 빌딩 + 2관.
   - API (window.DMBlueprint)
     · ready            : 5장 로드 완료 Promise
     · isReady()
     · image(level)     : 해당 레벨 HTMLImageElement
     · drawScene(ctx, W, H, { level, t, still, mini })
     · drawOverview(ctx, W, H, { level, t })
     · drawCover(ctx, img, x, y, w, h, zoom, offX, offY)
   ============================================================ */
(function (global) {
'use strict';

/* 레벨 메타 — 앱의 LEVELS 와 같은 이름/재원 수 */
const LEVEL_INFO = [
  { lv: 1, name: "1인 공부방", short: "1인 공부방", students: 5 },
  { lv: 2, name: "동네 소수정예", short: "동네 소수정예", students: 10 },
  { lv: 3, name: "대기자 생기는 학원", short: "대기자 학원", students: 30 },
  { lv: 4, name: "2관 확장 원장", short: "2관 확장", students: 50 },
  { lv: 5, name: "월 5천 전설의 원장", short: "월 5천 전설", students: 100 }
];

const SRC = [1, 2, 3, 4, 5].map(function (n) { return "./assets/lv" + n + ".png"; });
const FONT_PIX = "Galmuri11, 'Gowun Dodum', 'Noto Sans KR', sans-serif";
const INK = "#22304F";
const INK_SOFT = "rgba(34,48,79,0.62)";
const GOLD = "#E9B949";
const GOLD_BRIGHT = "#F3C651";
const CREAM = "#FFFDF7";

const IMGS = SRC.map(function (src) {
  const im = new Image();
  im.decoding = "async";
  im.src = src;
  return im;
});

let LOADED = false;
const READY = Promise.all(IMGS.map(function (im) {
  return new Promise(function (res) {
    if (im.complete && im.naturalWidth) { res(true); return; }
    im.addEventListener("load", function () { res(true); }, { once: true });
    im.addEventListener("error", function () { res(false); }, { once: true });
  });
})).then(function () { LOADED = true; return true; });

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function rand(i) { const v = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); }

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

/* 4포인트 반짝임 */
function spark(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha == null ? 1 : alpha, 0, 1);
  ctx.fillStyle = color || GOLD_BRIGHT;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.22, y - r * 0.22, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.22, y + r * 0.22, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.22, y + r * 0.22, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.22, y - r * 0.22, x, y - r);
  ctx.fill();
  ctx.restore();
}

/* 이미지 cover-fit (비율 유지, 넘치는 부분 크롭) */
function drawCover(ctx, img, x, y, w, h, zoom, offX, offY) {
  const iw = img.naturalWidth || 1280, ih = img.naturalHeight || 800;
  const s = Math.max(w / iw, h / ih) * (zoom || 1);
  const dw = iw * s, dh = ih * s;
  const dx = x + (w - dw) / 2 + (offX || 0);
  const dy = y + (h - dh) / 2 + (offY || 0);
  const sm = ctx.imageSmoothingEnabled, sq = ctx.imageSmoothingQuality;
  ctx.imageSmoothingEnabled = true;
  try { ctx.imageSmoothingQuality = "high"; } catch (e) {}
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.imageSmoothingEnabled = sm;
  try { ctx.imageSmoothingQuality = sq; } catch (e) {}
}

function skyGradient(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#CBEAF6");
  g.addColorStop(0.55, "#E6F4F4");
  g.addColorStop(1, "#FBF1DE");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/* 이미지 로드 전 임시 하늘 */
function drawPlaceholder(ctx, W, H, lv) {
  skyGradient(ctx, W, H);
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  const cy = H * 0.34, cx = W * 0.5;
  [[-0.24, 0.02, 0.10], [-0.13, -0.02, 0.13], [0.13, 0.02, 0.12], [0.25, 0.03, 0.09]].forEach(function (c) {
    ctx.beginPath();
    ctx.arc(cx + c[0] * W, cy + c[1] * H, c[2] * W * 0.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  ctx.fillStyle = INK_SOFT;
  ctx.font = Math.round(H * 0.07) + "px " + FONT_PIX;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Lv." + lv + " 학원 불러오는 중…", W / 2, H * 0.62);
}

/* 떠다니는 반짝 가루 — 아주 옅게, 픽셀 아트를 가리지 않음 */
function drawMotes(ctx, W, H, t, lv, still) {
  const n = 6 + lv * 2;
  const tt = still ? 0 : t;
  for (let i = 0; i < n; i++) {
    const bx = (0.06 + 0.88 * rand(i + lv * 17)) * W;
    const by = (0.12 + 0.72 * rand(i * 3.7 + 5 + lv * 11)) * H;
    const x = bx + Math.sin(tt * 0.4 + i * 1.7) * W * 0.012;
    const y = by + Math.cos(tt * 0.5 + i * 2.3) * H * 0.014;
    const tw = 0.22 + 0.30 * (0.5 + 0.5 * Math.sin(tt * 1.4 + i * 2.1));
    const r = (lv >= 4 ? 0.013 : 0.010) * H * (0.8 + 0.5 * rand(i + 3));
    spark(ctx, x, y, r, lv >= 5 ? "#FFF2B8" : "#FFFFFF", still ? tw * 0.7 : tw);
  }
}

/* Lv.5 전설의 거리 — 금빛 반짝임 + 살짝 날리는 색종이 */
function drawConfetti(ctx, W, H, t) {
  const cols = ["#F3C651", "#FF9B7C", "#8FE4FF", "#FFE9A8", "#B6E38B"];
  for (let i = 0; i < 16; i++) {
    const sp = 0.010 + 0.020 * rand(i + 71);
    const x = (0.08 + 0.84 * rand(i * 5.3 + 2)) * W + Math.sin(t * 0.7 + i * 1.9) * W * 0.02;
    const y = ((rand(i * 2.9 + 9) + t * sp) % 1) * H * 0.86 + H * 0.05;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.translate(x, y);
    ctx.rotate(t * (0.6 + rand(i + 4)) + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-H * 0.006, -H * 0.004, H * 0.012, H * 0.008);
    ctx.restore();
  }
}

/* ------------------------------------------------------------
   메인 스테이지 — 해당 레벨 학원 건물 한 장을 꽉 차게
   ------------------------------------------------------------ */
function drawScene(ctx, W, H, opt) {
  opt = opt || {};
  const lv = clamp(opt.level || 1, 1, 5);
  const img = IMGS[lv - 1];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  if (!img || !img.complete || !img.naturalWidth) {
    drawPlaceholder(ctx, W, H, lv);
    ctx.restore();
    return;
  }
  const still = !!opt.still || !!opt.mini;
  const t = opt.t || 0;
  if (opt.mini) {
    drawCover(ctx, img, 0, 0, W, H, 1.02, 0, 0);
  } else {
    // 천천히 살짝 흔들리는 스테이지 (줌 1.045 로 가장자리 노출 방지)
    const bob = still ? 0 : Math.sin(t * 0.85 + lv * 0.6) * H * 0.007;
    drawCover(ctx, img, 0, 0, W, H, 1.045, 0, bob);
    drawMotes(ctx, W, H, t, lv, still);
    if (lv >= 5) drawConfetti(ctx, W, H, t);
  }
  ctx.restore();
}

/* ------------------------------------------------------------
   5단계 성장 로드맵 오버뷰 — Lv.1 → Lv.5 학원 건물이 점점 커지며 한 화면에
   (1080×660 기준 좌표계로 그린 뒤 W,H 에 맞춰 스케일)
   ------------------------------------------------------------ */
const STAGE_TILES = [
  { lv: 1, x: 38,  w: 132, bottom: 540 },
  { lv: 2, x: 184, w: 156, bottom: 520 },
  { lv: 3, x: 354, w: 184, bottom: 496 },
  { lv: 4, x: 552, w: 216, bottom: 468 },
  { lv: 5, x: 782, w: 262, bottom: 438 }
];
const RATIO = 800 / 1280;   // 0.625

function drawSoftCloud(ctx, cx, cy, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha == null ? 0.72 : alpha;
  ctx.fillStyle = "#FFFFFF";
  [[-64, 8, 30], [-30, -8, 40], [14, -14, 46], [58, 0, 34], [86, 12, 24], [-92, 16, 20]].forEach(function (c) {
    ctx.beginPath();
    ctx.arc(cx + c[0] * s, cy + c[1] * s, c[2] * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawOverview(ctx, W, H, opt) {
  opt = opt || {};
  const cur = clamp(opt.level || 1, 1, 5);
  const t = opt.t || 0;

  ctx.save();
  ctx.scale(W / 1080, H / 660);

  /* 하늘 배경 */
  const g = ctx.createLinearGradient(0, 0, 0, 660);
  g.addColorStop(0, "#C6E8F5");
  g.addColorStop(0.5, "#E3F3F3");
  g.addColorStop(1, "#FBF1DE");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 660);

  /* 구름 */
  drawSoftCloud(ctx, 130, 150, 1.15, 0.62);
  drawSoftCloud(ctx, 520, 96, 0.9, 0.5);
  drawSoftCloud(ctx, 900, 150, 1.05, 0.55);
  drawSoftCloud(ctx, 260, 430, 0.85, 0.36);
  drawSoftCloud(ctx, 640, 600, 1.0, 0.4);
  drawSoftCloud(ctx, 1010, 610, 0.8, 0.36);

  /* 상승하는 성장 점선 길 */
  ctx.save();
  ctx.strokeStyle = "rgba(201,146,46,0.55)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.setLineDash([0.1, 15]);
  ctx.beginPath();
  ctx.moveTo(56, 606);
  ctx.bezierCurveTo(300, 600, 520, 508, 700, 412);
  ctx.bezierCurveTo(830, 342, 930, 296, 1028, 254);
  ctx.stroke();
  ctx.restore();
  // 화살촉
  ctx.save();
  ctx.fillStyle = "rgba(201,146,46,0.78)";
  ctx.translate(1040, 246);
  ctx.rotate(-Math.PI / 4);
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -15);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-12, 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  /* 상단 타이틀 */
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "27px " + FONT_PIX;
  ctx.fillText("성장 청사진", 34, 52);
  ctx.fillStyle = INK_SOFT;
  ctx.font = "16px " + FONT_PIX;
  ctx.fillText("동네 학원이 자라는 5단계 로드맵", 188, 52);
  ctx.textAlign = "right";
  ctx.fillStyle = INK;
  ctx.font = "18px " + FONT_PIX;
  ctx.fillText("Lv." + cur + " / 5 · " + LEVEL_INFO[cur - 1].short, 1046, 52);

  /* 5개 학원 타일 — 갈수록 커지며 오른쪽 위로 */
  STAGE_TILES.forEach(function (tl, idx) {
    const info = LEVEL_INFO[idx];
    const img = IMGS[idx];
    const h = tl.w * RATIO;
    const y = tl.bottom - h;
    const isCur = (idx + 1) === cur;
    const done = (idx + 1) < cur;

    ctx.save();
    // 그림자
    ctx.shadowColor = "rgba(34,48,79,0.22)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    rrect(ctx, tl.x, y, tl.w, h, 16);
    ctx.fillStyle = "#E9F6FA";
    ctx.fill();
    ctx.restore();

    // 이미지(라운드 크롭)
    ctx.save();
    rrect(ctx, tl.x, y, tl.w, h, 16);
    ctx.clip();
    if (img && img.complete && img.naturalWidth) {
      drawCover(ctx, img, tl.x, y, tl.w, h, 1.0, 0, 0);
    } else {
      ctx.fillStyle = "#D5EEF8";
      ctx.fillRect(tl.x, y, tl.w, h);
    }
    ctx.restore();

    // 테두리 — 현재 레벨은 골드, 완료는 파랑, 미래는 옅은 잉크
    ctx.save();
    rrect(ctx, tl.x, y, tl.w, h, 16);
    if (isCur) {
      ctx.lineWidth = 7;
      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.stroke();
      rrect(ctx, tl.x, y, tl.w, h, 16);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      ctx.lineWidth = done ? 4.5 : 3.5;
      ctx.strokeStyle = done ? "#5A9BD4" : "rgba(34,48,79,0.45)";
      ctx.stroke();
      rrect(ctx, tl.x + 2, y + 2, tl.w - 4, h - 4, 14);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,253,247,0.85)";
      ctx.stroke();
    }
    ctx.restore();

    // 현재 레벨 "지금" 태그
    if (isCur) {
      const tag = "지금";
      ctx.font = "15px " + FONT_PIX;
      const tw = ctx.measureText(tag).width + 16;
      rrect(ctx, tl.x + 8, y + 8, tw, 24, 12);
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, tl.x + 8 + tw / 2, y + 21);
      ctx.textBaseline = "alphabetic";
    }

    // 라벨 — Lv. 배지 + 이름 + 재원 수
    const cx = tl.x + tl.w / 2;
    const pillY = tl.bottom + 8;
    const badge = "Lv." + (idx + 1);
    ctx.font = "19px " + FONT_PIX;
    const bw = ctx.measureText(badge).width + 24;
    rrect(ctx, cx - bw / 2, pillY, bw, 30, 15);
    ctx.fillStyle = isCur ? GOLD_BRIGHT : (done ? "#DCEFF9" : CREAM);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, cx, pillY + 16);

    ctx.font = "17px " + FONT_PIX;
    ctx.fillStyle = INK;
    ctx.fillText(info.short, cx, pillY + 49);
    ctx.font = "13px " + FONT_PIX;
    ctx.fillStyle = INK_SOFT;
    ctx.fillText("원생 " + info.students + "명", cx, pillY + 70);
    ctx.textBaseline = "alphabetic";
  });

  /* 현재 레벨 반짝임 */
  const curT = STAGE_TILES[cur - 1];
  const curH = curT.w * RATIO;
  const curY = curT.bottom - curH;
  for (let i = 0; i < 4; i++) {
    const a = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.8));
    spark(ctx, curT.x + 10 + i * (curT.w - 20) / 3, curY - 10 - (i % 2) * 8, 7 + (i % 2) * 3, GOLD_BRIGHT, a);
  }

  ctx.restore();
}

function image(level) {
  return IMGS[clamp(level || 1, 1, 5) - 1] || null;
}
function isReady() { return LOADED; }

global.DMBlueprint = {
  LEVEL_INFO: LEVEL_INFO,
  ready: READY,
  isReady: isReady,
  image: image,
  drawScene: drawScene,
  drawOverview: drawOverview,
  drawCover: drawCover
};

})(window);
