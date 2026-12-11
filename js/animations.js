// The celebrations shown when the countdown reaches zero: one is picked at
// random from the list that matches the boy/girl setting.
//
// Each celebration has an id and one or more effect layers that play
// together. See effects.js for the effect types and their options.
// To preview one, open the page with ?play=<id>, e.g. index.html?play=train-ride

function celebration(id, ...layers) {
  return { id, layers };
}

function bg(name) {
  return { type: "background", name };
}

const BOY_ANIMATIONS = [
  celebration("fireworks", bg("night"), { type: "fireworks" }),
  celebration("confetti-blast", { type: "confetti" }),
  celebration("race-cars", { type: "race", icons: ["🏎️", "🚗", "🚙", "🏁"] }),
  celebration("balloon-party", { type: "balloons" }),
  celebration("star-explosion", { type: "sparkles" }),
  celebration("rocket-launch", bg("night"), {
    type: "launch",
    icons: ["🛸", "🚀", "🚀"],
    sequence: true,
  }),
  celebration("plane-parade", { type: "loop", icons: ["✈️", "🛩️", "🚁"] }),
  celebration("dino-dash", { type: "hop", icons: ["🦖", "🦕", "🐊"] }),
  celebration("bubble-storm", { type: "bubbles" }),
  celebration("fish-party", bg("ocean"), {
    type: "swim",
    icons: ["🐠", "🐟", "🐡", "🦈", "🐙"],
  }),
  celebration("coin-shower", { type: "fall", icons: ["⭐", "🪙", "💎", "🍭"] }),
  celebration("monster-bounce", {
    type: "burst",
    icons: ["👾", "🤖", "🐲", "🦄", "🐸", "🐵"],
  }),
  celebration("superhero-sky", {
    type: "rise",
    icons: ["🦸", "🦸‍♀️", "⚡", "🌟", "💥"],
    count: 28,
  }),
  celebration("sports-bounce", {
    type: "bounce",
    icons: ["⚽", "🏀", "🏈", "⚾", "🎾"],
  }),
  celebration("construction-crew", {
    type: "race",
    icons: ["🚜", "🚧", "🏗️", "🚛", "🦺"],
    count: 18,
    dur: [1.8, 3.8],
  }),
  celebration("builder-cheer", {
    type: "rise",
    icons: ["👷", "👷‍♀️", "🚜", "🚧", "🏗️"],
    count: 34,
    ey: [-55, -22],
    rot: [-180, 180],
    dur: [1.5, 3],
  }),
  celebration("toolbox-burst", {
    type: "burst",
    icons: ["🛠️", "🔧", "🔩", "🪛", "🧰", "📏"],
    count: 48,
    ey: [-58, 45],
  }),
  celebration("brick-shower", {
    type: "fall",
    icons: ["🧱", "🪨", "🚧", "⭐"],
    count: 70,
  }),
  celebration("jungle-jump", {
    type: "rise",
    icons: ["🦁", "🐯", "🐘", "🦒", "🐒", "🦜"],
    count: 34,
    ey: [-58, -18],
    rot: [-360, 360],
  }),
  celebration(
    "trophy-time",
    { type: "spotlight", icon: "🏆" },
    { type: "confetti" },
  ),
  celebration("train-ride", {
    type: "conveyor",
    icons: ["🚂", "🚃"],
    ordered: true,
  }),
  celebration("space-warp", bg("night"), {
    type: "warp",
    icons: ["⭐", "🪐", "🌟", "☄️", "🛸"],
  }),
  celebration("alien-invasion", bg("night"), {
    type: "pop",
    icons: ["👽", "🛸", "👾"],
  }),
  celebration(
    "pirate-treasure",
    bg("ocean"),
    { type: "hop", icons: ["🏴‍☠️", "🦜", "⚓"] },
    { type: "fall", icons: ["💰", "🪙", "💎"], count: 40 },
  ),
  celebration("knight-quest", {
    type: "rise",
    icons: ["🏰", "⚔️", "🛡️", "🐉", "👑"],
  }),
  celebration("robot-wave", { type: "wave", icons: ["🤖"] }),
  celebration(
    "dragon-fire",
    { type: "spotlight", icon: "🐉" },
    { type: "burst", icons: ["🔥", "💥"], count: 36 },
  ),
  celebration(
    "soccer-goal",
    { type: "spotlight", icon: "⚽" },
    { type: "fireworks" },
  ),
  celebration("basketball-fountain", { type: "fountain", icons: ["🏀"] }),
  celebration("monster-trucks", { type: "race", icons: ["🛻", "🚚", "🚙"] }),
  celebration("emergency-convoy", {
    type: "conveyor",
    icons: ["🚒", "🚑", "🚓"],
  }),
  celebration("farm-tractors", bg("meadow"), {
    type: "conveyor",
    icons: ["🚜", "🐄", "🐖", "🐓", "🐑"],
  }),
  celebration(
    "volcano-eruption",
    bg("sunset"),
    { type: "spotlight", icon: "🌋" },
    { type: "fountain", icons: ["🔥", "🪨", "💥"] },
  ),
  celebration(
    "shark-swim",
    bg("ocean"),
    { type: "swim", icons: ["🦈", "🐳", "🐋"] },
    { type: "bubbles", count: 30 },
  ),
  celebration("robot-star", { type: "form", shape: "star", icons: ["🤖"] }),
  celebration(
    "thunderstorm",
    bg("storm"),
    { type: "pop", icons: ["⚡", "⛈️"] },
    { type: "fall", icons: ["💧"], count: 60 },
  ),
  celebration("ninja-spiral", { type: "spiral", icons: ["🥷", "✴️", "💨"] }),
  celebration("bug-hunt", bg("jungle"), {
    type: "hop",
    icons: ["🐛", "🐞", "🐜", "🦗", "🐌"],
  }),
  celebration("skate-park", { type: "race", icons: ["🛹", "🛼", "🛴"] }),
  celebration("bike-race", { type: "race", icons: ["🚴", "🚲", "🏍️", "🛵"] }),
  celebration("sky-divers", { type: "drift", icons: ["🪂"], count: 24 }),
  celebration("helicopter-loop", { type: "loop", icons: ["🚁"] }),
  celebration(
    "submarine-dive",
    bg("ocean"),
    { type: "swim", icons: ["🐙", "🦑", "🐡", "🦞", "🐢"] },
    { type: "bubbles", count: 40 },
  ),
  celebration("cowboy-rodeo", {
    type: "hop",
    icons: ["🤠", "🐎", "🐂", "🌵"],
  }),
  celebration("arcade-spiral", bg("night"), {
    type: "spiral",
    icons: ["🎮", "🕹️", "👾", "🏆"],
  }),
  celebration(
    "snow-day",
    bg("snow"),
    { type: "drift", icons: ["❄️", "❄️", "☃️"] },
    { type: "sprout", icons: ["⛄"], count: 5 },
  ),
  celebration(
    "tiger-roar",
    { type: "spotlight", icon: "🐯" },
    { type: "explode", icons: ["🐾"], count: 40 },
  ),
  celebration("medal-ring", {
    type: "form",
    shape: "circle",
    icons: ["🥇", "🏅"],
  }),
  celebration("high-five-wave", { type: "wave", icons: ["🙌", "✋", "👍"] }),
  celebration("planet-spin", bg("night"), {
    type: "twirl",
    icons: ["🪐", "🌍", "🌕", "☄️", "⭐"],
  }),
];

