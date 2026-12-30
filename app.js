// ---------- 1. 데이터 ----------
// slot은 시간대 번호다. 저장하지 않으므로 새로고침하면 처음 상태로 돌아간다.
const SLOTS = ["오전", "한낮", "오후", "해 질 무렵", "저녁", "밤"];

let places = [
  { id: 1, art: "market", slot: 0, name: "파이크 플레이스 마켓", desc: "꽃과 해산물, 갓 구운 빵 냄새로 하루를 여는 시장.",
    long: "1907년에 문을 연 시장입니다. 생선 가게와 꽃집, 작은 식당이 골목을 따라 이어지고, 바로 아래에는 엘리엇 만이 있습니다.",
    care: "주말 낮에는 많이 붐빕니다. 여유 있게 보려면 평일 오전이 좋습니다." },
  { id: 2, art: "glass", slot: 1, name: "치훌리 가든 앤 글라스", desc: "빛이 가장 밝을 때 색이 살아나는 유리 정원.",
    long: "유리 공예가 데일 치훌리의 작품을 모은 전시관입니다. 어두운 전시실을 지나면 유리 온실과 정원이 나옵니다. 스페이스 니들 바로 옆에 있습니다.",
    care: "정원은 야외입니다. 비 오는 날에는 겉옷을 챙기세요." },
  { id: 3, art: "gasworks", slot: 2, name: "가스 웍스 파크", desc: "낡은 가스 공장이 그대로 남은 호숫가 언덕.",
    long: "석탄으로 가스를 만들던 공장 터를 공원으로 바꾼 곳입니다. 언덕에 오르면 유니언 호수 건너로 시내가 보입니다.",
    care: "울타리 안쪽의 옛 시설에는 들어갈 수 없습니다. 언덕은 바람이 셉니다." },
  { id: 4, art: "kerry", slot: 3, name: "케리 파크", desc: "도시와 산이 한 장면에 들어오는 작은 전망대.",
    long: "퀸 앤 언덕에 있는 작은 공원입니다. 스페이스 니들과 시내가 한눈에 들어오고, 맑은 날에는 레이니어 산까지 보입니다.",
    care: "주택가에 있으니 조용히 머물러 주세요. 해가 지기 30분 전에는 도착하는 것이 좋습니다." },
  { id: 5, art: "needle", slot: 4, name: "스페이스 니들", desc: "불이 켜지기 시작하는 도시를 위에서 내려다보기.",
    long: "1962년 세계 박람회 때 세운 높이 184미터의 탑입니다. 전망대에서 바다와 산, 시내를 모두 볼 수 있습니다.",
    care: "해 질 무렵과 저녁은 인기가 많습니다. 시간을 정해 미리 예약하세요." },
  { id: 6, art: "wheel", slot: 5, name: "시애틀 대관람차", desc: "검은 바다 위에서 천천히 도는 불빛.",
    long: "57번 부두 끝에 있는 관람차입니다. 가장 높은 곳에서는 엘리엇 만과 시내의 불빛이 함께 보입니다.",
    care: "밤에는 바닷바람이 찹니다. 날씨에 따라 운행이 바뀔 수 있습니다." }
];
let nextId = 7;
let editingId = null;
const NAME_MESSAGE = "여행지 이름을 입력해 주세요.";

// ---------- 2. 그림 ----------
// 시간대마다 하늘, 산, 땅, 물의 색이 다르다.
const LIGHT = [
  { sky: ["#9fc0d3", "#d3e0e2", "#f8e4cf"], far: "#a9bdca", mid: "#7f9cab", near: "#3f5f6d", water: "#b5ccd4", sun: [262, 236, 24, "#fff6e4"] },
  { sky: ["#4f98cb", "#9acce6", "#e2f1f3"], far: "#8db4cd", mid: "#5f93a0", near: "#2f6660", water: "#69a8c6", sun: [286, 74, 24, "#fffbe8"] },
  { sky: ["#66a9c9", "#b9d9d5", "#f9e7b6"], far: "#93b3ba", mid: "#6b9583", near: "#3d6a4e", water: "#7db1ba", sun: [80, 130, 25, "#fff5cf"] },
  { sky: ["#545a9c", "#d98799", "#fbca90"], far: "#96749f", mid: "#6a578c", near: "#332f5c", water: "#cf8c98", sun: [96, 264, 30, "#fff0c9"] },
  { sky: ["#1c2959", "#4b5697", "#d09aae"], far: "#4a5490", mid: "#323d74", near: "#161e45", water: "#3d4984", sun: null },
  { sky: ["#090e28", "#151f49", "#35427d"], far: "#1c2651", mid: "#141c42", near: "#070b20", water: "#111a40", sun: [276, 96, 17, "#f1eeda"] }
];
let drawCount = 0; // 그라데이션 이름이 겹치지 않게 한다

