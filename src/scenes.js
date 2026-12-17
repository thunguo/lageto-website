export const messages = [
  '给音乐 App 做一张每周听歌卡片。',
  '能让它更有音乐感吗？',
  '你们一起讨论一下，怎么设计这张卡片？',
  '声波和统计，各做一版。',
];
const answers = [
  '可以展示本周最爱的歌，以及每天听了多久。',
  '把循环最多的歌，画成一条流动的声波。',
  '只看声波，怎么知道听了多久？',
  '把听歌时长按天拆开，一眼就能比较。',
  '我来画声波，Kimi 做统计，Codex 核对。',
];
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const mix = (a, b, k) => a + (b - a) * k;
export function ease(t, a, b) {
  let f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}
export function glide(t, a, b) {
  let f = clamp((t - a) / (b - a));
  return f * f * f * (10 + f * (-15 + 6 * f));
}
const lerpColor = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], t))).join(',') + ')';
const put = (n, s) => {
  if (n.textContent !== s) n.textContent = s;
};
const cls = (n, key, val) => n.classList.toggle(key, !!val);
function toggle(n, alpha) {
  const off = alpha <= 0.001;
  if (n instanceof SVGElement) {
    n.style.display = off ? 'none' : '';
  } else if (n.hidden !== off) n.hidden = off;
  if (!off) n.style.opacity = alpha >= 0.999 ? '1' : alpha;
  const inactive = alpha < 0.62;
  if (n.inert !== inactive) n.inert = inactive;
  return !off;
}
const tx = (x = 0, y = 0, s = 1, r = 0) =>
  'translate3d(' + x + 'px,' + y + 'px,0) scale(' + s + ') rotate(' + r + 'deg)';
