// Reusable animation effects. A celebration (see animations.js) is a list of
// effect layers, e.g. a background plus a "spotlight" plus "confetti".
//
// Each layer is an object with a `type` (a key of EFFECTS) and options.
// Most options are optional; ranges are written as [min, max].

const scene = document.getElementById("scene");
const canvas = document.getElementById("fx");
const ctx = canvas.getContext("2d");

const PARTY_COLORS = [
  "#ff3366",
  "#ffd43b",
  "#38d9a9",
  "#4dabf7",
  "#845ef7",
  "#ff922b",
  "#f06595",
  "#ffffff",
];

const PASTEL_COLORS = [
  "#ff8cc6",
  "#ffd6ec",
  "#ffd43b",
  "#ffffff",
  "#d0a2ff",
  "#f783ac",
  "#a5d8ff",
  "#b2f2bb",
];

const BACKGROUNDS = {
  night: "radial-gradient(circle at 50% 35%, #171a52, #07091f)",
  ocean: "linear-gradient(#35c5ff, #0754a8)",
  lagoon: "linear-gradient(#5ee7df, #8e44ad)",
  dusk: "radial-gradient(circle at 50% 35%, #8a46b0, #2a0f45)",
  meadow: "linear-gradient(#a8e6ff 0%, #c3f0ca 60%, #69c46d 100%)",
  sunset: "linear-gradient(#ffb36b, #ff6f91 55%, #845ec2)",
  candy: "radial-gradient(circle at 50% 35%, #fff0f6, #f783ac)",
  jungle: "linear-gradient(#9be15d, #1e7a3c)",
  storm: "linear-gradient(#5c6b7a, #1f2933)",
  snow: "linear-gradient(#e7f5ff, #74c0fc)",
};

const EMOJI_FONT =
  '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

// ---- Helpers ----

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// A number, or a random number from a [min, max] range.
function range(value) {
  return Array.isArray(value) ? rand(value[0], value[1]) : value;
}

// Create one animated element in the scene.
// `vars` become CSS custom properties: { dur: "2s" } sets --dur.
function spawn(className, text, style = {}, vars = {}) {
  const el = document.createElement("div");
  el.className = `fx-item ${className}`;
  el.textContent = text;
  Object.assign(el.style, style);
  for (const [name, value] of Object.entries(vars)) {
    el.style.setProperty(`--${name}`, value);
  }
  scene.appendChild(el);
  return el;
}

// The icon for item i: in order when `sequence` is set, otherwise random.
function iconFor(o, i) {
  return o.sequence ? o.icons[i % o.icons.length] : pick(o.icons);
}