const rect = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const circle = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const stroke = (d, color, w, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const random = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

function fir(x, base, h, fill) {
  const w = h * 0.36;
  let d = `M${x} ${base - h}`;
  for (let i = 1; i <= 4; i++) d += `L${x + (w / 2) * (i / 4)} ${base - h + h * 0.22 * i}L${x + (w / 2) * (i / 4) * 0.55} ${base - h + h * 0.22 * i}`;
  d += `L${x + 2} ${base}L${x - 2} ${base}`;
  for (let i = 4; i >= 1; i--) d += `L${x - (w / 2) * (i / 4) * 0.55} ${base - h + h * 0.22 * i}L${x - (w / 2) * (i / 4)} ${base - h + h * 0.22 * i}`;
  return path(d + "Z", fill);
}

// 건물 줄. 저녁과 밤에는 창에 불이 켜진다.
function city(x0, x1, base, max, fill, lit, seed) {
  let out = "", x = x0, i = seed;
  while (x < x1) {
    const w = 16 + random(i) * 20, h = max * (0.38 + random(i + 50) * 0.62);
    out += rect(x.toFixed(1), (base - h).toFixed(1), (w + 0.6).toFixed(1), h.toFixed(1), fill);
    if (random(i + 90) > 0.72) out += rect((x + w / 2 - 1).toFixed(1), (base - h - 12).toFixed(1), 2, 13, fill);
    if (lit) for (let wy = base - h + 7; wy < base - 6; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7)
      if (random(wx * 3.1 + wy * 1.7) > 0.52) out += rect(wx.toFixed(1), wy.toFixed(1), 3, 4, "#ffd894", 'opacity="0.9"');
    x += w; i++;
  }
  return out;
}

function rainier(x, base, s, fill, snow) {
  const p = (a, b) => `${(x + a * s).toFixed(1)} ${(base - b * s).toFixed(1)}`;
  return path(`M${p(-150, 0)}L${p(-62, 56)}L${p(-26, 92)}Q${p(-8, 104)} ${p(12, 98)}L${p(30, 86)}L${p(70, 50)}L${p(160, 0)}Z`, fill) +
    path(`M${p(-62, 56)}L${p(-26, 92)}Q${p(-8, 104)} ${p(12, 98)}L${p(30, 86)}L${p(70, 50)}L${p(48, 56)}L${p(34, 44)}L${p(18, 62)}L${p(2, 42)}L${p(-14, 60)}L${p(-32, 44)}L${p(-44, 58)}Z`, snow, 'opacity="0.8"');
}

function needle(x, base, s, body, shade, lit) {
  const X = (a) => (x + a * s).toFixed(1), Y = (b) => (base - b * s).toFixed(1);
  return path(`M${X(-34)} ${Y(0)}Q${X(-9)} ${Y(105)} ${X(-15)} ${Y(206)}L${X(-9)} ${Y(206)}Q${X(-3)} ${Y(105)} ${X(-24)} ${Y(0)}Z`, body) +
    path(`M${X(34)} ${Y(0)}Q${X(9)} ${Y(105)} ${X(15)} ${Y(206)}L${X(9)} ${Y(206)}Q${X(3)} ${Y(105)} ${X(24)} ${Y(0)}Z`, body) +
    path(`M${X(-4)} ${Y(0)}L${X(-4)} ${Y(206)}L${X(4)} ${Y(206)}L${X(4)} ${Y(0)}Z`, shade) +
    path(`M${X(-14)} ${Y(92)}L${X(14)} ${Y(92)}L${X(15)} ${Y(100)}L${X(-15)} ${Y(100)}Z`, body) +
    path(`M${X(-18)} ${Y(200)}L${X(18)} ${Y(200)}L${X(50)} ${Y(219)}L${X(-50)} ${Y(219)}Z`, shade) +
    path(`M${X(-58)} ${Y(219)}L${X(58)} ${Y(219)}L${X(52)} ${Y(226)}L${X(-52)} ${Y(226)}Z`, body) +
    path(`M${X(-38)} ${Y(226)}L${X(38)} ${Y(226)}L${X(34)} ${Y(236)}L${X(-34)} ${Y(236)}Z`, lit ? "#ffd894" : shade) +
    path(`M${X(-42)} ${Y(236)}L${X(42)} ${Y(236)}Q${X(14)} ${Y(243)} ${X(7)} ${Y(256)}L${X(-7)} ${Y(256)}Q${X(-14)} ${Y(243)} ${X(-42)} ${Y(236)}Z`, body) +
    path(`M${X(-3)} ${Y(256)}L${X(3)} ${Y(256)}L${X(0.8)} ${Y(300)}L${X(-0.8)} ${Y(300)}Z`, body);
}

function ripples(x0, x1, y0, y1, color, seed) {
  let out = "";
  for (let i = 0; i < 16; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / 16, x = x0 + random(seed + i) * (x1 - x0 - 60);
    out += rect(x.toFixed(1), y.toFixed(1), (18 + random(seed + i + 30) * 50).toFixed(1), 1.6, color, 'opacity="0.35" rx="0.8"');
  }
  return out;
}

function wheel(x, y, r, c, lit) {
  let out = "";
  const line = lit ? "#a9c4ff" : "#ffffff";
  for (let i = 0; i < 21; i++) {
    const a = (i / 21) * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    out += stroke(`M${x} ${y}L${px.toFixed(1)} ${py.toFixed(1)}`, line, 1.1, 'opacity="0.75"');
  }
  out += stroke(`M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}`, line, 3.4);
  out += stroke(`M${x - r * 0.9} ${y}A${r * 0.9} ${r * 0.9} 0 1 1 ${x + r * 0.9} ${y}A${r * 0.9} ${r * 0.9} 0 1 1 ${x - r * 0.9} ${y}`, line, 1.3);
  for (let i = 0; i < 21; i++) {
    const a = (i / 21) * Math.PI * 2, px = x + Math.cos(a) * (r + 1), py = y + Math.sin(a) * (r + 1);
    out += rect((px - r * 0.05).toFixed(1), py.toFixed(1), (r * 0.1).toFixed(1), (r * 0.115).toFixed(1), lit ? (i % 3 ? "#ffd894" : "#ff9db0") : c.near, 'rx="2"');
  }
  return out + circle(x, y, r * 0.09, line);
}

const ART = {
  market(c, lit) {
    let out = city(0, 360, 330, 150, c.mid, lit, 3);
    out += rect(0, 268, 360, 212, "#e9e2d6") + rect(0, 268, 360, 7, "#c9bfb0");
    for (let i = 0; i < 6; i++) out += rect(18 + i * 58, 284, 34, 30, lit ? "#ffd894" : "#7f9cab") + rect(34 + i * 58, 284, 2, 30, "#e9e2d6");
    // 지붕 위 간판
    out += stroke("M86 268L86 172M274 268L274 172M86 268L134 172M274 268L226 172", "#4d5360", 3);
    out += rect(66, 158, 228, 72, "#263a46", 'rx="3"');
    out += `<text x="80" y="189" font-family="Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="0.5" fill="#ff5a57">PUBLIC</text><text x="80" y="219" font-family="Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="0.5" fill="#ff5a57">MARKET</text>`;
    out += circle(256, 194, 30, "#ff5a57") + circle(256, 194, 26, "#fffaf0") + stroke("M256 194L240 194M256 194L256 174", "#263a46", 3) + circle(256, 194, 2.6, "#263a46");
    // 차양
    for (let i = 0; i < 12; i++) out += path(`M${i * 30} 326L${i * 30 + 30} 326L${i * 30 + 30} 358Q${i * 30 + 15} 372 ${i * 30} 358Z`, i % 2 ? "#fffaf0" : "#2d6b62");
    out += rect(0, 372, 360, 108, "#33424d");
    for (let i = 0; i < 5; i++) out += circle(36 + i * 72, 384, 5, "#ffe2a8");
    // 꽃과 과일 상자
    const tones = ["#f2647c", "#f6b53f", "#fff1dc", "#b487d6", "#ef7f45"];
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 15; j++) out += circle((6 + i * 60 + (j % 5) * 11.5 + random(i * 20 + j) * 4).toFixed(1), (412 + Math.floor(j / 5) * 9 + random(i + j * 7) * 4).toFixed(1), 7, j % 4 === 3 ? "#6f9d63" : tones[(i + (j % 2)) % 5]);
      out += rect(2 + i * 60, 436, 56, 44, i % 2 ? "#8a5f42" : "#9c6e4d") + rect(2 + i * 60, 450, 56, 2, "#6d4932");
    }
    return out;
  },
  glass(c, lit) {
    let out = needle(292, 372, 0.86, "#f4f1ea", "#c3cdd2", lit) + rect(0, 366, 360, 114, c.near);
    out += path("M34 400L34 262Q34 116 172 116Q310 116 310 262L310 400Z", "#ffffff", 'opacity="0.3"');
    out += stroke("M34 400L34 262Q34 116 172 116Q310 116 310 262L310 400M80 400L80 250Q82 140 172 116M126 400L126 240Q130 150 172 116M218 400L218 240Q214 150 172 116M264 400L264 250Q262 140 172 116M34 262L310 262M44 206L300 206M34 330L310 330M78 154L266 154", "#ffffff", 2.4);
    // 매달린 유리꽃
    const tones = ["#e8443f", "#f27a2d", "#f9b233", "#d92f63", "#ffd76a"];
    const heads = [[86, 236, 30], [128, 198, 35], [180, 222, 40], [228, 188, 32], [262, 230, 27], [150, 262, 26], [214, 268, 28]];
    heads.forEach(([x, y, r], k) => {
      for (let i = 0; i < 9; i++) {
        const a = (i * 40 + k * 13);
        out += `<ellipse cx="${x}" cy="${y - r * 0.56}" rx="${r * 0.3}" ry="${r * 0.56}" fill="${tones[(k + (i % 3)) % 5]}" opacity="0.86" transform="rotate(${a} ${x} ${y})"/>`;
      }
      out += circle(x, y, r * 0.24, "#fff0c4");
    });
    // 땅에서 솟은 유리 줄기
    for (let i = 0; i < 24; i++) {
      const x = 14 + i * 14.5, h = 56 + random(i + 5) * 84, lean = (random(i + 60) - 0.5) * 34;
      out += path(`M${x - 4} 470Q${x + lean * 0.2} ${470 - h * 0.6} ${x + lean} ${470 - h}Q${x + lean * 0.5 + 5} ${470 - h * 0.5} ${x + 4} 470Z`, ["#7a4fc4", "#3c8fd0", "#4bb4a4", "#a55cc9"][i % 4]);
    }
    for (let i = 0; i < 13; i++) out += circle(i * 30, 474, 22, i % 2 ? "#2f6b4c" : "#3c7f58");
    return out;
  },
  gasworks(c, lit) {
    let out = city(0, 170, 322, 74, c.far, lit, 21) + rect(0, 320, 360, 90, c.water) + ripples(0, 360, 324, 356, "#ffffff", 8);
    out += path("M46 333L74 333L70 340L51 340Z", "#fffaf0") + path("M60 331L60 296L76 329Z", "#fffaf0");
    out += path("M0 392Q90 350 190 362T360 340L360 480L0 480Z", "#7da35f") + path("M0 424Q120 384 230 402T360 384L360 480L0 480Z", "#5f8a4d");
    const tank = (x, y, w, h, a, b) => rect(x, y, w, h, a) + rect(x + w * 0.62, y, w * 0.38, h, b) + `<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${w * 0.13}" fill="${b}"/>` + [0.25, 0.5, 0.75].map((k) => rect(x, y + h * k, w, 2.4, "#5a3830")).join("");
    out += tank(132, 214, 38, 158, "#a8614b", "#87493a") + tank(180, 158, 48, 216, "#b56f51", "#90513d") + tank(240, 188, 42, 182, "#a35c48", "#7e4437") + tank(292, 238, 34, 126, "#b56f51", "#90513d");
    out += stroke("M151 214L151 184L204 184M204 158L204 132L261 132L261 188M282 224L309 224L309 238M170 262L180 262M228 236L240 236M170 318L180 318M228 300L240 300M282 306L292 306", "#6d4034", 6);
    out += stroke("M126 372L126 240M232 372L232 150M288 366L288 216", "#5a3830", 2);
    for (let i = 0; i < 9; i++) out += rect(226, 170 + i * 22, 12, 2, "#5a3830");
    // 연과 사람
    out += path("M70 142L90 164L70 196L50 164Z", "#e65a4f") + path("M70 142L70 196L50 164Z", "#f6b53f") + stroke("M70 196Q56 214 72 228T66 256", "#f6b53f", 2.4) + stroke("M70 170Q96 300 88 414", "#fffaf0", 1);
    out += circle(88, 415, 5.5, "#2b3350") + path("M81 442L83 422L93 422L95 442Z", "#e65a4f") + rect(83, 441, 4, 14, "#2b3350") + rect(89, 441, 4, 14, "#2b3350");
    return out;
  },
  kerry(c, lit) {
    let out = rainier(246, 300, 1.25, c.far, "#ffe3d6") + rect(0, 298, 360, 90, c.water, 'opacity="0.75"') + rect(0, 351, 360, 60, "#4b3f74");
    out += city(120, 360, 330, 128, c.mid, true, 40) + city(0, 360, 352, 66, "#4b3f74", true, 71);
    out += needle(92, 362, 0.78, c.near, "#453d70", true);
    for (let i = 0; i < 15; i++) out += fir(i * 26 - 4, 398, 34 + random(i + 9) * 38, c.near);
    out += path("M0 392Q180 378 360 394L360 480L0 480Z", "#1f1c40");
    out += stroke("M0 412L360 412M0 432L360 432", "#6b5f94", 3);
    for (let i = 0; i < 13; i++) out += rect(8 + i * 29, 410, 3, 38, "#6b5f94");
    // 난간에 기댄 두 사람
    out += circle(232, 372, 9, "#110f28") + path("M218 456L220 394Q232 378 244 394L247 456Z", "#110f28");
    out += circle(262, 378, 8.5, "#110f28") + path("M249 456L251 399Q262 385 273 399L276 456Z", "#110f28") + stroke("M241 402L253 406", "#110f28", 7);
    return out;
  },
  needle(c, lit) {
    let out = rainier(66, 352, 0.8, c.far, "#d9b6cc") + city(0, 360, 392, 116, c.mid, lit, 12) + rect(0, 391, 360, 89, "#232d5c");
    out += needle(186, 420, 1.13, "#f3ecef", "#a9a5c6", lit) + city(0, 130, 424, 72, "#232d5c", lit, 33) + city(248, 360, 424, 84, "#232d5c", lit, 57);
    // 모노레일
    out += rect(0, 410, 360, 6, "#8f97c4");
    for (let i = 0; i < 4; i++) out += rect(38 + i * 96, 414, 8, 50, "#6b74a8");
    out += path("M34 392L132 392Q150 394 154 410L34 410Z", "#e35d6a") + rect(42, 396, 92, 7, "#ffe6ae");
    for (let i = 0; i < 14; i++) out += fir(i * 29 - 6, 480, 34 + random(i + 2) * 28, c.near);
    return out;
  },
  wheel(c, lit) {
    let out = city(0, 360, 372, 150, c.mid, lit, 82) + rect(0, 372, 360, 108, c.water);
    out += stroke("M180 236L140 372M180 236L220 372", lit ? "#7f9be8" : "#ffffff", 5) + wheel(180, 236, 112, c, lit);
    out += rect(54, 364, 252, 10, "#46507f");
    for (let i = 0; i < 12; i++) out += rect(62 + i * 21, 374, 4, 20, "#2c3563");
    out += rect(66, 340, 58, 24, "#2c3563") + rect(72, 346, 46, 10, lit ? "#ffd894" : "#a5b2d8") + path("M60 340L130 340L122 330L68 330Z", "#d64f63");
    // 물에 비친 불빛
    for (let i = 0; i < 34; i++) {
      const y = 398 + random(i + 4) * 76, w = 10 + random(i + 44) * 40, x = 180 + (random(i + 77) - 0.5) * 230 - w / 2;
      out += rect(x.toFixed(1), y.toFixed(1), w.toFixed(1), 2.2, ["#a9c4ff", "#ffd894", "#ff9db0"][i % 3], `opacity="${lit ? 0.6 : 0.3}" rx="1"`);
    }
    return out;
  },
  shore(c) {
    let out = path("M0 316Q70 262 150 292T300 262T380 300L380 340L0 340Z", c.far) + path("M0 332Q90 296 190 318T380 306L380 350L0 350Z", c.mid);
    out += rect(0, 340, 360, 140, c.water) + ripples(0, 360, 348, 440, "#ffffff", 15);
    out += path("M196 371L252 371L244 384L205 384Z", "#fffaf0") + path("M224 368L224 296L256 366Z", "#fffaf0") + path("M219 368L219 308L196 366Z", "#e65a4f");
    [[20, 170], [58, 122], [94, 84], [340, 150], [308, 96]].forEach(([x, h]) => { out += fir(x, 440, h, c.near); });
    return out + path("M0 432Q110 408 200 442T360 424L360 480L0 480Z", c.near);
  }
};

