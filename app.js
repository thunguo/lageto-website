(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    lerp = (a, b, f) => a + (b - a) * f;
  const ease = (a, b, p) => {
    const x = clamp((p - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const path = (d, cls = '') => '<path d="' + d + '" class="' + cls + '" pathLength="1"/>';
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:620px) and (orientation:portrait)');
  const stage = $('.stage'),
    desk = $('.desk'),
    frame = $('.frame'),
    screen = $('.screen'),
    guide = $('#guide');
  const chapters = [
    ['Solo', '开始', '把想法交给 Codex。', '从你已经在用的 AI 开始。'],
    ['Relay', '接力', '换个 AI，接着聊。', 'Claude Code 带着前文接手。'],
    ['Trio', '讨论', '让它们彼此追问。', '你也可以随时加入讨论。'],
    ['Duo', '并行', '同一份需求，分头做。', '点选一版，或同时选中两版。'],
    ['Blend', '融合', '把喜欢的部分留下。', '声波和统计，合成一张卡片。'],
    ['Flow', '工作流', '让分工变成工作流。', '同步处理，最后交给 Codex 核对。'],
    ['Focus', '收件箱', '只在需要你时停下。', '所有待决定的事，收进一个收件箱。'],
    ['Repeat', '定时', '下周，照样做一次。', '把这张工作流设为定时任务。'],
    ['Finale', '完成', '周一，卡片如约而至。', '下一周的音乐，有了新的模样。'],
  ];
  $('#verses').innerHTML = chapters
    .map(
      ([word, name, text, note]) =>
        '<section class="verse"><h2><span class="sr">' +
        name +
        '</span>' +
        lettering(word) +
        '</h2><p>' +
        text +
        '</p><small>' +
        note +
        '</small></section>',
    )
    .join('');
  const progress = $('#progress');
  const navBtn = (cls, i, label, art = '') =>
    '<button class="' +
    cls +
    '" data-jump="' +
    i +
    '" aria-label="' +
    label +
    '">' +
    art +
    '<span>' +
    label +
    '</span></button>';
  progress.innerHTML =
    navBtn('back', 'back', '上一步', icon('arrow')) +
    chapters.map((c, i) => navBtn('jump', i + 1, c[1])).join('') +
    navBtn('next', 'next', '下一步', icon('arrow'));
  const verses = all('.verse'),
    points = all('.jump');
  let dirtyLight = true;
  const light = createLight($('#light'), () => {
    dirtyLight = true;
  });
  let mask = 3,
    kind = 'ab',
    selected = 0;
  const wavePaths = [];
  function art(type, next = false, merged = false) {
    const tone = merged ? '225,89%,' : '18,100%,';
    let bars = '';
    const heights = [41, 64, 38, 87, 57, 100, 65];
    for (let i = 0; i < 7; i++) {
      const val = heights[(i + (next ? 4 : 0)) % 7];
      bars +=
        '<i style="--pct:' +
        val +
        '%;--tone:hsl(' +
        tone +
        (92 - val * 0.35) +
        '%)">' +
        '一二三四五六日'[i] +
        '</i>';
    }
    const art = document.createElement('span');
    art.className = 'art ' + (type === 'a' ? 'cover' : 'stats');
    art.innerHTML =
      type === 'a'
        ? '<span class="cap">本周单曲循环</span><span class="song">' +
          (next ? '月光漫游' : '深蓝时刻') +
          '</span><span class="count">' +
          (next ? '31' : '26') +
          ' 次</span><span class="eq"><i></i><i></i><i></i><i></i><i></i></span><svg viewBox="0 0 400 130" preserveAspectRatio="none"></svg>'
        : '<span class="cap">本周听歌</span><span class="duration"><b>' +
          (next ? '15' : '12') +
          '</b> 小时 <b>' +
          (next ? '08' : '36') +
          '</b> 分</span><span class="bars">' +
          bars +
          '</span>';
    if (type === 'a') {
      const wave = art.querySelector('svg');
      wave.innerHTML = Array.from(
        { length: 23 },
        (_, i) =>
          '<path stroke="' +
          (i < 12 ? '#adbcff' : '#7dfaff') +
          '" stroke-width="' +
          (i % 8 === 0 ? 1.8 : 0.74) +
          '" opacity="' +
          (0.33 + Math.abs(i - 11) * 0.045) +
          '"/>',
      ).join('');
      wavePaths.push(wave);
    }
    return art;
  }
  function sing(t) {
    const visible = wavePaths.filter(
      (s) => s.isConnected && s.closest('.panel,#album')?.style.visibility !== 'hidden',
    );
    if (!visible.length) return;
    for (let i = 0; i < 23; i++) {
      const f = i / 22 - 0.5;
      let d = '';
      for (let j = 0; j <= 56; j++) {
        const x = j / 56;
        const y =
          74 +
          26 * Math.sin(7.5 * x - t) +
          14 * Math.cos(13 * x + t * 0.53) +
          f * (53 * Math.sin(7 * x + 0.32 * t) + 24 * Math.cos(12 * x - 0.63 * t));
        d += (j ? 'L' : 'M') + (x * 400).toFixed(1) + ' ' + y.toFixed(1);
      }
      for (const wave of visible) wave.children[i].setAttribute('d', d);
    }
  }
  const cards = all('.candidate'),
    album = $('#album'),
    result = $('#result .album');
  const slots = all('.art-slot');
  slots.forEach((slot, i) => slot.append(art(i ? 'b' : 'a')));
  const graph = $('.graph');
  function choose(value) {
    selected = value;
    mask = value || 3;
    kind = ['', 'a', 'b', 'ab'][mask];
    const both = mask === 3,
      solo = mask === 1 ? '声波' : '统计';
    cards.forEach((el, i) => el.setAttribute('aria-pressed', Boolean(selected & (1 << i))));
    $('#accept span').textContent = both ? '融合两版' : mask === 1 ? '采用 A' : '采用 B';
    for (const target of [album, result]) {
      target.dataset.kind = kind;
      target.replaceChildren(...[...kind].map((c) => art(c, target === result, both)));
    }
    for (let i = wavePaths.length - 1; i >= 0; i--)
      if (!wavePaths[i].isConnected) wavePaths.splice(i, 1);
    const caption = both ? '融合' : '采纳';
    verses[4].querySelector('h2').innerHTML =
      '<span class="sr">' + caption + '</span>' + lettering(both ? 'Blend' : 'Pick');
    chapters[4][1] = caption;
    points[4].setAttribute('aria-label', caption);
    points[4].querySelector('span').textContent = caption;
    $('.mix-title').textContent = both
      ? 'A 的声波 ＋ B 的听歌数据'
      : '已选用 ' + (mask === 1 ? 'A · 歌曲声波' : 'B · 听歌统计');
    verses[4].querySelector('small').textContent = both ? chapters[4][3] : '带着这版' + solo + '继续。';
    verses[5].querySelector('small').textContent = both ? chapters[5][3] : '完成后交给 Codex 核对。';
    $('#source-label').textContent = both ? '融合方案' : solo + '方案';
    graph.classList.toggle('single', !both);
    const curves = both
      ? [
          'M0 50 C6 50 2 22 20 22',
          'M0 50 C6 50 2 78 20 78',
          'M33 22 C59 22 46 50 68 50',
          'M33 78 C59 78 46 50 68 50',
        ]
      : ['M0 50H68'];
    $('.cables').innerHTML = curves.map((d) => path(d) + path(d, 'spark')).join('');
    for (const key of 'ab') {
      $('.n' + key).hidden = !kind.includes(key);
      $('[data-file="' + key + '"]').hidden = !kind.includes(key);
    }
    $('.request h3').innerHTML =
      icon('tray') + (both ? '允许写入这两个文件吗？' : '允许写入这个文件吗？');
    $('.pending span').textContent = both ? '2 项修改待审批' : '1 项修改待审批';
    measure();
    dirtyLight = true;
  }
  let ctx,
    volume,
    lastNote = 0;
  const audioBtn = $('#audio');
  function chime(id) {
    if (!ctx || !volume || document.hidden || (media.matches && ctx.state !== 'running')) return;
    const at = ctx.currentTime;
    if (at - lastNote < 0.12 && lastNote) return;
    lastNote = at;
    const base = [330, 370, 415, 494, 554, 659, 494, 440, 370, 494, 330][id];
    [1, 1.5, 2].forEach((k, i) => {
      const oscillator = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = at + 0.085 * i;
      oscillator.frequency.value = base * k;
      oscillator.type = 'sine';
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.056 / (1 + i), t + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      oscillator.connect(gain).connect(volume);
      oscillator.start(t);
      oscillator.stop(t + 1.55);
    });
  }
  audioBtn.onclick = async () => {
    if (volume) {
      volume.gain.setTargetAtTime(0, ctx.currentTime, 0.028);
      volume = null;
    } else {
      try {
        ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        await ctx.resume();
        volume = ctx.createGain();
        volume.connect(ctx.destination);
        chime(current);
      } catch {
        $('#audio-label').textContent = '声音不可用';
        audioBtn.disabled = true;
        return;
      }
    }
    audioBtn.setAttribute('aria-pressed', !!volume);
    $('#audio-label').textContent = volume ? '关闭声音' : '开启声音';
  };
  // Chapter numbers are positions on a continuous, reversible timeline, never page snaps.
  let p = 0,
    current = -1,
    step = 1,
    ride = null,
    dirty = true,
    geometry = [],
    lastFrame = 0;
  const el = Object.fromEntries(
    [
      '.brand',
      '.finish',
      '#open-story',
      '#replay',
      '.stage-grid',
      '.session',
      '.composer',
      '.chooser',
      '.history',
      '.handoff',
      '.discussion',
      '#compare',
      '#accept',
      '#mix',
      '.inbox',
      '.schedule',
      '#result',
      '#typing',
      '.pick',
      '.send',
      '#badge',
      '.clock',
      '.pending',
      '#live',
    ].map((s) => [s, $(s)]),
  );
  const history = all('.history>*'),
    talk = all('.discussion>*'),
    nodes = all('.node');
  const slotArts = slots.map((s) => s.firstElementChild),
    bars = all('.art-slot .bars i');
  function measure() {
    const show = el['.stage-grid'];
    const hidden = show.hidden;
    show.hidden = false;
    // No layout reads while animating. Offsets are local to the untransformed stage.
    geometry = slots.map((slot) => {
      let x = 0,
        y = 0;
      for (let e = slot; e && e !== screen; e = e.offsetParent) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      return { x, y, w: slot.offsetWidth, h: slot.offsetHeight };
    });
    show.hidden = hidden;
    dirty = true;
  }
  function layout() {
    const page = document.documentElement,
      ratio = step > 1 ? window.scrollY / step : 0;
    step = Math.max(425, Math.round(innerHeight * 0.91));
    $('#story').style.height = 10 * step + page.clientHeight + 'px';
    if (ratio && Math.abs(window.scrollY / step - ratio) > 0.12) window.scrollTo(0, step * ratio);
    measure();
  }
  function move(node, alpha = 1, x = 0, y = 0, k = 1, r = 0, extra = '') {
    if (alpha <= 0.001) {
      if (node.style.visibility !== 'hidden') {
        node.style.visibility = 'hidden';
        node.style.opacity = '0';
        node.inert = true;
      }
      return;
    }
    node.style.visibility = 'visible';
    node.inert = alpha < 0.52;
    node.style.opacity = Math.min(1, alpha);
    node.style.transform =
      'translate3d(' + x + '%,' + y + '%,0) scale(' + k + ') rotate(' + r + 'deg) ' + extra;
  }
  const mode = [
    '',
    '会话',
    '原文转交',
    '协作讨论',
    '并行比较',
    '方案',
    '工作流',
    '收件箱',
    '自动化',
    '运行记录',
    '',
  ];
  function render(t) {
    const E = (a, b) => ease(a, b, t);
    const id = Math.round(t),
      night = E(3.28, 3.85) * (1 - E(8.32, 8.93));
    const finish = t > 9.35;
    if (id !== current) {
      if (current >= 0) chime(id);
      current = id;
      points.forEach((n, i) => n.setAttribute('aria-current', i + 1 === id ? 'step' : 'false'));
      el['#live'].textContent = chapters[id - 1]?.[1] || 'Legato';
    }
    const dark = night > 0.48;
    frame.classList.toggle('night', dark);
    stage.classList.toggle('dark', dark);
    el['#badge'].textContent = id === 5 ? (mask === 3 ? '融合方案' : '已采纳') : mode[id];
    const start = E(0.085, 0.47),
      end = E(9.61, 9.96),
      door = 1 - start + end;
    el['.finish'].hidden = !finish;
    el['.brand'].classList.toggle('end', finish);
    move(
      el['.brand'],
      door,
      (finish ? 0 : 1) * 12 * start,
      finish ? 6 * (1 - end) : 9 * start,
      finish ? 1.12 - 0.29 * end : 1 - 0.56 * start,
    );
    el['#open-story'].hidden = t > 0.36;
    el['#replay'].hidden = t < 9.64;
    progress.hidden = t <= 0.36 || t >= 9.64;
    const app = E(0.39, 0.85) * (1 - E(9.29, 9.64));
    el['.stage-grid'].hidden = app < 0.001;
    const impact =
      Math.sin(Math.PI * E(9.19, 9.88)) +
      0.49 * Math.sin(Math.PI * E(0.1, 0.75)) +
      Math.sin(Math.PI * E(3.19, 3.86)) +
      0.45 * Math.sin(Math.PI * E(4.25, 5)) +
      0.42 * Math.sin(Math.PI * E(8.28, 8.93));
    sceneLight = [night, door, impact];
    if (!app) return;
    const mobile = innerWidth <= (innerHeight * 9) / 8;
    const offset = Math.sin(t * 1.73),
      reach = E(9.18, 9.82);
    const entry = 1 - E(0.24, 0.96);
    move(
      desk,
      app,
      mobile ? 0 : -28 * (entry + reach),
      mobile ? 14 * entry - 14 * reach : 3 * entry,
      1 - 0.33 * entry + 0.12 * reach + 0.019 * offset,
      media.matches ? 0 : -0.35 * offset,
    );
    frame.style.transform = media.matches
      ? 'none'
      : 'rotateY(' +
        (-2.25 * Math.cos(t * 1.67) - 6 * entry) +
        'deg) rotateX(' +
        (0.86 * offset + 4 * reach) +
        'deg)';
    verses.forEach((node, i) => {
      const n = i + 1,
        d = n - t;
      const visible = id === n;
      if (visible && node.hidden && !media.matches) {
        node.animate(
          [
            { opacity: 0.12, filter: 'blur(5px)', translate: '0 -43%' },
            { opacity: 1, filter: 'blur(0)', translate: '0 -50%' },
          ],
          { duration: 380, easing: 'cubic-bezier(.15,.68,.28,1)' },
        );
      }
      node.hidden = !visible;
      if (visible) node.style.transform = 'translateY(' + d * 4 + '%)';
    });
    const sent = E(1.18, 1.66),
      handover = E(2, 2.17),
      again = E(2.13, 2.26),
      discuss = E(2.42, 2.77);
    move(el['.session'], discuss >= 1 ? 0 : 1, 0, -100 * discuss);
    if (t < 2.83) {
      const typed = '给音乐 App 做一张每周听歌卡片。';
      const text =
        t < 1.31
          ? typed.slice(0, Math.ceil(typed.length * E(0.38, 1)))
          : t < 2.06
            ? '发消息给 Codex…'
            : '还能更有意思吗？';
      if (el['#typing'].textContent !== text) el['#typing'].textContent = text;
      el['#typing'].style.color = t >= 1.31 && t < 2.06 ? 'var(--muted)' : 'var(--text)';
      move(el['.composer'], 1 - again, 0, -(compact.matches ? 63 : 72) * (1 - sent) + 34 * again);
      const show = E(1.56, 1.86) * (1 - E(2.04, 2.23));
      move(el['.chooser'], show, 0, 12 * (1 - show), 0.88 + 0.12 * show);
      move(el['.handoff'], handover * (1 - again));
      const claude = t > 2.06;
      const pick = el['.pick'];
      if (pick.classList.toggle('claude', claude) !== (pick.dataset.picked === 'yes')) {
        pick.innerHTML =
          '<img alt="" src="assets/' +
          (claude ? 'claude' : 'codex-mark') +
          '.svg">' +
          (claude ? 'Claude Code' : 'Codex') +
          icon('chev');
        pick.dataset.picked = claude ? 'yes' : 'no';
      }
      pick.dataset.jump = t < 1.79 ? '2' : '2.28';
      el['.send'].dataset.jump = t < 1.5 ? '1.91' : claude ? '3' : '2.29';
      el['.send'].setAttribute('aria-label', claude ? '发送追问' : '发给 Codex');
      history.forEach((n, i) => {
        const v = [E(1.2, 1.48), E(1.36, 1.62), E(2.11, 2.26), E(2.16, 2.32)][i];
        move(n, v, 0, (1 - v) * 37);
      });
    }
    const pair = E(3.29, 3.71);
    move(el['.discussion'], discuss && pair < 1 ? 1 : 0, 0, 112 * (1 - discuss) - 112 * pair);
    if (t > 2.35 && t < 3.79)
      talk.forEach((n, i) => {
        const v = E(2.41 + 0.096 * i, 2.61 + 0.096 * i);
        move(n, v, 0, 39 * (1 - v));
      });
    const merge = E(4.24, 4.93),
      flow = E(5.22, 5.92),
      inbox = E(6.31, 6.82) * (1 - E(7.19, 7.52)),
      schedule = E(7.66, 7.98),
      done = E(8.28, 8.85);
    const merged = t >= 4.93;
    move(el['#compare'], merged ? 0 : pair, 0, 100 * (1 - pair));
    if (t >= 3.3 && t < 4.95) {
      const { h } = geometry[0];
      const mobileCard = compact.matches;
      const total = screenWidth;
      const destW = total * (mobileCard ? 0.68 : 0.49);
      const destX = (total - destW) / 2,
        destY = total * (mobileCard ? (mask === 3 ? 0.13 : 0.2) : mask === 3 ? 0.081 : 0.13);
      cards.forEach((card, i) => {
        const pr = E(3.29 + i * 0.08, 3.67 + i * 0.09);
        const on = !!(mask & (1 << i)),
          f = on ? merge : 0;
        card.setAttribute('aria-pressed', Boolean((selected || (merge ? 3 : 0)) & (1 << i)));
        const source = geometry[i];
        const both = mask === 3,
          goalY = destY + (i && both ? (destW * 0.626) / 1.24 : 0);
        const goalH = destW * (both ? (i ? 0.374 : 0.63) / 1.24 : 1 / 1.68);
        move(card, pr * (on ? 1 : 1 - merge), 0, 15 * (1 - pr));
        card.style.zIndex = merge && on ? 1 : 0;
        card.style.setProperty('--recede', merge);
        card.classList.toggle('joining', merge > 0.02);
        const art = slotArts[i],
          sx = lerp(1, destW / source.w, f);
        art.style.transformOrigin = 'top left';
        art.style.transform =
          'translate3d(' +
          (destX - source.x) * f +
          'px,' +
          (goalY - source.y) * f +
          'px,0) scale(' +
          sx +
          ')';
        art.style.height = lerp(h, goalH, f) / sx + 'px';
        art.style.borderRadius = both && f > 0.62 ? (i ? '0 0 2cqw 2cqw' : '2cqw 2cqw 0 0') : '1.65cqw';
        art.classList.toggle('tight', !!(i && both && f > 0.4));
      });
      move(el['#accept'], (1 - E(4.2, 4.56)) * pair);
      bars.forEach((bar, i) => bar.style.setProperty('--grow', E(3.58 + i * 0.032, 3.82 + i * 0.028)));
    }
    move(el['#mix'], E(4.77, 5) * (1 - flow));
    const graphShown = E(5.32, 5.74) * (1 - schedule);
    move(graph, inbox >= 1 ? 0 : graphShown, 20 * (1 - flow) + 15 * inbox);
    graph.inert = inbox > 0.4 || graphShown < 0.65;
    graph.classList.toggle('done', t > 7.24);
    if (graphShown) {
      nodes.forEach((n, i) => {
        const f = E(5.34 + i * 0.135, 5.68 + i * 0.125);
        move(n, f, 0, 19 * (1 - f), 0.83 + 0.17 * f);
      });
      const accepted = t > 7.24;
      $('.pending span').textContent = accepted
        ? '已完成，设为定时任务'
        : (mask === 3 ? '2' : '1') + ' 项修改待审批';
      el['.pending'].dataset.jump = accepted ? '8' : '7';
    }
    const fadeCard = compact.matches ? 1 - E(5.21, 5.58) : 1;
    move(
      album,
      merged ? (1 - inbox) * (1 - schedule) * fadeCard : 0,
      -67.35 * flow,
      9 * flow - 0.65 * Math.sin(flow * Math.PI),
      1 - 0.42 * flow,
    );
    move(el['.inbox'], inbox ? 1 : 0, -100 * (1 - inbox));
    move(el['.schedule'], schedule ? 1 - E(8.43, 8.68) : 0, -100 * (1 - schedule), 0, 1 + 0.24 * done);
    if (schedule) {
      const f = E(7.76, 8);
      el['.clock'].style.setProperty('--hour', -120 + 30 * f + 'deg');
      el['.clock'].style.setProperty('--minute', 360 * f + 'deg');
    }
    move(el['#result'], E(8.46, 8.79), 0, 65 * (1 - done), 0.92 + 0.08 * done);
    result.style.transform = 'scale(' + (1 + 0.76 * reach) + ')';
    result.style.setProperty('--grow', E(8.62, 9));
  }
  let screenWidth = 0,
    sceneLight = [0, 1, 0],
    tilt = [0, 0],
    pointer = [0, 0],
    lastLight = -1;
  const scrollTarget = () => clamp(scrollY / (10 * step)) * 10;
  const measureScreen = () => {
    const show = el['.stage-grid'],
      was = show.hidden;
    show.hidden = false;
    screenWidth = screen.clientWidth;
    show.hidden = was;
  };
  function tick(now) {
    if (ride) {
      const l = clamp((now - ride.time) / ride.duration);
      scrollTo(0, lerp(ride.from, ride.dest, l * l * (3 - 2 * l)));
      if (l === 1) ride = null;
    }
    let goal = scrollTarget();
    if (media.matches) {
      goal = Math.round(goal);
      if (goal === 2 && scrollTarget() > 2.09) goal = 2.34;
    }
    const delta = goal - p;
    if (Math.abs(delta) > 1e-5 || dirty) {
      p +=
        delta *
        (media.matches || ride || Math.abs(delta) > 1.35 || Math.abs(delta) < 0.0009
          ? 1
          : 1 - Math.exp(-Math.min(now - lastFrame, 100) / 62));
      render(p);
      dirty = false;
    }
    if (lastLight !== p || dirtyLight || (!media.matches && now - lightFrame >= 31)) {
      lightFrame = now;
      const time = media.matches ? 0 : now / 1000;
      tilt = tilt.map((x, i) => x + (pointer[i] - x) * 0.065);
      light(time, p, sceneLight[0], sceneLight[1], tilt, sceneLight[2]);
      if (p > 3.31 && p < 9.81) sing(time * 1.23 + p * 0.55);
      lastLight = p;
      dirtyLight = false;
    }
    lastFrame = now;
    requestAnimationFrame(tick);
  }
  function jump(page) {
    const dest = Math.max(0, Math.min(10, page)) * step;
    if (media.matches) {
      scrollTo(0, page * step);
      return;
    }
    ride = {
      time: performance.now(),
      duration: Math.min(1580, 440 + 345 * Math.abs(page - p)),
      from: scrollY,
      dest,
    };
  }
  const cancel = () => {
    ride = null;
  };
  ['wheel', 'touchstart', 'pointerdown'].forEach((key) =>
    addEventListener(key, cancel, { passive: true }),
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (!media.matches && e.pointerType === 'mouse')
        pointer = [e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight];
    },
    { passive: true },
  );
  document.addEventListener('click', (e) => {
    const control = e.target.closest('button');
    if (control?.hasAttribute('data-guide')) {
      cancel();
      guide.showModal();
    }
    if (control?.classList.contains('dismiss') || e.target === guide) guide.close();
    if (control?.dataset.option) {
      const bit = control.dataset.option === 'a' ? 1 : 2;
      choose(selected ^ bit);
      chime(4);
    }
    const to = control?.dataset.jump;
    if (to) {
      if (to === '0') choose(0);
      jump(to === 'next' ? current + 1 : to === 'back' ? current - 1 : Number(to));
    }
  });
  addEventListener('keydown', (e) => {
    if (guide.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' && document.activeElement.matches('button')) return;
    const forward = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k);
    const back = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k);
    if (!forward && !back && k !== 'Home' && k !== 'End') return;
    e.preventDefault();
    jump(k === 'Home' ? 0 : k === 'End' ? 10 : current + (forward ? 1 : -1));
  });
  let lightFrame = 0;
  const resize = () => {
    layout();
    measureScreen();
    lastLight = -1;
  };
  addEventListener('resize', resize);
  media.addEventListener('change', () => {
    lastLight = -1;
    dirty = true;
  });
  choose(0);
  resize();
  p = scrollTarget();
  requestAnimationFrame(tick);
})();
