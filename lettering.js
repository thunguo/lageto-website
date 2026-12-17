// Original joined lettering. Every shape sits on the same sloping 72-unit baseline.
// The little rising stroke at the end of each form meets the next downstroke.
const lettering = (() => {
  const oval =
    'M25 33 C9 29 -1 43 0 59 C1 76 18 80 28 66 C40 52 37 34 25 33Z M23 36 C31 37 27 61 19 68 C9 77 7 62 11 49 C13 41 17 35 23 36Z';
  const bar = 'M8 17 Q13 12 18 17 Q19 37 13 62 C10 79 24 69 30 51 L33 52 C22 85 -1 79 3 60Z';
  const cross = 'M-3 32 Q12 33 25 31 L25 35 L-3 36Z';
  const glyphs = {
    P: [
      47,
      'M-5 16 C3 -5 50 -5 49 18 Q48 45 17 44 L11 72 Q5 76 1 71 Q8 41 10 10 Q3 11 -1 22 Z M21 6 L17 40 C37 40 49 2 21 6Z',
    ],
    k: [
      37,
      'M10 5 L21 1 L11 51 C35 11 51 49 19 55 Q30 84 41 51 L45 52 Q36 92 12 56 L9 73 L-1 75 Z M12 53 Q38 45 29 38 Q22 35 12 53Z',
    ],
    S: [
      48,
      'M46 22 C57 -7 14 -3 6 14 C-4 34 38 47 36 61 C34 78 -1 73 4 54 Q5 50 11 48 Q9 45 4 48 C-18 66 17 83 38 71 C65 51 10 32 16 14 C22 -2 52 1 41 18 Q37 23 46 22Z',
    ],
    R: [
      55,
      'M1 14 C7 -3 53 -4 52 17 Q53 34 28 40 C35 47 39 71 56 71 L55 74 C38 77 30 62 20 41 L21 38 C47 34 51 -1 20 6 Q21 36 12 72 Q6 76 1 71 Q10 40 10 10 Q1 14 5 21 C1 21 -1 18 1 14Z',
    ],
    T: [
      51,
      'M-8 16 C-7 -8 38 8 62 1 C61 11 49 11 35 10 Q34 40 25 63 C20 79 43 65 49 51 L52 52 C39 82 9 82 14 61 Q24 25 24 9 Q-3 5 -4 19Z',
    ],
    D: [
      56,
      'M-3 16 C7 -5 53 -7 55 26 C57 57 39 77 2 73 Q10 36 10 10 Q3 13 0 20Z M21 6 Q20 37 14 69 C46 66 59 -1 21 6Z',
    ],
    B: [
      53,
      'M-4 17 C10 -8 56 -4 49 20 Q46 30 32 35 C62 37 56 77 2 73 Q10 38 10 10 Q3 14 0 21Z M21 6 L18 35 C45 32 47 0 21 6Z M18 39 L13 69 C37 70 57 31 18 39Z',
    ],
    F: [
      44,
      'M-4 21 C-11 -9 38 8 54 1 Q54 12 26 10 Q26 23 24 36 L43 34 L42 40 L23 41 Q20 57 14 72 Q7 76 3 71 Q14 35 15 9 Q-4 8 1 22Z',
    ],
    o: [36, oval + ' M26 39 C31 59 42 48 49 41 L51 44 Q30 67 24 42Z'],
    e: [
      32,
      'M10 57 C50 53 32 21 12 36 C-5 47 -5 78 17 74 Q31 73 39 52 L36 51 C23 77 8 76 10 57Z M11 54 C13 45 17 35 22 36 Q31 47 11 54Z',
    ],
    l: [
      23,
      'M11 50 C38 15 28 -13 12 5 C2 16 -5 65 4 72 Q15 82 29 52 L26 51 C16 72 6 82 11 50 Z M12 43 Q17 2 22 5 Q28 14 12 43Z',
    ],
    a: [39, oval + ' M27 36 L37 33 L31 61 Q27 82 44 51 L47 52 Q36 83 23 72 Q19 68 22 57Z'],
    y: [
      37,
      'M5 35 L15 33 L10 58 C6 84 26 61 29 36 L39 33 L29 79 C23 113 -18 116 1 94 Q6 88 21 80 L25 63 C10 88 -6 73 1 53Z M20 84 C-13 103 13 116 20 84Z M25 78 Q43 65 46 51 L49 52 Q43 72 24 84Z',
    ],
    r: [
      29,
      'M-4 51 Q3 38 4 27 Q15 22 13 35 Q32 32 23 44 Q18 57 23 60 Q27 61 31 51 L34 52 C25 75 5 66 14 40 L8 41 L-2 55Z',
    ],
    i: [
      20,
      'M7 36 L17 33 L11 62 Q8 82 26 51 L28 52 Q19 79 5 73 Q-3 70 2 55Z M11 22 C2 15 19 6 20 15 Q20 22 11 22Z',
    ],
    u: [
      40,
      'M6 36 L16 33 L10 61 C7 82 26 60 29 36 L39 33 L33 62 Q31 82 47 51 L50 52 Q40 80 27 73 Q21 70 24 61 C12 82 -4 77 1 56Z',
    ],
    n: [
      40,
      'M4 35 L14 33 L11 48 C23 25 44 28 36 50 L32 63 Q31 81 46 51 L49 52 Q40 80 26 73 Q20 70 23 58 C39 12 9 48 8 72 L-2 74Z',
    ],
    d: [40, oval + ' M32 5 L43 1 L32 62 Q30 81 47 51 L50 52 Q39 79 26 73 Q20 69 23 59Z'],
    p: [
      39,
      'M5 36 L15 32 L13 43 C39 9 48 64 22 72 Q11 77 12 68 C21 74 33 42 24 39 C12 35 7 83 4 100 L-7 103Z M21 72 Q40 66 44 51 L47 52 Q40 73 19 75Z',
    ],
    c: [31, 'M29 45 C38 27 5 26 0 53 C-6 83 27 80 38 52 L35 51 C17 85 2 70 13 45 Q25 26 23 47Z'],
    s: [
      33,
      'M-3 53 Q8 38 11 28 Q15 26 18 30 C15 43 36 52 24 67 Q-1 86 -3 62 Q-2 59 2 63 C7 79 23 65 12 39 L0 56Z M16 71 Q32 68 38 52 L40 53 Q35 70 16 74Z',
    ],
    w: [
      54,
      'M5 34 L15 33 C5 72 14 90 25 42 L26 34 L35 33 C24 92 50 71 45 35 Q54 27 54 40 Q55 61 61 51 L63 53 Q57 65 50 57 C44 77 23 82 23 62 C15 82 -6 79 5 34Z',
    ],
    t: [27, bar + cross],
  };
  // Work in local path space, keeping the optical padding consistent across chapter lengths.
  return function (word) {
    let pen = 0,
      shapes = '';
    for (const ch of word) {
      const [advance, curve] = glyphs[ch];
      const parts = curve.split(/ (?=M)/);
      // Keep counters with their contours, and render joining strokes separately.
      const counters = ch === 'B' ? 3 : 'DPkleoayd'.includes(ch) ? 2 : 1;
      const strokes = [parts.slice(0, counters).join(' '), ...parts.slice(counters)];
      for (const d of strokes)
        shapes += '<path fill-rule="evenodd" transform="translate(' + pen + ')" d="' + d + '"/>';
      pen += advance;
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -8 ' +
      (pen + 47) +
      ' 119" class="script" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><g transform="translate(20 0) skewX(-14)" fill="currentColor">' +
      shapes +
      '</g></svg>'
    );
  };
})();