function drawSparkle(x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawEmoji(icon, x, y, size, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.font = `${size}px ${EMOJI_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(icon, 0, 0);
  ctx.restore();
}

// ---- Canvas loop: canvas effects add a draw function for a while ----

const CANVAS_DURATION = 5200;
let canvasLayers = [];
let rafId = null;

// Height of the effect area. The canvas is sized by CSS, which (unlike
// innerHeight) also covers the bottom of the screen in the installed iPhone
// app; see the display-mode rule in style.css.
let viewHeight = innerHeight;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewHeight = canvas.clientHeight || innerHeight;
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
addEventListener("resize", resizeCanvas);

function addCanvasLayer(draw, duration = CANVAS_DURATION) {
  canvasLayers.push({ draw, start: performance.now(), duration });
  if (!rafId) rafId = requestAnimationFrame(renderCanvas);
}

function renderCanvas(now) {
  ctx.clearRect(0, 0, innerWidth, viewHeight);
  canvasLayers = canvasLayers.filter((l) => now - l.start < l.duration);
  for (const layer of canvasLayers) {
    ctx.save();
    layer.draw(Math.max(0, now - layer.start));
    ctx.restore();
  }
  rafId = canvasLayers.length ? requestAnimationFrame(renderCanvas) : null;
  if (!rafId) ctx.clearRect(0, 0, innerWidth, viewHeight);
}

// Remove everything a celebration added.
function clearEffects() {
  scene.innerHTML = "";
  canvasLayers = [];
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  ctx.clearRect(0, 0, innerWidth, viewHeight);
  document.body.style.background = "";
}

function playCelebration(celebration) {
  for (const layer of celebration.layers) EFFECTS[layer.type](layer);
}

// ---- Shapes for the "form" effect: t in [0, 1) -> point around (0, 0) ----

const SHAPES = {
  circle(t) {
    const a = t * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  },
  heart(t) {
    const a = t * Math.PI * 2;
    const x = (16 * Math.sin(a) ** 3) / 17;
    const y =
      -(
        13 * Math.cos(a) -
        5 * Math.cos(2 * a) -
        2 * Math.cos(3 * a) -
        Math.cos(4 * a)
      ) / 17;
    return [x, y - 0.15];
  },
  star(t) {
    const corner = (k) => {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 0.45 : 1;
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    const pos = t * 10;
    const k = Math.floor(pos);
    const f = pos - k;
    const [x1, y1] = corner(k);
    const [x2, y2] = corner((k + 1) % 10);
    return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + 0.08];
  },
};

// ---- Effects ----

// Emojis flying from a start area to a random offset (burst, rise).
function flyMany(o, defaults) {
  const c = { ...defaults, ...o };
  for (let i = 0; i < c.count; i++) {
    spawn(
      "fly",
      iconFor(c, i),
      {
        left: `${range(c.left)}vw`,
        top: `${range(c.top)}vh`,
        fontSize: `${range(c.size)}px`,
        animationDelay: `${range(c.delay)}s`,
      },
      {
        ex: `${range(c.ex)}vw`,
        ey: `${range(c.ey)}vh`,
        rot: `${range(c.rot)}deg`,
        dur: `${range(c.dur)}s`,
      },
    );
  }
}

const EFFECTS = {
  // { name }: a key of BACKGROUNDS, or any CSS background.
  background(o) {
    document.body.style.background = BACKGROUNDS[o.name] || o.name;
  },

  // Explode outward from the middle.
  burst(o) {
    flyMany(o, {
      count: 42,
      left: 50,
      top: 50,
      ex: [-62, 62],
      ey: [-58, 58],
      rot: [-720, 720],
      size: [32, 80],
      dur: [1.8, 3.8],
      delay: [0, 0.9],
    });
  },

  // Float up from the bottom half.
  rise(o) {
    flyMany(o, {
      count: 30,
      left: [4, 96],
      top: [48, 98],
      ex: [-24, 24],
      ey: [-90, -45],
      rot: [-100, 100],
      size: [34, 82],
      dur: [1.8, 3.4],
      delay: [0, 1.2],
    });
  },

  // Rain down from the top.
  fall(o) {
    const c = { count: 80, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "fall",
        iconFor(c, i),
        {
          left: `${rand(0, 98)}vw`,
          top: `${rand(-45, -5)}vh`,
          animationDelay: `${rand(0, 1.8)}s`,
        },
        { dur: `${rand(2.3, 4.8)}s` },
      );
    }
  },

  // Zoom across the screen in lanes.
  race(o) {
    const c = { count: 14, dur: [1.4, 3.2], ...o };
    const spacing = 84 / c.count;
    for (let i = 0; i < c.count; i++) {
      spawn(
        "race",
        iconFor(c, i),
        { animationDelay: `${rand(0, 1.7)}s` },
        { lane: `${8 + i * spacing}vh`, dur: `${range(c.dur)}s` },
      );
    }
  },

  // Bounce across the screen one after another.
  hop(o) {
    const c = { count: 11, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn("hop", iconFor(c, i), {
        left: `${-25 - i * 9}vw`,
        top: `${rand(22, 48)}vh`,
        animationDelay: `${i * 0.25}s`,
      });
    }
  },

  // Swoop across the sky in a loop.
  loop(o) {
    const c = { count: 12, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn("loop", iconFor(c, i), {
        left: `${-20 - i * 5}vw`,
        top: `${rand(-5, 22)}vh`,
        animationDelay: `${i * 0.22}s`,
      });
    }
  },

  // Swim across on a wavy path.
  swim(o) {
    const c = { count: 28, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "swim",
        iconFor(c, i),
        {
          left: `${rand(-35, -8)}vw`,
          top: "0",
          animationDelay: `${rand(0, 1.8)}s`,
        },
        { y: `${rand(8, 88)}vh`, dur: `${rand(2.5, 5)}s` },
      );
    }
  },

  // Bounce like balls.
  bounce(o) {
    const c = { count: 22, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "bounce",
        iconFor(c, i),
        {
          left: `${rand(-15, 25)}vw`,
          top: `${rand(-10, 15)}vh`,
          animationDelay: `${rand(0, 1.7)}s`,
        },
        { dur: `${rand(1.8, 3.4)}s` },
      );
    }
  },

  // Take off diagonally like rockets.
  launch(o) {
    const c = { count: 14, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn("launch", iconFor(c, i), {
        left: `${rand(-15, 55)}vw`,
        top: `${rand(35, 95)}vh`,
        animationDelay: `${i * 0.22}s`,
      });
    }
  },

  // Colored balloons on strings. { colors }
  balloons(o) {
    const c = { count: 36, colors: PARTY_COLORS, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn("balloon", "", {
        left: `${rand(0, 96)}vw`,
        background: pick(c.colors),
        animationDuration: `${rand(3.1, 5.8)}s`,
        animationDelay: `${rand(0, 1.5)}s`,
      });
    }
  },

  // Soap bubbles. { size: [min, max] in px }
  bubbles(o) {
    const c = { count: 90, size: [18, 90], ...o };
    for (let i = 0; i < c.count; i++) {
      const s = range(c.size);
      spawn("bubble", "", {
        width: `${s}px`,
        height: `${s}px`,
        left: `${rand(-5, 98)}vw`,
        top: `${rand(70, 120)}vh`,
        animationDuration: `${rand(2.2, 5.4)}s`,
        animationDelay: `${rand(0, 1.5)}s`,
      });
    }
  },

  // Spinning star characters. { origin: "center" | "scatter", colors, icons }
  sparkles(o) {
    const c = {
      count: o.origin === "scatter" ? 60 : 90,
      icons: ["★"],
      colors: ["#fff7a8"],
      ...o,
    };
    const scatter = c.origin === "scatter";
    const reach = scatter ? 12 : 55;
    for (let i = 0; i < c.count; i++) {
      spawn(
        "sparkle",
        iconFor(c, i),
        {
          left: scatter ? `${rand(5, 95)}vw` : "50vw",
          top: scatter ? `${rand(10, 80)}vh` : "50vh",
          fontSize: `${rand(scatter ? 16 : 20, scatter ? 40 : 60)}px`,
          color: pick(c.colors),
          animationDelay: `${scatter ? rand(0.3, 2.6) : rand(0, 0.7)}s`,
        },
        {
          dx: `${rand(-reach, reach)}vw`,
          dy: `${rand(-reach, reach)}vh`,
        },
      );
    }
  },

  // Flutter upward like butterflies.
  flutter(o) {
    const c = { count: 30, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "flutter",
        iconFor(c, i),
        {
          left: `${rand(0, 94)}vw`,
          top: "100vh",
          animationDelay: `${rand(0, 1.8)}s`,
        },
        {
          sway: `${rand(6, 16) * (Math.random() < 0.5 ? -1 : 1)}vw`,
          dur: `${rand(3, 5.5)}s`,
        },
      );
    }
  },

  // Circle around the middle.
  twirl(o) {
    const c = { count: 26, ...o };
    const unit = Math.min(innerWidth, viewHeight) / 100;
    for (let i = 0; i < c.count; i++) {
      spawn(
        "twirl",
        iconFor(c, i),
        {
          left: "calc(50vw - 0.5em)",
          top: "calc(50vh - 0.5em)",
          animationDelay: `${rand(0, 1.2)}s`,
        },
        {
          a: `${(360 / c.count) * i}deg`,
          r: `${rand(18, 44) * unit}px`,
          dur: `${rand(2.6, 4)}s`,
        },
      );
    }
  },

  // Wind outward from the middle in a spiral.
  spiral(o) {
    const c = { count: 36, ...o };
    const unit = Math.min(innerWidth, viewHeight) / 100;
    for (let i = 0; i < c.count; i++) {
      spawn(
        "spiral",
        iconFor(c, i),
        {
          left: "calc(50vw - 0.5em)",
          top: "calc(50vh - 0.5em)",
          animationDelay: `${i * 0.06}s`,
        },
        {
          a: `${(720 / c.count) * i}deg`,
          r: `${rand(38, 62) * unit}px`,
          dur: `${rand(2.4, 3.4)}s`,
        },
      );
    }
  },

  // Pop up all over the screen, one after another.
  pop(o) {
    const c = { count: 26, size: [44, 110], ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "pop",
        iconFor(c, i),
        {
          left: `${rand(4, 86)}vw`,
          top: `${rand(10, 80)}vh`,
          fontSize: `${range(c.size)}px`,
          animationDelay: `${rand(0, 3)}s`,
        },
        {
          rot0: `${rand(-90, 90)}deg`,
          rot1: `${rand(-180, 180)}deg`,
          dur: `${rand(1.6, 2.4)}s`,
        },
      );
    }
  },

  // Float down gently while swaying (snow, petals, parachutes).
  drift(o) {
    const c = { count: 45, ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "drift",
        iconFor(c, i),
        {
          left: `${rand(0, 96)}vw`,
          animationDelay: `${rand(0, 2.5)}s`,
        },
        {
          sway: `${rand(3, 9) * (Math.random() < 0.5 ? -1 : 1)}vw`,
          spin: `${rand(-300, 300)}deg`,
          dur: `${rand(3.5, 6)}s`,
        },
      );
    }
  },

  // Rows that slide across together. With `ordered`, the first icon leads
  // the row and the last one repeats behind it (a train and its wagons).
  conveyor(o) {
    const c = { rows: 3, perRow: 6, ...o };
    for (let row = 0; row < c.rows; row++) {
      const toRight = row % 2 === 0;
      const top = 15 + (row * 65) / Math.max(1, c.rows - 1);
      const dur = rand(3.2, 4.4);
      for (let j = 0; j < c.perRow; j++) {
        const fromFront = toRight ? c.perRow - 1 - j : j;
        const icon = c.ordered
          ? c.icons[Math.min(fromFront, c.icons.length - 1)]
          : pick(c.icons);
        spawn(
          "conveyor",
          icon,
          {
            left: `${(j * 100) / c.perRow}vw`,
            top: `${top}vh`,
            animationDelay: `${row * 0.5}s`,
          },
          {
            from: toRight ? "-110vw" : "110vw",
            to: toRight ? "110vw" : "-110vw",
            // Emojis mostly face left, so mirror them when moving right.
            flip: toRight ? -1 : 1,
            dur: `${dur}s`,
          },
        );
      }
    }
  },

  // Grow out of the ground along the bottom.
  sprout(o) {
    const c = { count: 14, size: [50, 110], ...o };
    for (let i = 0; i < c.count; i++) {
      spawn(
        "sprout",
        iconFor(c, i),
        {
          left: `${((i + rand(0.1, 0.7)) * 96) / c.count}vw`,
          top: `${rand(62, 80)}vh`,
          fontSize: `${range(c.size)}px`,
          animationDelay: `${rand(0, 1.5)}s`,
        },
        { dur: `${rand(3, 4.2)}s` },
      );
    }
  },

  // One giant emoji spins into the middle. { icon }
  spotlight(o) {
    spawn("spotlight", o.icon);
  },

  // A row along the bottom doing a stadium wave.
  wave(o) {
    const c = { count: 9, ...o };
    for (let i = 0; i < c.count; i++) {
      const delay = i * 0.12;
      spawn("wave", iconFor(c, i), {
        left: `calc(${((i + 0.5) * 100) / c.count}vw - 0.5em)`,
        top: "72vh",
        animation: `waveJump 0.8s ease-in-out ${delay}s 4, fadeAway 0.6s ease-in ${delay + 3.4}s forwards`,
      });
    }
  },

  // Fly in to form a shape, then scatter. { shape: "heart" | "star" | "circle" }
  form(o) {
    const c = { count: 40, shape: "heart", ...o };
    const radius = Math.min(innerWidth, viewHeight) * 0.36;
    const shape = SHAPES[c.shape];
    for (let i = 0; i < c.count; i++) {
      const [x, y] = shape(i / c.count);
      spawn(
        "form",
        iconFor(c, i),
        {
          left: "calc(50vw - 0.5em)",
          top: "calc(50vh - 0.5em)",
          animationDelay: `${i * 0.02}s`,
        },
        {
          sx: `${rand(-60, 60)}vw`,
          sy: `${rand(-60, 60)}vh`,
          tx: `${x * radius}px`,
          ty: `${y * radius}px`,
          rot: `${rand(-360, 360)}deg`,
          dur: "3.8s",
        },
      );
    }
  },

  // Rush outward from the middle, growing (hyperspace).
  warp(o) {
    const c = { count: 60, ...o };
    const reach = Math.max(innerWidth, viewHeight) * 0.75;
    for (let i = 0; i < c.count; i++) {
      spawn(
        "warp",
        iconFor(c, i),
        { animationDelay: `${rand(0, 3)}s` },
        {
          a: `${rand(0, 360)}deg`,
          r: `${reach}px`,
          dur: `${rand(1.2, 2.2)}s`,
        },
      );
    }
  },

  // ---- Canvas effects ----

  // Fireworks bursts. { colors }
  fireworks(o) {
    const colors = o.colors || PARTY_COLORS;
    const bursts = [];
    for (let b = 0; b < 9; b++) {
      const sparks = [];
      for (let i = 0; i < 46; i++) {
        sparks.push({
          a: (Math.PI * 2 * i) / 46 + rand(-0.08, 0.08),
          speed: rand(55, 175),
          size: rand(2, 5),
        });
      }
      bursts.push({
        cx: rand(innerWidth * 0.1, innerWidth * 0.9),
        cy: rand(viewHeight * 0.12, viewHeight * 0.65),
        delay: b * 430,
        color: pick(colors),
        sparks,
      });
    }
    addCanvasLayer((t) => {
      for (const b of bursts) {
        const age = (t - b.delay) / 1000;
        if (age < 0 || age > 2) continue;
        ctx.globalAlpha = Math.max(0, 1 - age / 2);
        ctx.fillStyle = b.color;
        for (const s of b.sparks) {
          const dist = s.speed * age;
          ctx.beginPath();
          ctx.arc(
            b.cx + Math.cos(s.a) * dist,
            b.cy + Math.sin(s.a) * dist + 55 * age * age,
            s.size,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    });
  },

  // Paper confetti blasting from the middle. { colors }
  confetti(o) {
    const colors = o.colors || PARTY_COLORS;
    const pieces = Array.from({ length: 280 }, () => ({
      vx: rand(-9, 9),
      vy: rand(-15, -5),
      g: rand(0.22, 0.36),
      r: rand(0, Math.PI * 2),
      vr: rand(-0.25, 0.25),
      w: rand(5, 12),
      h: rand(8, 18),
      color: pick(colors),
    }));
    addCanvasLayer((t) => {
      const f = t / 16.7; // frames at 60 fps
      for (const p of pieces) {
        ctx.save();
        ctx.translate(
          innerWidth / 2 + p.vx * f,
          viewHeight * 0.48 + p.vy * f + 0.5 * p.g * f * f,
        );
        ctx.rotate(p.r + p.vr * f);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    });
  },

  // A rainbow drawing itself, with twinkles.
  rainbow() {
    const bands = [
      "#ff5c8a",
      "#ff9f43",
      "#ffd43b",
      "#51cf66",
      "#4dabf7",
      "#845ef7",
    ];
    const cx = innerWidth / 2;
    const cy = viewHeight * 0.95;
    const outer = Math.min(innerWidth * 0.46, viewHeight * 0.85);
    const bandWidth = outer / 14;
    const twinkles = Array.from({ length: 70 }, () => ({
      x: rand(0, innerWidth),
      y: rand(0, viewHeight),
      phase: rand(0, Math.PI * 2),
      size: rand(4, 10),
    }));
    addCanvasLayer((t) => {
      const grow = Math.min(1, t / 1600);
      const fade = t > 4200 ? Math.max(0, 1 - (t - 4200) / 1000) : 1;
      ctx.globalAlpha = fade;
      ctx.lineWidth = bandWidth;
      bands.forEach((color, i) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          outer - i * bandWidth,
          Math.PI,
          Math.PI + Math.PI * grow,
        );
        ctx.stroke();
      });
      ctx.fillStyle = "#fff";
      for (const s of twinkles) {
        ctx.globalAlpha = fade * (0.5 + 0.5 * Math.sin(t / 180 + s.phase));
        drawSparkle(s.x, s.y, s.size);
      }
    });
  },

  // Twinkling glitter drifting down. { colors }
  glitter(o) {
    const colors = o.colors || PASTEL_COLORS;
    const pieces = Array.from({ length: 240 }, () => ({
      x: rand(0, innerWidth),
      y: rand(-viewHeight, 0),
      vy: rand(2.5, 5),
      sway: rand(6, 20),
      phase: rand(0, Math.PI * 2),
      size: rand(3, 8),
      color: pick(colors),
    }));
    addCanvasLayer((t) => {
      const f = t / 16.7;
      for (const p of pieces) {
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t / 150 + p.phase));
        ctx.fillStyle = p.color;
        drawSparkle(
          p.x + Math.sin(t / 400 + p.phase) * p.sway,
          p.y + p.vy * f,
          p.size,
        );
      }
    });
  },

  // Emojis shooting up from the bottom like a fountain. { icons }
  fountain(o) {
    const g = 0.35; // gravity in px per frame²
    const maxSpeed = Math.sqrt(2 * g * viewHeight);
    const drops = Array.from({ length: o.count || 70 }, () => ({
      icon: pick(o.icons),
      born: rand(0, 2600),
      x: innerWidth / 2 + rand(-20, 20),
      vx: rand(-1, 1) * innerWidth * 0.006,
      vy: -rand(0.6, 0.95) * maxSpeed,
      vr: rand(-0.08, 0.08),
      size: rand(28, 60),
    }));
    addCanvasLayer((t) => {
      for (const d of drops) {
        const f = (t - d.born) / 16.7;
        if (f < 0) continue;
        drawEmoji(
          d.icon,
          d.x + d.vx * f,
          viewHeight + 30 + d.vy * f + 0.5 * g * f * f,
          d.size,
          d.vr * f,
        );
      }
    });
  },

  // Emojis exploding from the middle and falling with gravity. { icons }
  explode(o) {
    const g = 0.3;
    const pieces = Array.from({ length: o.count || 60 }, () => ({
      icon: pick(o.icons),
      vx: rand(-10, 10),
      vy: rand(-16, -4),
      vr: rand(-0.12, 0.12),
      size: rand(26, 60),
    }));
    addCanvasLayer((t) => {
      const f = t / 16.7;
      for (const p of pieces) {
        drawEmoji(
          p.icon,
          innerWidth / 2 + p.vx * f,
          viewHeight / 2 + p.vy * f + 0.5 * g * f * f,
          p.size,
          p.vr * f,
        );
      }
    });
  },

  // Curly ribbons falling from the top. { colors }
  streamers(o) {
    const colors = o.colors || PARTY_COLORS;
    const ribbons = Array.from({ length: o.count || 26 }, () => ({
      x: rand(0, innerWidth),
      speed: rand(3, 6),
      born: rand(0, 1800),
      amp: rand(10, 26),
      phase: rand(0, Math.PI * 2),
      length: rand(16, 26),
      color: pick(colors),
    }));
    addCanvasLayer((t) => {
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (const r of ribbons) {
        const f = (t - r.born) / 16.7;
        if (f < 0) continue;
        const head = -40 + r.speed * f;
        ctx.strokeStyle = r.color;
        ctx.beginPath();
        for (let j = 0; j < r.length; j++) {
          const y = head - j * 9;
          const x = r.x + Math.sin(r.phase + j * 0.5 + t / 160) * r.amp;
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
  },
};