function drawScene(art, slot) {
  const c = LIGHT[slot], id = "sky" + drawCount++, lit = slot >= 4;
  let out = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset="0.45" stop-color="${c.sky[1]}"/><stop offset="0.76" stop-color="${c.sky[2]}"/></linearGradient></defs>` + rect(0, 0, 360, 480, `url(#${id})`);
  if (lit) for (let i = 0; i < (slot === 5 ? 46 : 16); i++) out += circle((random(i + 1) * 360).toFixed(1), (random(i + 200) * 210).toFixed(1), (0.6 + random(i + 300)).toFixed(1), "#ffffff", 'opacity="0.8"');
  if (c.sun) out += circle(c.sun[0], c.sun[1], c.sun[2] * 1.9, c.sun[3], 'opacity="0.25"') + circle(c.sun[0], c.sun[1], c.sun[2], c.sun[3]);
  if (!lit) out += [[40, 96, 90], [206, 60, 120], [120, 150, 70]].map(([x, y, w]) => rect(x, y, w, 9, "#ffffff", 'rx="4.5" opacity="0.4"') + rect(x + 22, y + 13, w * 0.6, 7, "#ffffff", 'rx="3.5" opacity="0.3"')).join("");
  out += (ART[art] || ART.shore)(c, lit);
  return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out}</svg>`;
}

// 맨 위 그림: 왼쪽은 아침, 오른쪽은 밤이다.
function drawPanorama() {
  const stops = (list) => list.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join("");
  const across = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">${stops(list)}</linearGradient>`;
  let out = "<defs>" +
    across("day", [[0, "#cfe0e6"], [0.26, "#c4dfea"], [0.46, "#f7dcae"], [0.62, "#ec9f94"], [0.78, "#5d5795"], [1, "#0f1737"]]) +
    across("hill", [[0, "#a9c1cc"], [0.4, "#b3b4ae"], [0.62, "#a4728d"], [0.8, "#3b3b74"], [1, "#0d1431"]]) +
    across("town", [[0, "#7d9dab"], [0.4, "#8b8d92"], [0.6, "#77527c"], [0.78, "#2c2c60"], [1, "#0a1029"]]) +
    across("sea", [[0, "#9dbcc7"], [0.4, "#cfb795"], [0.62, "#b9727c"], [0.8, "#3a3a73"], [1, "#0a112b"]]) +
    across("wood", [[0, "#3e6170"], [0.45, "#4d5058"], [0.65, "#3b2b50"], [1, "#050817"]]) +
    "</defs>" + rect(0, 0, 1440, 640, "url(#day)");
  for (let i = 0; i < 80; i++) { const x = 1040 + random(i + 3) * 400; out += circle(x.toFixed(1), (random(i + 130) * 300).toFixed(1), (0.7 + random(i + 210)).toFixed(1), "#ffffff", `opacity="${((x - 1000) / 440).toFixed(2)}"`); }
  out += circle(1330, 96, 24, "#f1eeda") + circle(676, 372, 74, "#fff3cf", 'opacity="0.3"') + circle(676, 372, 42, "#fff3cf");
  out += rainier(838, 446, 2.1, "url(#hill)", "#ffe6da") + path("M0 446L0 404Q120 372 260 398T520 392T760 420L760 446Z", "url(#hill)") + path("M1050 446Q1180 396 1300 408T1440 392L1440 446Z", "url(#hill)");
  out += city(560, 1000, 448, 96, "url(#town)", false, 6) + city(860, 1330, 448, 190, "url(#town)", true, 120) + needle(806, 448, 1.02, "#4b3560", "#6b4a78", true);
  out += rect(0, 446, 1440, 194, "url(#sea)") + ripples(0, 1440, 456, 600, "#ffffff", 40) + ripples(500, 900, 452, 560, "#fff0cc", 90) + ripples(900, 1440, 452, 600, "#ffd894", 140);
  out += stroke("M1290 402L1274 450M1290 402L1306 450", "#7f9be8", 3) + wheel(1290, 392, 48, LIGHT[5], true) + rect(1236, 446, 108, 6, "#46507f");
  out += `<g class="ferry">` + path("M300 502L520 502L506 524L316 524Z", "#2d6b62") + rect(318, 484, 186, 18, "#ffffff") + rect(338, 468, 146, 16, "#ffffff") + rect(370, 456, 34, 12, "#ffffff") + rect(424, 446, 18, 22, "#2d6b62");
  for (let i = 0; i < 14; i++) out += rect(327 + i * 12.6, 489, 7, 7, "#33505f");
  for (let i = 0; i < 10; i++) out += rect(346 + i * 13.4, 472, 7, 6, "#33505f");
  out += "</g>";
  for (let i = 0; i < 62; i++) out += fir(i * 24 + random(i) * 12 - 8, 650, 44 + random(i + 71) * 74 + Math.abs(i - 31) * 1.1, "url(#wood)");
  return `<svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice">${out}</svg>`;
}

