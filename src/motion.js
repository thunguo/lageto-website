import { director, clamp, ease, mix } from './scenes';
import { silk } from './silk';
export { messages } from './scenes';
export const chapters = [
  [6, '主页'],
  [12.4, '发起任务'],
  [18.55, 'Codex'],
  [22.96, '接力'],
  [31.2, 'Claude Code'],
  [46.46, '讨论'],
  [56.43, '并行'],
  [62.81, '选择与融合'],
  [74.15, '工作流'],
  [76.29, '收件箱'],
  [87.2, '定时执行'],
  [93.06, '成品'],
];
export const milestones = [
  0, 6, 12.45, 15.2, 18.5, 22.93, 26.74, 31.14, 34.98, 38.66, 40.13, 42.94, 44.84, 46.75, 49.19, 50.94, 52.11,
  56.3, 57.7, 59.72, 62.77, 66.27, 68.5, 74.3, 76.47, 77.75, 78.98, 82.91, 85.34, 87.48, 88.75, 93.21, 100,
];
const clicks = [
  13, 21.13, 23.66, 27, 35.18, 35.93, 36.29, 36.77, 37.33, 38.95, 40.26, 49.28, 49.88, 50.35, 51.14, 52.21,
  56.9, 58.6, 60.34, 66.93, 68.8, 74.81, 76.76, 77.92, 79.14, 83.98, 85.4, 87.91,
];
const chimes = [
  0.28, 6, 15.22, 24, 28.69, 41.31, 43.05, 44.91, 54.36, 55.01, 62.28, 70.32, 71.1, 71.79, 72.72, 79.85,
  81.19, 82.13, 88.07, 90.36, 92.44, 97.33,
];
function audio() {
  let ac,
    last = -1;
  function play(freq = 523, delay = 0, tap = false) {
    if (!ac || ac.state === 'closed') return;
    const at = ac.currentTime + delay;
    if (at - last < 0.045 && !delay) return;
    last = at;
    const osc = ac.createOscillator(),
      amp = ac.createGain();
    const end = at + (tap ? 0.051 : 0.64);
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(tap ? 210 : freq * 0.999, end);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(tap ? 0.068 : 0.053, at + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(at);
    osc.stop(end + 0.01);
  }
  return {
    play,
    toggle() {
      if (ac) {
        ac.close();
        ac = null;
        return false;
      }
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      last = -1;
      ac = new Context();
      ac.resume();
      play();
      play(784, 0.105);
      return true;
    },
  };
}
export function start(stage) {
  const $ = (s) => stage.querySelector(s),
    range = document.getElementById('tour');
  const view = director(stage),
    fx = audio();
  const media = matchMedia('(prefers-reduced-motion:reduce)');
  let active = false,
    dirty = true,
    fit = true,
    now = 0,
    prev = -1,
    raf,
    lastPaint = -100,
    sky = { book: 1, night: 0 },
    chapter = -2,
    ride,
    playing = false,
    span = 1,
    w = 0,
    h = 0,
    tilt = [0, 0],
    goalTilt = [0, 0];
  const cloth = silk($('#silk'), () => {
    dirty = true;
  });
  const chaptersUI = [...stage.querySelectorAll('#track button')];
  function reflow() {
    const ratio = active ? clamp(scrollY / span) : 0;
    w = stage.clientWidth;
    h = stage.clientHeight;
    range.style.height =
      Math.round(Math.max(605, innerHeight) * 15) + document.documentElement.clientHeight + 'px';
    span = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (active && Math.abs(scrollY / span - ratio) > 0.001) scrollTo(0, ratio * span);
    view.fitWindow(w, h);
    cloth.fit(w, h);
    fit = false;
    active = true;
    dirty = true;
  }
  const t = () => 100 * clamp(scrollY / span);
  const nearest = (time) => milestones.reduce((a, b) => (Math.abs(b - time) < Math.abs(a - time) ? b : a));
  const suspendPlay = () => {
    playing = false;
    $('#play').classList.remove('playing');
    $('#play').setAttribute('aria-label', '播放演示');
    $('#play').title = '播放演示';
    $('#play span').textContent = '播放演示';
  };
  function stop() {
    ride = null;
    if (playing) suspendPlay();
  }
  function go(dest, slow = false) {
    stop();
    const target = clamp(dest / 100) * 100;
    if (target === 0) view.setChoice(0);
    dirty = true;
    // Avoid fast-forwarding through unrelated scenes on long chapter jumps.
    if (media.matches || Math.abs(now - target) > 14) {
      scrollTo(0, (target * span) / 100);
      return;
    }
    ride = {
      begin: performance.now(),
      from: now,
      to: target,
      duration: Math.min(
        slow ? 2500 : 1500,
        (slow ? 556 : 315) + Math.abs(now - target) * (slow ? 297 : 112),
      ),
    };
  }
  function advance(sign) {
    const base = ride?.to ?? now;
    const next =
      sign > 0
        ? milestones.find((n) => n > base + 0.13)
        : milestones
            .slice()
            .reverse()
            .find((n) => n < base - 0.13);
    go(next ?? (sign > 0 ? 100 : 0), true);
  }
  const play = $('#play');
  function playPause() {
    if (playing) {
      stop();
      return;
    }
    ride = null;
    if (now > 98.2) {
      view.setChoice(0);
      scrollTo(0, 0);
      now = 0;
      dirty = true;
    }
    playing = true;
    play.classList.add('playing');
    play.title = '暂停演示';
    play.setAttribute('aria-label', '暂停演示');
    $('#play span').textContent = '暂停演示';
  }
  function key(e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
    if (e.key === ' ' && e.target.closest('button')) return;
    if (e.key === 'Escape') stop();
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(100);
    else if (e.key === ' ') playPause();
    else if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) advance(1);
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) advance(-1);
    else return;
    e.preventDefault();
  }
  const actions = {
    dive: () => go(6, true),
    again: () => {
      stop();
      if (media.matches) go(0);
      else playPause();
    },
    play: playPause,
    back: () => advance(-1),
    next: () => advance(1),
    choose: () => go(62.75, true),
    pending: () => go(76.38, true),
    confirm: () => go(82.95, true),
    schedule: () => go(85.35, true),
    enable: () => go(93.22, true),
    audio: () => {
      const state = fx.toggle(),
        button = $('#audio');
      button.setAttribute('aria-pressed', state);
      button.title = state ? '关闭声音' : '开启声音';
      button.setAttribute('aria-label', button.title);
    },
  };
  function click(e) {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const { choice, time } = el.dataset;
    if (choice) {
      stop();
      const before = view.getChoice(),
        val = before ^ Number(choice);
      view.setChoice(val || Number(choice));
      dirty = true;
      fx.play(Number(choice) === 1 ? 587 : 784);
      return;
    }
    if (time) return go(Number(time));
    if (el.classList.contains('permit')) {
      const both = (view.getChoice() || 3) === 3;
      go(both && el === stage.querySelector('.permit') ? 77.75 : 78.98);
    } else actions[el.id]?.();
  }
  function tick(ms) {
    if (fit) reflow();
    const delta = prev < 0 ? 0 : Math.min(88, ms - prev);
    const first = prev < 0,
      old = now;
    let goal = t();
    if (playing) {
      goal = Math.min(100, now + delta / 1000);
      scrollTo(0, (goal * span) / 100);
      if (goal === 100) suspendPlay();
    } else if (ride) {
      const a = clamp((ms - ride.begin) / ride.duration);
      goal = mix(ride.from, ride.to, a * a * (3 - 2 * a));
      scrollTo(0, (goal * span) / 100);
      if (a === 1) ride = null;
    }
    const reduce = media.matches;
    if (reduce && !playing) goal = nearest(goal);
    const gap = goal - now;
    if (first || dirty || Math.abs(gap) > 0.0001) {
      now +=
        gap *
        (first || ride || playing || reduce || Math.abs(gap) > 10 || Math.abs(gap) < 0.003
          ? 1
          : 1 - Math.exp(-delta / 75));
      const display = reduce ? nearest(now) : now;
      sky = view.frame(display, reduce);
      const j = chapters.findLastIndex(([at], i) => display >= (at + (chapters[i - 1]?.[0] ?? 0)) * 0.5);
      if (j !== chapter) {
        chapter = j;
        chaptersUI.forEach((b, i) => b.setAttribute('aria-current', i === j ? 'step' : 'false'));
        putLive(j < 0 ? 'Legato' : chapters[j][1]);
      }
      if (!document.hidden && now > old && now - old < 0.18) {
        if (clicks.some((n) => old < n && now >= n)) fx.play(1240, 0, true);
        const k = chimes.findIndex((n) => old < n && now >= n);
        if (k !== -1) fx.play([523, 659, 784, 880, 988, 784, 659][k % 7]);
      }
    }
    const paint = dirty || (!reduce && ms - lastPaint > 30) || (reduce && now !== old);
    if (paint) {
      tilt = tilt.map((s, i) => mix(s, goalTilt[i], 0.069));
      cloth.paint(reduce ? 0 : ms / 1000 + now * 0.063, sky.night, sky.book, ...tilt);
      view.loop(reduce ? 0 : ms / 1000, reduce ? nearest(now) : now);
      lastPaint = ms;
    }
    dirty = false;
    prev = ms;
    raf = requestAnimationFrame(tick);
  }
  function putLive(s) {
    $('#live').textContent = s;
  }
  const cancel = (e) => {
    if (e.type === 'pointerdown' && e.target.closest('button')) return;
    stop();
  };
  const listeners = [
    [stage, 'click', click],
    [window, 'keydown', key],
    [window, 'wheel', cancel],
    [window, 'pointerdown', cancel],
    [
      window,
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse' && !media.matches)
          goalTilt = [e.clientX / w - 0.5, 0.5 - e.clientY / h];
      },
    ],
    [
      window,
      'resize',
      () => {
        fit = true;
      },
    ],
    [
      media,
      'change',
      () => {
        dirty = true;
      },
    ],
    [
      document,
      'visibilitychange',
      () => {
        if (document.hidden) stop();
        prev = -1;
        dirty = true;
      },
    ],
  ];
  for (const [node, event, fn] of listeners)
    node.addEventListener(event, fn, { passive: event !== 'keydown' });
  tick(performance.now());
  return () => {
    for (const [node, event, fn] of listeners) node.removeEventListener(event, fn);
    cancelAnimationFrame(raf);
  };
}
