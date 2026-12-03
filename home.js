/* UnCart home page: the turtle, the flowers and the small demo.
   Nothing on this page saves anything or sends anything anywhere. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  // People who asked their device for less motion get the page without the moving parts.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = window.matchMedia('(min-width: 721px)');

  /* ---------- Small helpers ---------- */

  // Money the way the app writes it: $1,234.50
  const money = (amount) => {
    const [whole, cents] = amount.toFixed(2).split('.');
    return `$${whole.replace(/\B(?=(\d{3})+$)/g, ',')}.${cents}`;
  };

  // The same steady "random" numbers the app uses, so a garden looks the same every time.
  const rand = (index, salt) => {
    const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // Changes some words with a quick fade, so they don't just jump.
  function swapText(el, text) {
    if (calm) {
      el.textContent = text;
      return;
    }
    el.classList.add('swap');
    setTimeout(() => {
      el.textContent = text;
      el.classList.remove('swap');
    }, 170);
  }

  function countTo(el, from, to) {
    if (calm) {
      el.textContent = money(to);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const part = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - part, 3);
      el.textContent = money(from + (to - from) * eased);
      if (part < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const PETALS = ['#FF8FA3', '#FFD86B', '#FFFFFF', '#C9A7FF', '#FF9A4D'];

  function confetti(from) {
    if (calm) return;
    const box = from.getBoundingClientRect();
    const colors = [...PETALS, '#F2C14E', '#7BC96F'];
    for (let i = 0; i < 30; i++) {
      const bit = document.createElement('i');
      bit.className = 'cf';
      bit.style.left = `${box.left + box.width / 2 + window.scrollX}px`;
      bit.style.top = `${box.top + box.height * 0.3 + window.scrollY}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 360)}px`);
      bit.style.setProperty('--dy', `${Math.round(-110 - Math.random() * 190)}px`);
      bit.style.setProperty('--r', `${Math.round(Math.random() * 720 - 360)}deg`);
      bit.style.animationDelay = `${Math.round(Math.random() * 90)}ms`;
      bit.addEventListener('animationend', () => bit.remove());
      document.body.appendChild(bit);
    }
  }

  /* ---------- The turtle, drawn the way the app draws it ---------- */

  const SKIN = 'fill="url(#toteSkin)" stroke="#3F8F45"';
  const limb = (x, y, turn) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="11" ${SKIN} stroke-width="3" transform="rotate(${turn} ${x} ${y})"/>`;
  const bag = (pattern) =>
    '<path d="M-52 0 L52 0 L60 94 Q60 104 50 104 L-50 104 Q-60 104 -60 94 Z" fill="url(#toteBag)" stroke="#C4572E" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M30 2 L50 2 L57 94 Q57 101 50 101 L36 101 Z" fill="#B9461F" opacity="0.16"/>' +
    '<path d="M-46 20 Q-49 56 -51 88" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.32"/>' +
    '<path d="M-52 0 L52 0 L53 13 L-53 13 Z" fill="#E0733A" stroke="#C4572E" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M-46 4.5 L46 4.5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.3"/>' +
    (pattern
      ? '<polygon points="0,36 22,48 22,72 0,84 -22,72 -22,48" fill="url(#toteShell)" stroke="#C4572E" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M0 36 L0 16 M22 48 L50 34 M22 72 L52 88 M0 84 L0 102 M-22 72 L-52 88 M-22 48 L-50 34" fill="none" stroke="#C4572E" stroke-width="2"/>'
      : '');
  const eye = (x, y) =>
    `<g class="eye-open"><circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#3F8F45" stroke-width="1.5"/>` +
    `<g class="pupil"><circle cx="${x + 1}" cy="${y + 2}" r="6.5" fill="#2B2320"/><circle cx="${x + 3.5}" cy="${y - 1}" r="2.6" fill="#fff"/><circle cx="${x - 1.5}" cy="${y + 5}" r="1.2" fill="#fff" opacity="0.8"/></g></g>` +
    `<path class="eye-shut" d="M${x - 8} ${y + 1} Q${x} ${y + 7} ${x + 8} ${y + 1}" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>`;
  const HANDLE = '<path d="M-44 4 C-44 -84 44 -84 44 4" fill="none" stroke="#C4572E" stroke-width="6" stroke-linecap="round"/>';
  const HEAD =
    `<circle cx="0" cy="-28" r="32" ${SKIN} stroke-width="3.5"/>` +
    '<ellipse cx="-13" cy="-49" rx="9" ry="4.5" fill="#fff" opacity="0.3" transform="rotate(-24 -13 -49)"/>' +
    '<ellipse cx="-22" cy="-17" rx="6" ry="3.5" fill="#F7A8B8"/><ellipse cx="22" cy="-17" rx="6" ry="3.5" fill="#F7A8B8"/>';
  const SMILE = '<path d="M-9 -14 Q0 -5 9 -14" fill="none" stroke="#2E6B33" stroke-width="3" stroke-linecap="round"/>';
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.4-8.5-11.2A4.8 4.8 0 0 1 12 7.2a4.8 4.8 0 0 1 8.5 2.6C20.5 15.6 12 21 12 21z" fill="#FF6B8A"/></svg>';

  function turtleMarkup(faceOnly) {
    const limbs = faceOnly
      ? ''
      : limb(-62, 44, -25) +
        `<g class="arm-rest">${limb(62, 44, 25)}</g>` +
        `<g class="arm-wave"><g class="wa">${limb(68, 0, -62)}</g><g class="wb">${limb(68, 10, -32)}</g></g>` +
        limb(-30, 106, 0) +
        limb(30, 106, 0);
    const happy = `<g class="m m-happy">${limbs}${bag(true)}${HEAD}${eye(-12, -32)}${eye(12, -32)}${SMILE}</g>`;
    // The small round pictures next to what the turtle says only show its head.
    if (faceOnly) return `<svg class="t" data-mood="happy" viewBox="-42 -68 84 84" aria-hidden="true">${HANDLE}${happy}</svg>`;

    const celebrate =
      `<g class="m m-celebrate">${limb(-66, 2, 40)}${limb(66, 2, -40)}${limb(-30, 106, -12)}${limb(30, 106, 12)}${bag(true)}${HEAD}` +
      '<path d="M-20 -30 Q-12 -42 -4 -30" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M4 -30 Q12 -42 20 -30" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M-10 -18 Q0 -2 10 -18 Z" fill="#8A2F3A" stroke="#2E6B33" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="-92" cy="-52" r="10" fill="#F2C14E" stroke="#B88A1C" stroke-width="2"/>' +
      '<path d="M88 -62 L88 -44 M79 -53 L97 -53" fill="none" stroke="#F2C14E" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-70 -80 L-70 -68 M-76 -74 L-64 -74" fill="none" stroke="#F2C14E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M104 -16 L104 -6 M99 -11 L109 -11" fill="none" stroke="#F2C14E" stroke-width="3" stroke-linecap="round"/></g>';
    // Tucked into its bag with a clock, the way it waits in the app while something cools off.
    const cooloff =
      `<g class="m m-cooloff"><circle cx="0" cy="2" r="30" ${SKIN} stroke-width="3"/>${eye(-12, -12)}${eye(12, -12)}${bag(false)}` +
      '<ellipse cx="-34" cy="1" rx="10" ry="6" fill="#7BC96F" stroke="#3F8F45" stroke-width="2.5"/><ellipse cx="34" cy="1" rx="10" ry="6" fill="#7BC96F" stroke="#3F8F45" stroke-width="2.5"/>' +
      '<circle cx="0" cy="60" r="24" fill="#FFF6EC" stroke="#C4572E" stroke-width="3"/>' +
      '<path d="M0 60 L11 66" fill="none" stroke="#C4572E" stroke-width="3" stroke-linecap="round"/>' +
      `<path d="M0 60 L0 44" fill="none" stroke="#C4572E" stroke-width="3" stroke-linecap="round">${calm ? '' : '<animateTransform attributeName="transform" type="rotate" from="0 0 60" to="360 0 60" dur="12s" repeatCount="indefinite"/>'}</path>` +
      '<circle cx="0" cy="60" r="2.5" fill="#C4572E"/></g>';
    const zs =
      '<g class="zs" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M38 -52 L48 -52 L38 -40 L48 -40" stroke-width="3"/>' +
      '<path d="M56 -70 L70 -70 L56 -54 L70 -54" stroke-width="3.5"/><path d="M78 -92 L96 -92 L78 -72 L96 -72" stroke-width="4"/></g>';
    return `<svg class="t" data-mood="happy" viewBox="-115 -95 230 230" aria-hidden="true">${HANDLE}${happy}${celebrate}${cooloff}${zs}</svg>`;
  }

  const turtles = [];
  let lastPointer = -1e9;

  // Only turtles that are on screen follow the pointer.
  const onScreen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const turtle = turtles.find((one) => one.host === entry.target);
      if (turtle) turtle.seen = entry.isIntersecting;
    });
  });

  class Turtle {
    constructor(host, options = {}) {
      this.host = host;
      this.base = options.mood || 'happy';
      this.eyeY = options.face ? 0.43 : 0.28;
      this.seen = false;
      host.innerHTML = `<span class="body"><span class="tilt">${turtleMarkup(options.face)}</span></span>${options.face ? '' : `<span class="heart" aria-hidden="true">${HEART}</span>`}`;
      this.svg = $('svg.t', host);
      this.pupils = $$('.pupil', this.svg);
      this.mood(this.base);
      host.addEventListener('animationend', (event) => {
        if (event.animationName === 'squish') host.classList.remove('squish');
        if (event.animationName === 'heart') host.classList.remove('love');
      });
      if (!calm) {
        // It blinks every few seconds, and now and then glances to one side, as it does in the app.
        setInterval(() => {
          this.svg.classList.add('blink');
          setTimeout(() => this.svg.classList.remove('blink'), 150);
        }, 3200 + Math.random() * 1200);
        setInterval(() => {
          if (performance.now() - lastPointer < 2500) return;
          this.look(Math.random() < 0.5 ? -3 : 3, 0);
          setTimeout(() => this.look(0, 0), 1100);
        }, 4700 + Math.random() * 1500);
      }
      turtles.push(this);
      onScreen.observe(host);
    }
    mood(mood) {
      this.svg.dataset.mood = mood;
    }
    look(x, y) {
      const move = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      this.pupils.forEach((pupil) => {
        pupil.style.transform = move;
      });
    }
    wave(ms = 1100) {
      this.svg.classList.add('waving');
      clearTimeout(this.waveTimer);
      this.waveTimer = setTimeout(() => this.svg.classList.remove('waving'), ms);
    }
    replay(name) {
      this.host.classList.remove(name);
      void this.host.offsetWidth;
      this.host.classList.add(name);
    }
    // A tap: a squish, a heart and a wave, as in the app.
    poke() {
      this.replay('squish');
      this.replay('love');
      this.wave(1100);
    }
    celebrate(ms = 4200) {
      this.mood('celebrate');
      this.replay('hop');
      clearTimeout(this.partyTimer);
      this.partyTimer = setTimeout(() => {
        this.mood(this.base);
        this.host.classList.remove('hop');
      }, ms);
    }
  }

  // Its eyes follow the mouse.
  let pointerX = 0;
  let pointerY = 0;
  let following = false;
  function follow() {
    following = false;
    for (const turtle of turtles) {
      if (!turtle.seen) continue;
      const box = turtle.svg.getBoundingClientRect();
      if (!box.width) continue;
      const dx = pointerX - (box.left + box.width / 2);
      const dy = pointerY - (box.top + box.height * turtle.eyeY);
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, far / 160);
      turtle.look((dx / far) * 3 * reach, (dy / far) * 2.2 * reach);
    }
  }
  if (!calm) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        lastPointer = performance.now();
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!following) {
          following = true;
          requestAnimationFrame(follow);
        }
      },
      { passive: true },
    );
  }

  /* ---------- Flowers ---------- */

  function plantEl(index, tree, kind = 'plant') {
    const el = document.createElement('span');
    el.className = kind + (tree ? ' tree' : '');
    el.innerHTML = `<span class="grow"><svg viewBox="-30 -60 60 62" style="color:${PETALS[index % PETALS.length]}"><use href="#${tree ? 'tree' : 'flower'}"/></svg></span>`;
    return el;
  }

  // How high the front hill stands at one spot across the page, as a share of the band of hills (0 is the bottom).
  function hillTop(across) {
    const x = across * 360;
    let t;
    let y;
    if (x <= 220) {
      t = (260 - Math.sqrt(67600 - 80 * (x + 20))) / 40;
      y = 300 - 128 * t + 118 * t * t;
    } else {
      t = (220 - Math.sqrt(48400 - 160 * (x - 220))) / 80;
      y = 290 + 108 * t - 118 * t * t;
    }
    return (340 - y) / 140;
  }

  // Scatters flowers over the front hill of the day and night scenes.
  function meadow(host, count, salt) {
    const spots = [];
    for (let i = 0; i < count; i++) {
      const across = (i + 0.5) / count + ((rand(i, salt) - 0.5) * 0.7) / count;
      spots.push({ i, across, up: hillTop(across) * (0.4 + rand(i, salt + 1) * 0.48), size: 0.95 + rand(i, salt + 2) * 0.75 });
    }
    // The ones further up the hill go in first, so nearer ones overlap them.
    spots
      .sort((a, b) => b.up - a.up)
      .forEach((spot) => {
        const el = plantEl(spot.i, spot.i % 6 === 5);
        el.style.left = `${(spot.across * 100).toFixed(2)}%`;
        el.style.bottom = `calc(var(--band) * ${spot.up.toFixed(3)})`;
        el.style.width = `calc(${Math.round(60 * spot.size)}px * var(--plant, 1))`;
        el.style.setProperty('--d', `${700 + spot.i * 70}ms`);
        host.appendChild(el);
      });
  }

  /* ---------- 1. The opening ---------- */

  const hero = new Turtle($('#heroTurtle'));
  $('#heroTurtle').addEventListener('click', () => hero.poke());
  setTimeout(() => hero.wave(2600), 1800);
  meadow($('#heroMeadow'), 18, 3);

  const HELLO = [
    "Hi! I'm a turtle, so I do everything slowly. Especially shopping.",
    "Hi! Want something? Let's slow down and think it over together.",
    'Tell me about it. No rush, I have all day.',
  ];
  const heroSay = $('#heroSay');
  let hello = 0;
  setInterval(() => {
    if (!hero.seen || document.hidden) return;
    hello = (hello + 1) % HELLO.length;
    swapText(heroSay, HELLO[hello]);
  }, 6500);

  // The phone in the opening turns through the app's screens. The other screens are fetched once the page is up.
  const heroPhone = $('#heroPhone');
  window.addEventListener('load', () => {
    setTimeout(() => {
      ['buy', 'waiting', 'homeShield', 'shield', 'urgeWait', 'garden'].forEach((name) => {
        const img = new Image();
        img.alt = '';
        img.decoding = 'async';
        img.src = `img/s-${name}.jpg`;
        heroPhone.appendChild(img);
      });
      if (calm) return;
      let at = 0;
      setInterval(() => {
        if (!hero.seen || document.hidden) return;
        const imgs = $$('img', heroPhone);
        const next = (at + 1) % imgs.length;
        if (!imgs[next].complete) return;
        imgs[at].classList.remove('on');
        imgs[next].classList.add('on');
        at = next;
      }, 3400);
    }, 1800);
  });

  /* ---------- Scrolling: the top bar, the words that light up, things sliding into place ---------- */

  const nav = $('#nav');
  const lit = $('#lit');
  const words = lit.textContent.trim().split(/\s+/);
  lit.textContent = '';
  words.forEach((word, i) => {
    const span = document.createElement('span');
    span.textContent = word;
    lit.append(span, i < words.length - 1 ? ' ' : '');
  });
  const litWords = $$('span', lit);
  let litCount = -1;
  let scrolling = false;

  function onScroll() {
    scrolling = false;
    nav.classList.toggle('solid', window.scrollY > 24);
    const box = lit.getBoundingClientRect();
    const view = window.innerHeight;
    const part = Math.max(0, Math.min(1, (view * 0.86 - box.top) / (view * 0.41 + box.height / 2)));
    const count = Math.round(part * litWords.length);
    if (count !== litCount) {
      litWords.forEach((span, i) => span.classList.toggle('on', i < count));
      litCount = count;
    }
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!scrolling) {
        scrolling = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', onScroll);
  onScroll();

  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        reveal.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -5% 0px' },
  );
  $$('.rv').forEach((el) => reveal.observe(el));

  /* ---------- 3. The sale tags ---------- */

  const calmTurtle = new Turtle($('#calmTurtle'));
  $('#calmTurtle').addEventListener('click', () => calmTurtle.poke());
  const tagHint = $('#tagHint');
  const tagHintText = tagHint.textContent;
  const tags = $$('#tags .tag');
  let tagsGone = 0;
  tags.forEach((tag) => {
    tag.addEventListener('click', () => {
      if (tag.classList.contains('gone')) return;
      tag.classList.remove('back');
      tag.classList.add('gone');
      tagsGone += 1;
      if (tagsGone < tags.length) return;
      calmTurtle.celebrate(3600);
      swapText(tagHint, "Countdowns are there to rush you. A turtle doesn't rush.");
      tagHint.classList.add('said');
      setTimeout(() => {
        tags.forEach((one) => {
          one.classList.remove('gone');
          one.classList.add('back');
        });
        tagsGone = 0;
        swapText(tagHint, tagHintText);
        tagHint.classList.remove('said');
      }, 6500);
    });
  });

  // The countdown on the sale tag really counts down.
  const count = $('#count');
  let seconds = 599;
  if (!calm) {
    setInterval(() => {
      seconds = seconds > 0 ? seconds - 1 : 599;
      count.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }, 1000);
  }

  /* ---------- 4. See the research ---------- */

  const research = $('#research');
  research.addEventListener('click', () => {
    const open = $('#methods').classList.toggle('sources');
    research.textContent = open ? 'Hide the research' : 'See the research';
    research.setAttribute('aria-expanded', String(open));
  });

  /* ---------- The turtle's face next to what it says ---------- */

  $$('[data-face]').forEach((spot) => {
    const face = document.createElement('span');
    face.className = 'turtle';
    spot.appendChild(face);
    new Turtle(face, { face: true });
  });

  /* ---------- 5. A look around ---------- */

  const tour = $('#tour');
  const steps = $$('.step', tour);
  const shots = $$('#tourPhone img');
  function showStep(index) {
    tour.style.setProperty('--tour-bg', steps[index].dataset.c);
    steps.forEach((step, i) => step.classList.toggle('active', i === index));
    shots.forEach((img, i) => img.classList.toggle('on', i === index));
  }
  // A step is the current one while it crosses the middle of the screen.
  const stepWatch = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) showStep(steps.indexOf(entry.target));
      });
    },
    { rootMargin: '-48% 0px -48% 0px' },
  );
  steps.forEach((step) => stepWatch.observe(step));

  const triggerSay = $('#triggerSay');
  const triggers = $$('#triggers .chip');
  triggers.forEach((chip) => {
    chip.addEventListener('click', () => {
      triggers.forEach((one) => one.setAttribute('aria-pressed', String(one === chip)));
      swapText(triggerSay, chip.dataset.say);
    });
  });

  /* ---------- 6. Try it: ask, wait, let go ---------- */

  const world = $('#world');
  const scene = $('#worldScene');
  const garden = $('#garden');
  const worldSay = $('#worldSay');
  const buddyBox = $('#worldTurtleBox');
  const buddy = new Turtle($('#worldTurtle'));
  $('#worldTurtle').addEventListener('click', () => buddy.poke());

  // The example garden starts where the app's own sample does: four flowers and $120 kept, saving for a trip.
  const GOAL = 500;
  // Where the first flowers stand, measured on the app's 360 by 340 picture. The fifth grows right beside the turtle.
  const SPOTS = [
    [60, 304], [318, 314], [98, 326], [282, 334], [240, 340],
    [26, 300], [124, 340], [340, 334], [30, 334], [300, 298],
  ];
  const planted = new Map();
  let flowers = 4;
  let kept = 120;
  let newest = -1;

  // Puts every plant and the turtle where the app would, for the size the picture is right now.
  function drawGarden() {
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    if (!width) return;
    // The picture is as wide as its frame and sits on the frame's bottom edge.
    const scale = width / 360;
    const px = (x) => x * scale;
    const py = (y) => height - 340 * scale + y * scale;
    for (let i = 0; i < Math.min(flowers, 40); i++) {
      let el = planted.get(i);
      if (!el) {
        el = plantEl(i, i % 6 === 5, 'wplant');
        if (i === newest) el.classList.add('new');
        else el.style.setProperty('--d', `${150 + i * 35}ms`);
        garden.appendChild(el);
        planted.set(i, el);
      }
      // The first ten each get a spot of their own, so a new flower is easy to see. After that they scatter as in the app.
      const spot = SPOTS[i];
      const x = spot ? spot[0] : (i % 2 === 0 ? 38 : 250) + rand(i, 1) * 74;
      const y = spot ? spot[1] : 298 + rand(i, 2) * 36;
      const size = (spot ? 0.92 + rand(i, 3) * 0.36 : 0.8 + rand(i, 3) * 0.5) * scale;
      el.style.left = `${px(x) - 30 * size}px`;
      el.style.top = `${py(y) - 60 * size}px`;
      el.style.width = `${60 * size}px`;
      el.style.zIndex = String(Math.round(y));
    }
    const turtleSize = Math.max(130, Math.min(220, width * 0.44));
    const turtleTop = py(316) - turtleSize * 0.92;
    buddyBox.style.width = `${turtleSize}px`;
    buddyBox.style.left = `${px(180) - turtleSize / 2}px`;
    buddyBox.style.top = `${turtleTop}px`;
    // The speech bubble sits just above the turtle's head, so the sky stays clear.
    worldSay.style.bottom = `${height - turtleTop + 4}px`;
  }
  drawGarden();
  if ('ResizeObserver' in window) new ResizeObserver(drawGarden).observe(scene);
  else window.addEventListener('resize', drawGarden);

  function showGoal() {
    const left = GOAL - kept;
    $('#goalText').textContent = left > 0 ? `A trip: ${money(left)} to go` : 'You reached your goal: A trip!';
    $('#goalBar').style.width = `${Math.min(100, (kept / GOAL) * 100)}%`;
  }

  // On a phone the garden sits above the questions, so it is brought back into view when something happens in it.
  function showWorld() {
    if (!wide.matches) world.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  const formView = $('#formView');
  const listView = $('#listView');
  const advice = $('#advice');
  const what = $('#what');
  const cost = $('#cost');
  const answers = [null, null, null];
  let hours = 24;
  let waiting = null;

  // What the turtle says on the app's own "Should I buy this?" screen.
  function adviceFor() {
    if (answers.some((answer) => answer === null)) return 'Tell me about it. No rush, I have all day.';
    const yes = answers.filter(Boolean).length;
    if (yes === 3) return "That sounds thought through. Let's still wait, so it's you deciding and not the urge.";
    if (yes === 0) return 'Sounds like the urge talking. Let it cool off. It usually passes.';
    return "You're not sure, and that's okay. Time will make it clearer.";
  }

  const pairs = $$('.q .yn');
  pairs.forEach((pair, question) => {
    const [yes, no] = $$('.opt', pair);
    const set = (value) => {
      answers[question] = value;
      yes.setAttribute('aria-pressed', String(value === true));
      no.setAttribute('aria-pressed', String(value === false));
      swapText(advice, adviceFor());
    };
    yes.addEventListener('click', () => set(true));
    no.addEventListener('click', () => set(false));
  });

  const waits = $$('#waits .opt');
  waits.forEach((button) => {
    button.addEventListener('click', () => {
      hours = Number(button.dataset.h);
      waits.forEach((one) => one.setAttribute('aria-pressed', String(one === button)));
    });
  });

  // The app's own wording for how long is left.
  function timeLeft(wait) {
    if (wait > 48) {
      const days = Math.floor(wait / 24);
      const rest = wait % 24;
      return rest > 0 ? `${days} days ${rest}h left` : `${days} days left`;
    }
    return `${wait}h 0m left`;
  }

  $('#addBtn').addEventListener('click', () => {
    const name = what.value.trim().slice(0, 40) || 'New sneakers';
    const typed = parseFloat(cost.value.replace(/[^0-9.]/g, ''));
    const price = Number.isFinite(typed) ? Math.min(9999.99, Math.max(0, Math.round(typed * 100) / 100)) : 89;
    waiting = { name, price };
    // What was typed is only ever put on the page as plain text.
    $('#itName').textContent = name;
    $('#itPrice').textContent = money(price);
    $('#itLeft').textContent = timeLeft(hours);
    formView.hidden = true;
    listView.hidden = false;
    // While something waits, night falls and the turtle tucks in, as on the app's home screen.
    world.classList.add('is-night');
    buddy.base = 'cooloff';
    buddy.mood('cooloff');
    swapText(worldSay, "Shh... I'm waiting it out with you. 1 thing is on your waiting list.");
    showWorld();
  });

  const NEXT = [
    ['Desk lamp', '34.99'],
    ['Jacket', '60.00'],
    ['Headphones', '35.00'],
    ['Candle', '15.00'],
    ['Mug', '10.00'],
    ['New sneakers', '89.00'],
  ];
  let nextUp = 0;

  function decide(letGo) {
    if (!waiting) return;
    const item = waiting;
    waiting = null;
    world.classList.remove('is-night');
    buddy.base = 'happy';
    if (letGo) {
      const before = kept;
      kept += item.price;
      newest = flowers;
      flowers += 1;
      drawGarden();
      countTo($('#keptAmt'), before, kept);
      $('#flowerN').textContent = String(flowers);
      showGoal();
      buddy.celebrate(4200);
      confetti(buddyBox);
      swapText(worldSay, 'You let it go! That took real strength. I am so proud of you.');
    } else {
      buddy.mood('happy');
      swapText(worldSay, "That's okay. No guilt here. We'll take it slow again next time.");
    }
    // The questions start over with another example, ready for the next thing.
    answers.fill(null);
    $$('.q .opt').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    advice.textContent = adviceFor();
    [what.value, cost.value] = NEXT[nextUp % NEXT.length];
    nextUp += 1;
    listView.hidden = true;
    formView.hidden = false;
    showWorld();
  }
  $('#letGo').addEventListener('click', () => decide(true));
  $('#bought').addEventListener('click', () => decide(false));

  const sceneries = $$('#sceneries .chip');
  sceneries.forEach((chip) => {
    chip.addEventListener('click', () => {
      world.dataset.scenery = chip.dataset.s;
      sceneries.forEach((one) => one.setAttribute('aria-pressed', String(one === chip)));
    });
  });

  // Picking a look recolours the whole page, the way it recolours the whole app.
  const SKIES = { forest: '#7CCBFA', ocean: '#A6DDE8', blossom: '#A9D8F7', plum: '#F7C6D9', slate: '#BCCBDA' };
  const looks = $$('#looks .sw');
  looks.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      document.body.dataset.look = swatch.dataset.look;
      looks.forEach((one) => one.setAttribute('aria-pressed', String(one === swatch)));
      $('meta[name="theme-color"]').setAttribute('content', SKIES[swatch.dataset.look]);
    });
  });

  /* ---------- 8. The close: night ---------- */

  const sleepy = new Turtle($('#nightTurtle'), { mood: 'cooloff' });
  sleepy.svg.classList.add('asleep');
  const nightSay = $('#nightSay');
  const nightLine = nightSay.textContent;
  let wakeTimer;
  // A tap wakes it for a moment, then it tucks back in.
  $('#nightTurtle').addEventListener('click', () => {
    sleepy.svg.classList.remove('asleep');
    sleepy.mood('happy');
    sleepy.poke();
    swapText(nightSay, "Hi! Want something? Let's slow down and think it over together.");
    clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => {
      sleepy.mood('cooloff');
      sleepy.svg.classList.add('asleep');
      swapText(nightSay, nightLine);
    }, 4500);
  });
  meadow($('#nightMeadow'), 14, 9);

  const stars = $('#stars');
  for (let i = 0; i < 44; i++) {
    const star = document.createElement('i');
    const size = (2 + rand(i, 5) * 3).toFixed(1);
    star.className = 'star';
    star.style.cssText = `left:${(rand(i, 6) * 100).toFixed(1)}%;top:${(3 + rand(i, 7) * 60).toFixed(1)}%;width:${size}px;height:${size}px;animation-delay:-${(rand(i, 8) * 2.6).toFixed(2)}s`;
    stars.appendChild(star);
  }
})();