// ---------- 3. 화면 만들기 ----------
const $ = (id) => document.getElementById(id);

// 입력한 글은 textContent로만 넣어서 코드로 실행되지 않게 한다.
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function makeButton(text, label, onClick) {
  const button = make("button", "", text);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function makeArt(place, className) {
  const box = make("div", className);
  box.innerHTML = drawScene(place.art, place.slot);
  return box;
}

// 추가와 수정이 같은 입력칸을 쓴다.
function fillForm(form, prefix, place, onSave) {
  const field = (key, text, input) => {
    const box = make("div", "field"), label = make("label", "", text);
    input.id = prefix + "-" + key;
    label.htmlFor = input.id;
    box.append(label, input);
    form.append(box);
    return box;
  };
  const name = make("input");
  name.maxLength = 40;
  name.autocomplete = "off";
  name.value = place.name;
  const error = make("p", "error");
  error.id = prefix + "-error";
  error.setAttribute("role", "alert");
  name.setAttribute("aria-describedby", error.id);
  field("name", "여행지 이름", name).append(error);

  const desc = make("input");
  desc.maxLength = 120;
  desc.autocomplete = "off";
  desc.value = place.desc;
  field("desc", "소개", desc);

  const slot = make("select");
  SLOTS.forEach((text, i) => slot.add(new Option(text, i)));
  slot.value = place.slot;
  field("slot", "가기 좋은 시간", slot);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = name.value.trim();
    error.textContent = value ? "" : NAME_MESSAGE;
    if (!value) return name.focus();
    onSave({ name: value, desc: desc.value.trim(), slot: Number(slot.value) });
  });
}