const GIRL_ANIMATIONS = [
  celebration("heart-burst", {
    type: "burst",
    icons: ["💖", "💕", "💗", "💓", "💝", "❤️"],
    count: 60,
    rot: [-90, 90],
    dur: [1.8, 3.6],
  }),
  celebration("butterfly-garden", {
    type: "flutter",
    icons: ["🦋", "🦋", "🦋", "🌸"],
  }),
  celebration("flower-shower", {
    type: "fall",
    icons: ["🌸", "🌷", "🌺", "🌼", "💐", "🌹"],
  }),
  celebration("unicorn-parade", {
    type: "hop",
    icons: ["🦄", "🦄", "🌈"],
    sequence: true,
  }),
  celebration("rainbow-sky", { type: "rainbow" }),
  celebration("glitter-rain", bg("dusk"), { type: "glitter" }),
  celebration("princess-party", {
    type: "rise",
    icons: ["👑", "🏰", "👸", "💎", "✨", "🪄"],
    count: 34,
    rot: [-60, 60],
  }),
  celebration("pet-parade", {
    type: "bounce",
    icons: ["🐱", "🐶", "🐰", "🐹", "🐼", "🐨"],
  }),
  celebration("sweet-treats", {
    type: "fall",
    icons: ["🧁", "🍩", "🍓", "🍭", "🍦", "🍰", "🍬"],
  }),
  celebration(
    "mermaid-lagoon",
    bg("lagoon"),
    { type: "swim", icons: ["🧜‍♀️", "🐚", "🐠", "🐬", "🦀", "🐙"], count: 24 },
    { type: "bubbles", count: 30, size: [14, 50] },
  ),
  celebration(
    "fairy-flight",
    { type: "loop", icons: ["🧚", "🧚‍♀️"], count: 10 },
    {
      type: "sparkles",
      origin: "scatter",
      icons: ["✦"],
      colors: ["#ffd6ec", "#ff8cc6", "#d0a2ff", "#fff7a8"],
    },
  ),
  celebration("ballerina-twirl", {
    type: "twirl",
    icons: ["🩰", "💃", "🌸", "✨", "🎀"],
  }),
  celebration("heart-formation", {
    type: "form",
    shape: "heart",
    icons: ["💖", "💗", "💕"],
  }),
  celebration(
    "crown-spotlight",
    { type: "spotlight", icon: "👑" },
    { type: "glitter" },
  ),
  celebration("star-formation", bg("dusk"), {
    type: "form",
    shape: "star",
    icons: ["⭐", "🌟"],
  }),
  celebration("bunny-hop", bg("meadow"), { type: "hop", icons: ["🐰", "🐇"] }),
  celebration("kitten-wave", { type: "wave", icons: ["🐱", "😺", "😸"] }),
  celebration("garden-bloom", bg("meadow"), {
    type: "sprout",
    icons: ["🌷", "🌻", "🌹", "🌼", "🌺"],
  }),
  celebration("pastel-confetti", { type: "confetti", colors: PASTEL_COLORS }),
  celebration("pink-fireworks", bg("night"), {
    type: "fireworks",
    colors: PASTEL_COLORS,
  }),
  celebration("balloon-bouquet", { type: "balloons", colors: PASTEL_COLORS }),
  celebration(
    "bubble-bath",
    { type: "bubbles" },
    { type: "rise", icons: ["🛁", "🧼", "🦆"], count: 16 },
  ),
  celebration("tea-party", {
    type: "pop",
    icons: ["☕", "🫖", "🍰", "🍪", "🧁"],
  }),
  celebration("ice-cream-fountain", {
    type: "fountain",
    icons: ["🍦", "🍨", "🍧"],
  }),
  celebration("candy-rain", bg("candy"), {
    type: "fall",
    icons: ["🍬", "🍭", "🍫", "🍡"],
  }),
  celebration("strawberry-twirl", { type: "twirl", icons: ["🍓", "🍒"] }),
  celebration(
    "rainbow-unicorn",
    { type: "rainbow" },
    { type: "spotlight", icon: "🦄" },
  ),
  celebration(
    "dolphin-dance",
    bg("ocean"),
    { type: "swim", icons: ["🐬", "🐳"] },
    { type: "bubbles", count: 30 },
  ),
  celebration(
    "snowflake-waltz",
    bg("snow"),
    { type: "twirl", icons: ["❄️"] },
    { type: "drift", icons: ["❄️"], count: 30 },
  ),
  celebration("ladybug-meadow", bg("meadow"), {
    type: "hop",
    icons: ["🐞", "🐝", "🐛"],
  }),
  celebration("flamingo-parade", bg("sunset"), {
    type: "conveyor",
    icons: ["🦩"],
  }),
  celebration("pony-race", { type: "race", icons: ["🐴", "🎠", "🦄"] }),
  celebration("carousel-spin", {
    type: "twirl",
    icons: ["🎠", "🎡", "🎪", "🎈"],
  }),
  celebration(
    "moonlight",
    bg("night"),
    { type: "pop", icons: ["🌙", "⭐", "✨"] },
    { type: "glitter" },
  ),
  celebration("cupcake-burst", {
    type: "explode",
    icons: ["🧁", "🎂", "🍰"],
  }),
  celebration("dress-up", {
    type: "burst",
    icons: ["👗", "👒", "🎀", "👛", "👠"],
  }),
  celebration("music-party", {
    type: "spiral",
    icons: ["🎵", "🎶", "🎤", "🎸"],
  }),
  celebration("panda-pals", { type: "bounce", icons: ["🐼", "🐨"] }),
  celebration("beach-day", bg("sunset"), {
    type: "drift",
    icons: ["🐚", "🦀", "🌴", "⭐"],
  }),
  celebration("cherry-blossom", {
    type: "drift",
    icons: ["🌸", "🌸", "🌸", "💮"],
    count: 60,
  }),
  celebration(
    "heart-streamers",
    {
      type: "streamers",
      colors: ["#ff8cc6", "#f783ac", "#ffd6ec", "#d0a2ff", "#ffffff"],
    },
    { type: "burst", icons: ["💕"], count: 20 },
  ),
  celebration("gem-sparkle", bg("dusk"), {
    type: "spiral",
    icons: ["💎", "💍", "✨"],
  }),
  celebration("rainbow-warp", {
    type: "warp",
    icons: ["🌈", "💖", "⭐", "🦄"],
  }),
  celebration("swan-lake", bg("lagoon"), {
    type: "swim",
    icons: ["🦢"],
    count: 14,
  }),
  celebration("night-owls", bg("night"), { type: "pop", icons: ["🦉", "🌙"] }),
  celebration("kitten-fountain", {
    type: "fountain",
    icons: ["🐱", "😺", "😸", "😻"],
  }),
  celebration("love-letters", { type: "drift", icons: ["💌", "💕"] }),
  celebration("bird-song", { type: "loop", icons: ["🐦", "🦜", "🕊️"] }),
  celebration("picnic-pop", bg("meadow"), {
    type: "pop",
    icons: ["🍉", "🍓", "🧺", "🥪"],
  }),
  celebration(
    "magic-wand",
    { type: "spotlight", icon: "🪄" },
    {
      type: "sparkles",
      icons: ["✦", "✧", "★"],
      colors: PASTEL_COLORS,
    },
  ),
];