function place(n, a = 1, x = 0, y = 0, s = 1, r = 0) {
  if (toggle(n, a)) n.style.transform = tx(x, y, s, r);
}
function bounds(n, x, y, w, h) {
  n.style.left = x + 'px';
  n.style.top = y + 'px';
  if (w != null) n.style.width = w + 'px';
  if (h != null) n.style.height = h + 'px';
}
function artwork(el) {
  const paths = [];
  const ns = 'http://www.w3.org/2000/svg';
  const wave = document.createElementNS(ns, 'svg');
  wave.setAttribute('viewBox', '0 0 460 160');
  wave.setAttribute('preserveAspectRatio', 'none');
  for (let j = 0; j < 27; j++) {
    const p = document.createElementNS(ns, 'path'),
      f = j / 26;
    p.setAttribute('stroke', lerpColor([160, 153, 255], [104, 255, 255], f));
    p.setAttribute('stroke-opacity', 0.39 + 0.36 * Math.abs(2 * f - 1));
    p.setAttribute('stroke-width', j % 8 ? 0.82 : 1.6);
    wave.append(p);
    paths.push(p);
  }
  el.append(wave);
  return (time) => {
    for (let j = 0; j < paths.length; j++) {
      const v = j / 26 - 0.5,
        osc = time * 0.71 + v * 1.4;
      let d =
        'M-20 ' +
        (72 + 46 * Math.sin(osc)) +
        ' C94 ' +
        (137 + 105 * Math.cos(osc * 0.86) + 40 * v) +
        ' 113 ' +
        (4 + 87 * Math.sin(osc * 1.2) + 40 * v) +
        ' 220 ' +
        (64 + 35 * Math.sin(osc * 1.2) + 26 * v);
      d += ' S370 ' + (124 + 98 * Math.cos(osc) + 65 * v) + ' 483 ' + (55 + 97 * Math.cos(osc * 0.9 - 0.8));
      paths[j].setAttribute('d', d);
    }
  };
}
export function director(stage) {
  const nodes = new Map();
  const $ = (sel) => {
    if (!nodes.has(sel)) nodes.set(sel, stage.querySelector(sel));
    return nodes.get(sel);
  };
  const all = (sel) => {
    if (!nodes.has('all' + sel)) nodes.set('all' + sel, [...stage.querySelectorAll(sel)]);
    return nodes.get('all' + sel);
  };
  const animateWave = all('.wave').map(artwork);
  const root = $('#window');
  let W,
    H,
    R,
    C,
    L,
    cw,
    D,
    w,
    h,
    m,
    fit,
    logo,
    buttonTop,
    brandY,
    choice = 0;
  let curve = [];
  const picked = () => choice || 3;
  function fitWindow(viewW, viewH) {
    w = viewW;
    h = viewH;
    m = w / h < 1.03;
    W = m ? 706 : 1320;
    H = m ? 920 : 820;
    R = m ? 186 : 246;
    C = (W + R) / 2;
    cw = m ? 460 : 748;
    L = C - cw / 2;
    D = H - 204;
    fit = Math.min((0.89 * w) / W, (0.79 * h) / H);
    logo = Math.min(w * (m ? 0.728 : 0.345), h * 0.59, 498);
    brandY = h * (h < 520 ? 0.318 : 0.377);
    buttonTop = brandY + 0.18 * logo + Math.min(h * 0.039, 35);
    cls(root, 'compact', m);
    // Logical coordinates are measured on the same client surface from first to last frame.
    const whole = [W / 2, H / 2, fit];
    const lens = (x, y, sw, sh) => [x, y, Math.min(w / sw, h / sh)];
    const home = lens(C, 434, m ? 540 : 1020, m ? 660 : 640);
    const typing = lens(C, m ? 538 : D + 28, m ? 528 : 946, m ? 760 : 534);
    const answer = lens(C, m ? 329 : 305, m ? 555 : 1050, 590);
    const pop = lens(m ? C : L + 294, D - 67, m ? 546 : 940, 615);
    const group = lens(m ? C : L + 336, D - 91, m ? 543 : 910, 705);
    const art = lens(C, m ? 445 : 403, m ? 545 : 1108, m ? 1012 : 820);
    const graph = lens(m ? 353 : 876, m ? 450 : 414, m ? 548 : 976, m ? 1060 : 824);
    const approval = lens(C, m ? 450 : 400, m ? 543 : 930, 750);
    const flow = lens(C, m ? 506 : 517, m ? 536 : 966, 677);
    const copy = (i) => lens(C, 410 + i, m ? 530 : 977, 595);
    curve = [
      [0, ...whole, 0],
      [2.4, ...whole, 0],
      [6, ...whole, -0.65],
      [9.6, ...home, -0.13],
      [12.75, ...lens(C, 470, m ? 517 : 852, 477), 0.04],
      [15.33, ...lens(C + (m ? 0 : 88), m ? 346 : 257, m ? 556 : 964, 561), 0.1],
      [18.77, ...answer, 0],
      [21, ...typing, -0.25],
      [22.56, ...pop, 0],
      [23.71, ...pop, 0],
      [25.46, ...typing, 0.14],
      [26.89, ...typing, 0.07],
      [28.81, ...answer, 0.0],
      [31.42, ...lens(C, m ? 373 : 339, m ? 546 : 931, 602), 0.12],
      [33.65, ...typing, -0.21],
      [35.03, ...typing, -0.1],
      [36.58, ...group, 0.1],
      [38.93, ...group, 0],
      [40.28, ...typing, 0],
      [42.01, ...copy(-128), 0.12],
      [44.05, ...copy(-84), 0.0],
      [46.55, ...copy(-30), -0.12],
      [48.69, ...typing, 0.06],
      [49.22, ...typing, 0],
      [50.21, ...group, -0.07],
      [51.25, ...group, 0],
      [52.21, ...typing, 0],
      [54.25, ...art, -0.2],
      [56.87, ...art, 0.13],
      [59.75, ...art, 0.0],
      [62.35, ...lens(C, m ? 402 : 361, m ? 516 : 858, 668), -0.08],
      [64.04, ...flow, 0],
      [66.91, ...(m ? flow : typing), 0.04],
      [68.7, ...(m ? flow : typing), 0],
      [70.77, ...whole, -0.32],
      [72.94, ...graph, 0.06],
      [74.71, ...graph, 0.03],
      [76.42, ...approval, 0.0],
      [78.87, ...approval, -0.18],
      [80.87, ...graph, 0.14],
      [82.24, ...graph, 0.09],
      [83.53, ...whole, -0.48],
      [85.13, ...approval, 0.18],
      [87.85, ...approval, 0],
      [89.29, ...lens(m ? C - 137 : C - 210, m ? 462 : 427, m ? 392 : 546, 496), -0.11],
      [91.53, ...lens(C, m ? 455 : 402, m ? 573 : 1063, m ? 935 : 730), -0.31],
      [93.35, ...lens(C + (m ? 0 : 62), m ? 501 : 412, m ? 543 : 940, m ? 884 : 719), 0.14],
      [95.58, ...lens(C, H * 0.5, m ? 516 : 706, 634), 0],
      [98, ...whole, 0],
      [100, ...whole, 0],
    ];
  }
  function setChoice(n) {
    choice = n;
  }
  function frame(t, reduced = false) {
    const E = (a, b) => ease(t, a, b),
      G = (a, b) => glide(t, a, b),
      during = (a, b, c, d) => E(a, b) * (1 - E(c, d));
    let i = curve.findIndex((f) => f[0] >= t);
    if (i < 1) i = t === 0 ? 1 : curve.length - 1;
    const a = curve[i - 1],
      b = curve[i],
      k = G(a[0], b[0]),
      get = (j) => mix(a[j], b[j], k);
    let x = get(1),
      y = get(2),
      z = get(3),
      rotate = reduced ? 0 : get(4);
    const into = G(0.26, 5.92),
      exit = G(94.41, 98.41),
      book = Math.max(1 - into, exit);
    const open = E(0.49, 2.08) * (1 - E(95.47, 97.05));
    const night = during(52.55, 53.58, 88.87, 89.85);
    const entering = 1 - into;
    const sx = w / 2 - x * z,
      sy = h / 2 - y * z;
    // Unfold the glass around the logotype. When the product fills the frame,
    // the exact same lettering is still attached to the empty conversation.
    root.style.transformOrigin = x + 'px ' + y + 'px';
    root.style.transform = tx(w / 2 - x, h / 2 - y, z * (1 - 0.21 * entering), rotate);
    root.style.clipPath =
      into < 0.998
        ? 'inset(' + 31 * entering + '% ' + 26 * entering + '% round ' + (24 + 55 * entering) + 'px)'
        : '';
    toggle(root, open);
    const brand = $('#wordmark');
    brand.style.width = logo + 'px';
    const brandScale = mix(((m ? 173 : 218) * z) / Math.max(logo, 1), 1, book);
    const bx = mix(sx + C * z, w / 2, book),
      by = mix(sy + (300 - 74 * G(12.96, 14.24)) * z, brandY, book);
    place(
      brand,
      1 - E(12.82, 13.64) + E(96.74, 98.6),
      bx - (logo * brandScale) / 2,
      by - logo * 0.18 * brandScale,
      brandScale,
    );
    place(
      $('#welcome'),
      1 - E(0.08, 2.15) + E(97.59, 99.65),
      0,
      buttonTop + 26 * E(0, 2) * (1 - E(97.59, 99.65)),
    );
    place($('#dive'), 1 - E(0.04, 1.32), 0, 16 * E(0, 1.32));
    place($('#again'), E(98.19, 99.7));
    place($('#transport'), during(2.03, 3.55, 95.05, 96.43));
    cls(stage, 'dark', night > 0.5);
    cls(root, 'night', night > 0.5);
    const flash = $('#pass');
    const sweep = t < 77 ? (t - 53.09) / 1.22 : (89.36 - t) / 1.29;
    if (toggle(flash, Math.abs(sweep) < 1 ? Math.pow(1 - sweep * sweep, 2) * 0.91 : 0))
      flash.style.transform = 'translateX(' + sweep * 125 + '%) skewX(-9deg) scale(2.4,1.7)';
    const inbox = during(74.82, 75.89, 79.47, 80.53);
    const change = Math.max(inbox, E(83.88, 85.14));
    const wipe = 'inset(0 0 0 ' + 100 * change + '%)';
    const mask = picked(),
      both = mask === 3,
      preview = choice || (t >= 56.9 ? 1 : 0) + (t >= 58.6 ? 2 : 0);
    cls(stage, 'inside', t > 4.8 && t < 95.6);
    // Let the sound of the finished card unfold into the same pair of light bands.
    const unfurl = G(94.93, 96.99),
      split = G(96.33, 98.61);
    if (toggle($('#encore'), during(95.04, 95.89, 97.79, 99.04))) {
      const start = Math.min(430 * z, w * 0.9);
      const band = mix(start, 1.54 * w, unfurl),
        height = mix(start * 0.48, Math.min(w * 0.32, h * 0.37), unfurl);
      const y0 = mix(h * 0.5 - 95 * z, h * 0.49, unfurl);
      bounds($('#encore'), (w - band) / 2, y0 - height / 2, band, height);
      all('#encore .wave').forEach((n, j) => {
        place(n, j === 0 ? 1 : E(96.17, 96.82), 0, (j ? 1 : -1) * split * h * 0.53, 1, -6 - split * 10);
      });
    }
    if (!open) return { book, night };
    const graph = during(68.84, 70.02, 83.95, 85.1);
    const schedule = during(84.02, 85.13, 89.12, 89.75);
    const busy = t < 13 ? 0 : inbox > 0.46 ? 2 : t > 84.45 ? 4 : 1;
    ['.nav0', '#sessionName', '.nav2', '.nav3', '.autoNav'].forEach((sel, n) =>
      cls($(sel), 'selected', n === busy),
    );
    toggle($('#unread'), during(73, 73.69, 79.16, 79.56));
    put($('#pageName'), ['', '每周听歌卡片', '收件箱', '', '自动化'][busy]);
    // Vertical conversation positions move by the distance of each new turn.
    const send = G(12.96, 14.67),
      second = G(26.97, 28.73),
      talk = G(40.25, 41.8),
      down = G(43.32, 46.48);
    const chatY = -(second * 242 + talk * 281 + down * 177);
    const chatOn = toggle($('#chat'), during(12.92, 13.29, 52.39, 53.46));
    if (chatOn) {
      const qt = [13, 27, 40.28, 52.19];
      const yy = [194, 441, 720, 1123];
      qt.forEach((time, j) => {
        let u = G(time, time + 1.48);
        let base = j === 3 ? D - 96 : yy[j] + chatY;
        let yy0 = mix((j === 0 ? 404 : D) + 15, base, u);
        const horiz = m ? (j === 1 ? -185 : -25) : j === 1 ? -415 : -254;
        place(
          $('#q' + j),
          E(time, time + 0.54) *
            (j === 0 ? 1 - E(26.84, 28.16) : j === 1 ? 1 - E(40.2, 41.4) : j === 2 ? 1 - E(43.68, 45.5) : 1),
          horiz * (1 - u),
          yy0,
          0.94 + 0.06 * u,
        );
      });
      const tt = [15.22, 28.69, 41.31, 43.05, 44.91];
      const y0 = [320, 575, 830, 954, 1078];
      tt.forEach((time, j) => {
        const n = $('#r' + j),
          u = E(time, time + 0.64);
        const top = y0[j] + chatY + (j >= 2 ? 36 : 0);
        const words = clamp((t - time - 0.4) / (j < 2 ? 2.04 : 1.22));
        place(
          n,
          u * (j === 0 ? 1 - E(26.84, 28.1) : j === 1 ? 1 - E(40.24, 41.45) : 1),
          0,
          top + 18 * (1 - u),
        );
        put($('#r' + j + ' p'), answers[j].slice(0, Math.round(answers[j].length * words)));
        toggle($('#r' + j + ' .dots'), 1 - E(time + 0.28, time + 0.48));
      });
      place($('#talkTitle'), talk, 0, 803 + chatY);
    }
    const writing = during(2.9, 4.41, 52.4, 53.36) + during(62.48, 63.69, 68.84, 69.72);
    const cy = mix(400, D, send);
    const pop = during(21.13, 21.67, 23.67, 24.26),
      multi = during(35.18, 35.7, 38.94, 39.61),
      parallel = during(49.28, 49.85, 51.14, 51.69);
    if (toggle($('#composer'), writing)) {
      const composer = $('#composer');
      composer.style.transform = tx(L, cy + 41 * (1 - writing));
      let index = t < 19.6 ? 0 : t < 32.18 ? 1 : t < 47.08 ? 2 : t < 61 ? 3 : 4;
      const start = [9.31, 24.31, 32.81, 47.31, 63.5][index],
        fire = [13, 27, 40.26, 52.21, 68.8][index];
      const draft = index === 4 ? '按这版编排工作流，核对后生成卡片。' : messages[index];
      const amount = clamp((t - start) / (index === 1 ? 1.33 : index === 3 ? 1.41 : 2.12));
      const entry = amount > 0 && t <= fire + 0.01;
      const field = $('.draft');
      put(
        $('.draft span'),
        entry
          ? draft.slice(0, Math.max(1, Math.round(draft.length * amount)))
          : t < 13
            ? '想从哪里开始？'
            : t < 23.6
              ? '发消息给 Codex…'
              : t < 40
                ? '发消息给 Claude Code…'
                : t < 53
                  ? '加入讨论…'
                  : '继续这段对话…',
      );
      cls(field, 'placeholder', !entry);
      field.style.opacity = t > fire ? E(fire + 0.18, fire + 0.63) : 1;
      composer.style.setProperty('--border', entry ? '#92adff' : 'var(--edge)');
      composer.style.setProperty('--used', Math.round(15 + (36 * t) / 69) + '%');
      const target = t < 23.66 ? 0 : t < 36.43 || t > 61.5 ? 1 : 2;
      const group = t >= 36.43 && t < 61.5;
      toggle($('#target .team .a0'), t >= 49.88 ? 0 : 1);
      toggle($('#target .team .a2'), t >= 36.77 ? 1 : 0);
      const mode = (t < 38.95 && t > 35) || t >= 51.14 ? '并行' : '讨论';
      ['#target>.a0', '#target>.a1', '#target>.team'].forEach((sel, id) =>
        toggle($(sel), id === target ? 1 : 0),
      );
      put($('#target b'), target === 0 ? 'Codex' : target === 1 ? 'Claude Code' : mode);
      put($('#model span'), group ? '模型' : target ? 'Sonnet · 高' : '默认 · 中');
      cls($('#target'), 'hot', pop + multi + parallel > 0.05);
      cls($('#send'), 'active', entry);
      cls($('#flowButton'), 'hot', t >= 66.93);
      place($('#transfer'), during(23.72, 24.43, 27.13, 27.9), 0, 6 * (1 - E(23.72, 24.43)));
      put($('#binding span'), both ? '融合方案' : mask === 1 ? 'A · 歌曲声波' : 'B · 听歌统计');
      toggle($('#binding'), during(63, 63.92, 68.55, 68.98));
      const menu = pop + multi + parallel;
      if (menu > 0.001) {
        const isGroup = t > 34;
        cls($('#picker'), 'group', isGroup);
        cls($('#multi'), 'selected', isGroup && t >= 35.93);
        for (const row of all('.groupOpt')) row.style.opacity = E(35.93, 36.14);
        for (const j of [0, 1, 2]) {
          const active = !isGroup
            ? t < 23.66
              ? j === 0
              : j === 1
            : t < 46
              ? j === 1 || t > (j === 0 ? 36.29 : 36.77)
              : j !== 0 || t < 49.88;
          cls($('#pick' + j), 'selected', active);
          cls($('#pick' + j), 'hot', j === 1 && pop && t > 22.18);
        }
        let opt = during(37.31, 37.83, 38.98, 39.4) + during(50.35, 50.68, 51.17, 51.67);
        place($('#modes'), opt, -13 * (1 - opt), 0, 0.94 + 0.06 * opt);
        put($('#mode'), mode);
        cls($('#talk'), 'selected', mode === '讨论');
        cls($('#pair'), 'selected', mode === '并行');
      }
      place($('#picker'), menu, 0, 14 * (1 - menu), 0.95 + 0.05 * menu);
    }

    // Two separate layers keep their identities through the merge and land in the graph.
    const fuse = G(60.35, 62.51),
      slide = G(68.84, 70.92);
    const enter = E(52.63, 53.58);
    const compare = $('#compare');
    if (toggle(compare, enter * (1 - E(83.87, 84.92)))) {
      compare.style.clipPath = wipe;
      compare.style.zIndex = slide > 0.01 ? '5' : '2';
      const startY = m ? 186 : 235,
        joinY = m ? 197 : 165;
      place($('.compareHead'), 1 - E(59.99, 61.12), 0, 15 * (1 - enter));
      put($('#compareStatus'), t < 55.79 ? '正在生成…' : '2 份方案');
      for (let j = 0; j < 2; j++) {
        const w0 = m ? 448 : 462,
          h0 = m ? 265 : 375;
        const px = m ? C - 224 : C - 475 + 488 * j,
          py = startY + (m ? j * 281 : 0);
        const fade = E(53.18 + 0.32 * j, 54.33 + 0.32 * j);
        const created = E(54.31 + 0.49 * j, 55.43 + 0.49 * j);
        const a = all('.candidate')[j];
        bounds(a, px, py, w0, h0);
        a.setAttribute('aria-pressed', !!(preview & (1 << j)));
        place(a, fade * (1 - E(60.35, 61.74)), 0, 32 * (1 - fade), 0.956 + 0.044 * fade);
        toggle(all('.candidate>.pulse')[j], 1 - created);
        const bit = mask & (1 << j);
        const startH = m ? 167 : 244;
        const endH = both ? (j ? 135 : 220) : j ? 236 : 248;
        const targetY = joinY + (both ? (j ? 220 : 0) : 55);
        const n = $(j ? '#pairArt .stats' : '#pairArt .cover');
        let y = mix(py + (m ? 55 : 62), targetY, fuse) + 16 * (1 - created);
        let x = mix(px + (w0 - 430) / 2, C - 215, fuse);
        const r = 16 + 9 * fuse,
          flat = both ? 16 * (1 - fuse) : r;
        n.style.borderRadius = (j ? [flat, flat, r, r] : [r, r, flat, flat]).map((x) => x + 'px').join(' ');
        n.style.height = mix(startH, endH, fuse) + 'px';
        const landing = m ? 0 : 0.67;
        const endPos = both
          ? 426 - 355 * landing * 0.5 + (j ? 220 * landing : 0)
          : 426 - endH * landing * 0.5;
        place(
          n,
          created * (bit ? 1 : 1 - E(60.32, 61.16)) * (m ? 1 - slide : 1),
          mix(x, 216 - 215 * landing, slide),
          mix(y, endPos, slide) - 50 * Math.sin(slide * Math.PI),
          mix(1, landing, slide),
        );
      }
      const bothFeel = both ? fuse : 0;
      const stats = $('#pairArt .stats');
      stats.style.background = lerpColor([255, 244, 231], [241, 245, 255], bothFeel);
      stats.style.color = lerpColor([73, 32, 20], [16, 32, 69], bothFeel);
      const statShape = mix(m ? 1 : 0, 1, bothFeel);
      bounds(
        $('#pairArt .bars'),
        mix(29, 217, statShape),
        mix(109, 24, statShape),
        mix(372, 192, statShape),
        mix(91, 69, statShape),
      );
      all('#pairArt .bars i').forEach((n, j) => {
        const v = [0.42, 0.65, 0.39, 0.88, 0.58, 1, 0.66][j];
        n.style.background = lerpColor(
          [255, 193 - 118 * v, 139 - 100 * v],
          [156 - 99 * v, 195 - 98 * v, 255],
          bothFeel,
        );
        n.style.transform = 'scaleY(' + E(54.79 + j * 0.065, 55.77 + j * 0.065) + ')';
      });
      bounds($('#seam'), C - 233, joinY + 220, 466);
      place($('#seam'), both ? Math.sin(fuse * Math.PI) ** 2 : 0);
      const choose = $('#choose');
      bounds(choose, C, m ? 807 : 675);
      put(
        $('#choose span'),
        preview === 1 ? '采用 A' : preview === 2 ? '采用 B' : preview === 3 ? '融合所选方案' : '选择方案',
      );
      choose.disabled = preview === 0;
      toggle($('#choose svg'), preview === 3 ? 1 : 0);
      place(choose, during(54.74, 55.54, 60.34, 60.89));
      const chosen = $('#chosen');
      chosen.style.top = joinY + 392 + 'px';
      put($('#chosen b'), both ? '融合方案' : mask === 1 ? '已采用 A' : '已采用 B');
      put(
        $('#chosen small'),
        both ? 'A 的声波  +  B 的听歌数据' : mask === 1 ? '每周最爱的歌' : '七天听歌时长',
      );
      place(chosen, during(61.78, 62.61, 62.92, 63.59));
    }

    if (toggle($('#workflow'), t < 83.95 ? graph : 1 - change > 0.001 ? 1 : 0)) {
      $('#workflow').style.clipPath = wipe;

      $('#workflow').style.transform = tx(96 * (t < 83.95 ? 1 - graph : 0), 0);
      put($('#thread p'), t > 82 ? '每周听歌卡片已生成。' : '按你选的方案，开始制作周报。');
      put(
        $('.workStatus span'),
        t > 82 ? '数据核对通过' : both ? '已采纳融合方案' : '已采纳方案 ' + (mask === 1 ? 'A' : 'B'),
      );
      const head = $('.graphTitle span');
      put(
        head,
        t > 82
          ? (both ? '3' : '2') + ' 个步骤已完成'
          : both
            ? '2 项并行   ·   1 项验证'
            : '1 项制作   ·   1 项验证',
      );
      cls(head, 'ok', t > 82);
      put($('.root span'), both ? '融合方案' : mask === 1 ? '歌曲声波' : '听歌统计');
      const pan = G(79.98, 81.76);
      $('#network').style.transform = tx(
        (m ? 0 : 18) * (1 - pan) - (m ? 0 : 20) * pan,
        m ? 45 : 0,
        1 + 0.036 * Math.sin(Math.PI * pan),
      );
      bounds($('.root'), m ? 319 : 6, m ? -64 : 176);
      place($('.root'), E(69.58, 70.63));
      const left = 289,
        right = 571,
        split = both ? 112 : 0;
      [1, 2, 0].forEach((id, j) => {
        const n = all('.node')[j],
          active = j === 2 || !!(mask & (1 << j));
        if (m) bounds(n, j === 2 ? 289.5 : 289.5 + (both ? (j ? 124 : -124) : 0), j === 2 ? 328 : 98);
        else bounds(n, j === 2 ? right : left, j === 2 ? 139 : 139 + (j ? split : -split));
        const v = E(70.34 + j * 0.7, 71.35 + j * 0.7);
        place(n, active ? v : 0, 0, 23 * (1 - v), 0.88 + 0.12 * v);
        const run = [79.93, 80.19, 81.31][j],
          end = [80.96, 81.21, 82.05][j];
        cls(n, 'done', t >= end);
        cls(n, 'running', t >= run && t < end);
        put(
          all('.node small')[j],
          t >= end ? '已完成' : t >= run ? '执行中' : j === 2 ? '只读' : t >= 73.5 ? '等待审批' : '申请写入',
        );
        n.querySelector('span').style.transform = t >= run && t < end ? 'rotate(' + t * 760 + 'deg)' : '';
      });
      all('#cables g').forEach((g, j) => {
        const active = mask & (1 << j % 2);
        g.style.display = active ? '' : 'none';
        if (!active) return;
        const branch = 210 + (j % 2 ? split : -split);
        const A = j < 2 ? 168 : 510,
          B = j < 2 ? left : right,
          y0 = j < 2 ? 210 : branch,
          y1 = j < 2 ? branch : 210,
          c = (A + B) / 2;
        const mx = 400 + (both ? (j % 2 ? 124 : -124) : 0);
        const v1 = j < 2 ? 400 : mx,
          v2 = j < 2 ? mx : 400,
          ya = j < 2 ? 4 : 240,
          yb = j < 2 ? 98 : 328,
          my = (ya + yb) / 2;
        const d = m
          ? 'M' + v1 + ',' + ya + ' C' + v1 + ',' + my + ' ' + v2 + ',' + my + ' ' + v2 + ',' + yb
          : 'M' + A + ',' + y0 + ' C' + c + ',' + y0 + ' ' + c + ',' + y1 + ' ' + B + ',' + y1;
        const b = E(70.04 + j * 0.48, 70.96 + j * 0.48);
        const k = E(79.6 + j * 0.35, 80.45 + j * 0.35);
        for (let u = 0; u < 2; u++) {
          const path = g.children[u];
          if (path.getAttribute('d') !== d) path.setAttribute('d', d);
          path.style.strokeDasharray = (u ? k : b) + ' 1';
        }
        const dot = g.lastElementChild;
        dot.style.opacity = Math.sin(Math.PI * k);
        const axial = k * (k * (k - 1.5) + 1.5),
          cross = k * k * (3 - 2 * k);
        dot.setAttribute('cx', m ? mix(v1, v2, cross) : mix(A, B, axial));
        dot.setAttribute('cy', m ? mix(ya, yb, axial) : mix(y0, y1, cross));
      });
      put($('#pending span'), (both ? 2 : 1) + ' 项修改待审批');
      place($('#pending'), during(72.71, 73.64, 78.97, 79.52));
      place($('.working'), during(79.3, 80.1, 81.91, 82.33));
      place($('#schedule'), E(81.98, 82.82));
    }
    if (toggle($('#tray'), inbox > 0.001 ? 1 : 0)) {
      $('#tray').style.clipPath = 'inset(0 ' + 100 * (1 - inbox) + '% 0 ' + R + 'px)';
      $('#tray .request').style.transform = tx((1 - inbox) * -224, 0);
      put($('#tray h2'), both ? '允许写入这两个文件吗？' : '允许写入这个文件吗？');
      all('.file').forEach((f, j) => {
        toggle(f, mask & (1 << j) ? 1 : 0);
        cls(all('.permit')[j], 'approved', t >= (j === 0 || !both ? 76.76 : 77.92));
      });
      $('#confirm').disabled = t < (both ? 77.92 : 76.76);
      put($('#confirm'), t > 79.15 ? '已批准' : '确认决定');
    }
    if (toggle($('#automation'), t < 88.85 ? (schedule > 0.001 ? 1 : 0) : 1 - E(88.88, 89.37))) {
      $('#automation').style.clipPath = 'inset(0 ' + 100 * (1 - change) + '% 0 ' + R + 'px)';
      $('#automation .request').style.transform = tx(-234 * (1 - change), 0);
      cls($('.days b'), 'active', t >= 85.4);
      all('.plan strong i').forEach((n, j) => place(n, 1, 0, (j - G(85.73, 86.94)) * 64));
      cls($('#enable'), 'enabled', t >= 87.91);
      put($('#enable'), t >= 87.91 ? '定时任务已启用' : '启用定时任务');
    }
    if (t > 83.75) {
      const hour = G(85.73, 86.94),
        home = G(89.36, 91.42),
        gone = G(93.45, 94.85);
      const scale = mix(m ? 0.72 : 1, m ? 0.63 : 0.82, home);
      const cx = mix(C - (m ? 138 : 199), m ? C : C - 219, home),
        cy = mix(m ? 474 : 419, m ? 205 : 345, home);
      place($('#clock'), E(84.81, 85.34) * (1 - gone), cx - 94 * scale, cy - 94 * scale, scale);
      all('#clock>i').forEach(
        (n, j) => (n.style.transform = 'rotate(' + ((j ? 0 : 240) + hour * (j ? 360 : 30)) + 'deg)'),
      );
      place($('#clock span'), E(87.87, 88.57));
      place($('#result'), during(89.61, 90.82, 93.45, 94.85), cx - 165, m ? cy + 80 : cy + 104);
      const arrive = G(90.45, 92.35),
        depart = G(93.57, 95.61),
        lift = E(95.32, 96.98);
      const sc = mix(0.81, 1, arrive) + depart * 0.11;
      const fx = mix(m ? C : C + 183, C, depart) + 138 * (1 - arrive);
      const fy = mix(m ? 628 : 442, H * 0.5, depart);
      place($('.finished'), arrive * (1 - lift), fx - 215 * sc, fy - 177 * sc, sc, 6 * (1 - arrive));
      put($('.finished>strong'), mask === 2 ? '新的一周，新的听歌记录' : '新的一周，新的单曲');
      toggle($('.finished>strong'), 1 - depart);
      toggle($('.finished .cover'), mask & 1 ? 1 : 0);
      toggle($('.finished .stats'), mask & 2 ? 1 : 0);
      cls($('.finished'), 'solo', !both);
      all('.finished .bars i').forEach((n, j) => {
        n.style.background = lerpColor(
          [134, 178, 254],
          [59, 91, 239],
          [0.57, 0.88, 0.08, 0.45, 0.87, 0.43, 0.97][j],
        );
        n.style.transform = 'scaleY(' + E(91.01 + j * 0.09, 91.96 + j * 0.09) + ')';
      });
    } else for (const sel of ['#clock', '#result', '.finished']) toggle($(sel), 0);
    const cursor = $('#cursor');
    // Follow the exact control, even when the portrait layout reflows.
    const targets = [
      [13, '#send'],
      [21.13, '#target'],
      [23.66, '#pick1'],
      [27, '#send'],
      [35.18, '#target'],
      [35.93, '#multi'],
      [36.29, '#pick0'],
      [36.77, '#pick2'],
      [37.33, '.groupOpt'],
      [38.95, '#talk'],
      [40.26, '#send'],
      [49.28, '#target'],
      [49.88, '#pick0'],
      [50.35, '.groupOpt'],
      [51.14, '#pair'],
      [52.21, '#send'],
      ...(!choice
        ? [
            [56.9, '.candidate[data-choice="1"] .author span'],
            [58.6, '.candidate[data-choice="2"] .author span'],
          ]
        : []),
      [60.34, '#choose'],
      [66.93, '#flowButton'],
      [68.8, '#send'],
      [74.81, '#pending'],
      [76.76, mask === 2 ? '.file:nth-of-type(2) .permit' : '.permit'],
      ...(both ? [[77.92, '.file:nth-of-type(2) .permit']] : []),
      [79.14, '#confirm'],
      [83.98, '#schedule'],
      [85.4, '.days b'],
      [87.91, '#enable'],
    ];
    if (!reduced) point(t, targets, root, cursor, z, $);
    else toggle(cursor, 0);
    return { book, night };
  }
  function loop(time, t) {
    if ((t >= 52.5 && t <= 84.8) || (t > 90 && t < 99.25)) {
      const at = t < 90 ? 0 : 1;
      animateWave[at](time * 0.83 + t * 0.225);
      if (t >= 95) {
        animateWave[2](time * 0.83 + t * 0.225);
        animateWave[3](time * 0.83 + t * 0.225 + 1.75);
      }
      all('.coverLight')[at].style.transform = tx(82 * Math.sin(time * 0.8), 0);
      all('.pulse i').forEach(
        (n, i) =>
          (n.style.transform = 'scaleY(' + (0.31 + 0.67 * Math.pow(Math.sin(time * 6 + i * 0.89), 2)) + ')'),
      );
    }
    if (t > 14 && t < 49)
      all('.dots i').forEach((n, i) => (n.style.transform = tx(0, 3 * Math.sin(time * 9 - i * 1.8))));
  }
  return { fitWindow, frame, loop, setChoice, getChoice: () => choice };
}
function point(t, targets, root, cursor, z, $) {
  // Follow controls in client coordinates, even as the camera moves or reverses.
  const next = targets.findIndex(([at]) => at >= t);
  const from = next < 0 ? targets.at(-1) : targets[next - 1];
  const to = targets[next];
  const since = from ? t - from[0] : Infinity,
    until = to ? to[0] - t : Infinity;
  const off = () => toggle(cursor, 0);
  if (since + until > 1.87 && since > 0.44 && until > 1.24) return off();
  const visible = (step) => step && $(step[1]) && !$(step[1]).closest('[hidden]');
  const join = since + until <= 1.87 && visible(from) && visible(to);
  const current = join ? (since < until ? from : to) : since <= 0.44 && since < until ? from : to;
  if (!visible(current)) return off();
  const r = root.getBoundingClientRect();
  function center(step) {
    const p = $(step[1]).getBoundingClientRect();
    return [(p.left + p.width * 0.61 - r.left) / z, (p.top + p.height * 0.52 - r.top) / z];
  }
  const at = current[0];
  let [x, y] = center(current),
    alpha = 1;
  if (join) {
    const [x0, y0] = center(from),
      [x1, y1] = center(to);
    const d = glide(t, from[0] + 0.09, to[0] - 0.035);
    x = mix(x0, x1, d);
    y = mix(y0, y1, d) - Math.min(22, Math.abs(x0 - x1) * 0.24) * Math.sin(d * Math.PI);
  } else if (t < at) {
    const start = Math.max(at - 1.24, (at + (from?.[0] ?? 0)) * 0.5);
    const d = glide(t, start, at - 0.035);
    alpha = ease(t, start, start + (at - start) * 0.35);
    x += (1 - d) * (x > 760 ? -123 : 115);
    y += (1 - d) * (y > 640 ? -84 : 63) - 22 * Math.sin(d * Math.PI);
  } else alpha = 1 - ease(t, at + 0.09, at + 0.39);
  const size = 1 - 0.23 * Math.exp(-(((at - t) / 0.085) ** 2));
  place(cursor, alpha, x, y, size);
  const click = ease(t, at - 0.01, at + 0.42);
  place($('#cursor i'), click > 0 ? 1 - click : 0, 0, 0, Math.sqrt(click));
}