function viewCard(place) {
  const card = make("li", "card"), link = make("a");
  link.href = "#place-" + place.id;
  link.append(makeArt(place, "scene"), make("h3", "", place.name));
  card.append(link, make("p", "when", SLOTS[place.slot]));
  if (place.desc) card.append(make("p", "desc", place.desc));
  const actions = make("div", "actions");
  actions.append(
    makeButton("수정", place.name + " 수정", () => { editingId = place.id; render(); $("edit-name").focus(); }),
    makeButton("삭제", place.name + " 삭제", () => { places = places.filter((p) => p.id !== place.id); render(); })
  );
  card.append(actions);
  return card;
}

function editCard(place) {
  const card = make("li", "card"), form = make("form");
  form.noValidate = true;
  fillForm(form, "edit", place, (value) => { Object.assign(place, value); editingId = null; render(); });
  const actions = make("div", "actions"), save = make("button", "primary", "저장");
  save.type = "submit";
  actions.append(save, makeButton("취소", "수정 취소", () => { editingId = null; render(); }));
  form.append(actions);
  card.append(form);
  return card;
}

function render() {
  const word = $("search").value.trim().toLowerCase();
  const shown = places.filter((p) => p.id === editingId || p.name.toLowerCase().includes(word)).sort((a, b) => a.slot - b.slot);
  $("place-list").replaceChildren(...shown.map((p) => (p.id === editingId ? editCard(p) : viewCard(p))));
  $("empty").textContent = shown.length ? "" : places.length ? "찾는 이름의 여행지가 없습니다." : "아직 여행지가 없습니다. 아래에서 추가해 보세요.";
}

function renderAddForm() {
  const form = $("add-form").cloneNode(false);
  $("add-form").replaceWith(form);
  fillForm(form, "add", { name: "", desc: "", slot: 0 }, (value) => {
    places.push({ id: nextId++, art: "shore", ...value });
    $("search").value = "";
    render();
    renderAddForm();
    $("add-name").focus();
  });
  const save = make("button", "primary", "추가하기");
  save.type = "submit";
  form.append(save);
}

// 주소 끝이 #place-번호면 자세한 페이지를 보여 준다.
let listScroll = 0;
function route() {
  const place = places.find((p) => "#place-" + p.id === location.hash);
  const wasDetail = !$("detail").hidden;
  $("home").hidden = Boolean(place);
  $("detail").hidden = !place;
  document.title = place ? place.name + " | 나의 시애틀" : "나의 시애틀";
  if (!place) { if (wasDetail) window.scrollTo(0, listScroll); return; }

  const body = make("div", "body"), back = make("a", "back", "목록으로 돌아가기"), title = make("h1", "", place.name);
  back.href = "#";
  title.tabIndex = -1;
  body.append(back, make("p", "when", "가기 좋은 시간: " + SLOTS[place.slot]), title, make("p", "", place.long || place.desc || "아직 소개가 없습니다."));
  if (place.care) body.append(make("h2", "", "주의할 점"), make("p", "", place.care));
  $("detail").replaceChildren(makeArt(place, "art"), body);
  window.scrollTo(0, 0);
  title.focus({ preventScroll: true });
}

$("place-list").addEventListener("click", (event) => { if (event.target.closest("a")) listScroll = window.scrollY; });
$("search").addEventListener("input", render);
window.addEventListener("hashchange", route);
$("panorama").innerHTML = drawPanorama();
renderAddForm();
render();
route();
