const SVG_NS = 'http://www.w3.org/2000/svg';

const params = new URLSearchParams(location.search);
const TIME_SCALE = Number(params.get('speed')) || 1;
const FORCE_LONG = params.has('long');
const FORCE_BEHAVIOUR = params.get('b');
const DEBUG = false;
const FORCE_CHARACTER = Number(params.get('char'));
const CHARACTERS = window.CHARACTERS || [];
const BYSTANDERS = window.BYSTANDERS || [];
const PROPS = window.PROPS || {};

const VANISH_X = 500;
const VANISH_Y = 290;
const FLOOR_DROP = 410;
const CEILING_HEIGHT = 640;
const HALL_HALF_WIDTH = 400;
const Z_BACK_WALL = 10;
const Z_DOOR = 1.3;
const Z_PASSED = 0.45;
const PERSON_HEIGHT = 530;
// One depth unit (z) is this many world px; derived so side doors get real door proportions.
const DEPTH_UNIT_PX = 310;

const COLORS = {
  outline: '#3b3037',
  ceiling: '#fbf3e2',
  wallLeft: '#bfe2cf',
  wallRight: '#acd6c0',
  backWall: '#9fcab4',
  floorLight: '#f4dcbd',
  floorDark: '#e6c299',
  baseboard: '#8d7393',
  doorWood: '#c98f6b',
  doorFrame: '#f3ead8',
  knob: '#f2c14e',
  light: '#fffbe8',
};
const OUTLINE_WIDTH = 3;
const FLOOR_TILE_PX = 100;
const BASEBOARD_HEIGHT = 40;
const SIDE_DOOR_FRAME_PX = 18;
const KNOB_HEIGHT = 210;
const KNOB_RADIUS = 9;

const FLOOR_PROPS = [
  { name: 'plant', side: 1, z: 2.55, height: 300 },
  { name: 'water_cooler', side: -1, z: 3.9, height: 360 },
];
const WALL_PROPS = [
  { name: 'poster_fun', side: 1, zNear: 1.75, bottom: 240, top: 390 },
  { name: 'poster_synergy', side: -1, zNear: 3, bottom: 230, top: 400 },
  { name: 'clock', side: 1, zNear: 4.3, bottom: 430, top: 510 },
];
const PROP_WALL_GAP = 12;

const SPAWN_DOORS = [
  { lateral: -HALL_HALF_WIDTH, z: 2.3 },
  { lateral: HALL_HALF_WIDTH, z: 3.4 },
  { lateral: -HALL_HALF_WIDTH, z: 5 },
  { lateral: HALL_HALF_WIDTH, z: 7.2 },
];
const SIDE_DOOR_DEPTH = 0.32;
const SIDE_DOOR_HEIGHT = 440;
const ENTRY_S = 1.6;
const FADE_IN_S = 0.4;
const SLAM_PAUSE_S = 2;
const SLAM_EXIT_S = 3;

const DOOR_LEFT = 250;
const DOOR_RIGHT = 750;
const DOOR_TOP = 60;
const DOOR_BOTTOM = 700;
const DOOR_ANIM_S = 0.25;
const HANDLE_FROM_EDGE = 0.07;
const HANDLE_TOP = 0.4;
const HANDLE_BOTTOM = 0.58;
const HAND_OFFSET_FROM_HANDLE = 0.06;
const HAND_BELOW_HANDLE = 0.04;
const HAND_ANIM_S = 0.15;
const HAND_REST = [930, 980];

const HOLD_SPEEDUP = 1.5;
const JOG_SPEEDUP = 3;
const WALK_GAIT = 6;
const SENIOR_GAIT = 3.6;
const SENIOR_SLOWDOWN = 1.5;
const SENIOR_WOBBLE_DEG = 5;
const PLACEHOLDER_SENIOR_CHANCE = 0.2;
const LEG_LIFT = 0.22;
const LEG_SWING_DEG = 4;
const BODY_SWAY = 7;
const BODY_BOB = 12;
const TORSO_OVERLAP = 0.03;
const CLIP_PAD = 20;
const PLACEHOLDER_HIP_Y = -125;
const LONG_WALK_S = 40;
const JOG_GAIT = 11;
const NEXT_SPAWN_AT = 0.8;
const QUEUE_CAP = 0.6;
const QUEUE_GAP_Z = 1;
const FIRST_SPAWN_DELAY_S = 0.6;

const THANKS_LINES = ['thanks', 'cheers', 'oh, thank you', 'ty', 'a true hero', "I'll mention you in standup", null];
const SLAM_LINES = ['…', 'oh.', 'wow.', 'classic.', 'noted.', 'cool cool cool', null];
const SIGH_LINES = ['*sigh*', "I'll do it myself then", "it's fine. everything's fine."];

const JUDGE_LINES = [
  'how dare you', "what's the matter with you", 'really?', 'unbelievable.', "I'm telling HR",
  'wow. just wow.', 'and you call yourself a door holder', 'my grandma holds doors', 'disgusting.',
];
const JUDGE_FUR = ['#c9a27e', '#9e9e9e', '#e8d3b0', '#8a6a50', '#f3f0ea', '#d98c5f'];
const JUDGE_SHOW_MS = 2800;
const JUDGE_STAGGER_MS = 350;
const JUDGE_LINE_MEMORY = 4;
const BYSTANDER_PRELOAD_DELAY_MS = 2000;

const BODY_COLORS = ['#d98b6f', '#8fb39c', '#e8c88f', '#5c6382', '#9fc7cc', '#b5838d', '#7d7590', '#e8a598'];
const SKIN_COLORS = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIR_COLORS = ['#2b2118', '#5a3825', '#a0522d', '#d4b483', '#777', '#1b1b1b'];
const HAT_COLORS = ['#c0392b', '#2c3e50', '#e67e22', '#16a085'];

const MOUTHS = {
  neutral: 'M-22,-378 L22,-378',
  smile: 'M-30,-386 Q0,-352 30,-386',
  sad: 'M-32,-360 Q0,-398 32,-360',
};

const $ = id => document.getElementById(id);
const rand = (min, max) => min + Math.random() * (max - min);
const pick = list => list[Math.floor(Math.random() * list.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = t => Math.max(0, Math.min(1, t));
const smooth = t => t * t * (3 - 2 * t);
const round2 = n => Math.round(n * 100) / 100;

function project(lateral, height, z) {
  return [VANISH_X + lateral / z, VANISH_Y + (FLOOR_DROP - height) / z];
}

function svg(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const key in attrs) {
    el.setAttribute(key, attrs[key]);
  }
  return el;
}

function quad(points, attrs) {
  return svg('polygon', { points: points.map(p => p.join(',')).join(' '), ...attrs });
}

// ---------- hallway ----------

const outlined = fill => ({ fill, stroke: COLORS.outline, 'stroke-width': OUTLINE_WIDTH, 'stroke-linejoin': 'round' });

function wallQuad(lateral, bottom, top, zNear, zFar) {
  return [project(lateral, bottom, zNear), project(lateral, top, zNear), project(lateral, top, zFar), project(lateral, bottom, zFar)];
}

function buildFloorTiles(hall) {
  const tileDepth = FLOOR_TILE_PX / DEPTH_UNIT_PX;
  const columns = (2 * HALL_HALF_WIDTH) / FLOOR_TILE_PX;
  let row = 0;
  for (let zNear = 1; zNear < Z_BACK_WALL; zNear += tileDepth) {
    const zFar = Math.min(Z_BACK_WALL, zNear + tileDepth);
    for (let column = 0; column < columns; column++) {
      if ((row + column) % 2 === 0) {
        continue;
      }
      const left = -HALL_HALF_WIDTH + column * FLOOR_TILE_PX;
      const right = left + FLOOR_TILE_PX;
      hall.append(quad([project(left, 0, zNear), project(right, 0, zNear), project(right, 0, zFar), project(left, 0, zFar)], { fill: COLORS.floorDark }));
    }
    row += 1;
  }
}

function buildSideDoor(hall, door) {
  const zNear = door.z - SIDE_DOOR_DEPTH;
  const zFar = door.z + SIDE_DOOR_DEPTH;
  const framePad = SIDE_DOOR_FRAME_PX / DEPTH_UNIT_PX;
  hall.append(
    quad(wallQuad(door.lateral, 0, SIDE_DOOR_HEIGHT + SIDE_DOOR_FRAME_PX, zNear - framePad, zFar + framePad), outlined(COLORS.doorFrame)),
    quad(wallQuad(door.lateral, 0, SIDE_DOOR_HEIGHT, zNear, zFar), outlined(COLORS.doorWood)),
  );
  const knobZ = zFar - framePad * 2;
  const [kx, ky] = project(door.lateral, KNOB_HEIGHT, knobZ);
  hall.append(svg('circle', { cx: kx, cy: ky, r: KNOB_RADIUS / knobZ, ...outlined(COLORS.knob) }));
}

function buildHallway() {
  const hall = $('hall-details');
  const w = HALL_HALF_WIDTH;
  const h = CEILING_HEIGHT;
  const near = 1;
  const far = Z_BACK_WALL;
  hall.append(
    quad([project(-w, h, near), project(w, h, near), project(w, h, far), project(-w, h, far)], outlined(COLORS.ceiling)),
    quad(wallQuad(-w, 0, h, near, far), outlined(COLORS.wallLeft)),
    quad(wallQuad(w, 0, h, near, far), outlined(COLORS.wallRight)),
    quad([project(-w, 0, near), project(w, 0, near), project(w, 0, far), project(-w, 0, far)], outlined(COLORS.floorLight)),
  );
  buildFloorTiles(hall);
  hall.append(
    quad(wallQuad(-w, 0, BASEBOARD_HEIGHT, near, far), outlined(COLORS.baseboard)),
    quad(wallQuad(w, 0, BASEBOARD_HEIGHT, near, far), outlined(COLORS.baseboard)),
    quad([project(-w, h, far), project(w, h, far), project(w, 0, far), project(-w, 0, far)], outlined(COLORS.backWall)),
    quad([project(-70, 0, far), project(-70, 440, far), project(70, 440, far), project(70, 0, far)], outlined(COLORS.doorWood)),
  );
  for (const door of SPAWN_DOORS) {
    buildSideDoor(hall, door);
  }
  for (const prop of WALL_PROPS) {
    if (PROPS[prop.name]) {
      hall.append(buildWallProp(prop, PROPS[prop.name]));
    }
  }
  for (const z of [1.5, 2.6, 4.2, 6.8]) {
    const depth = 0.35;
    const light = quad([project(-80, h, z), project(80, h, z), project(80, h, z + depth), project(-80, h, z + depth)], outlined(COLORS.light));
    const [gx, gy] = project(0, h - 40, z);
    const glow = svg('ellipse', { cx: gx, cy: gy, rx: 200 / z, ry: 70 / z, fill: 'url(#glow)' });
    const group = svg('g', {});
    group.append(glow, light);
    if (z === 2.6) {
      group.classList.add('flicker');
    }
    hall.append(group);
  }
  for (const prop of FLOOR_PROPS) {
    if (PROPS[prop.name]) {
      scenery.push(buildFloorProp(prop, PROPS[prop.name]));
    }
  }
}

// ponytail: affine map from 3 projected corners; true perspective is projective, fine at poster size
function buildWallProp(prop, asset) {
  const lateral = prop.side * HALL_HALF_WIDTH;
  const worldWidth = asset.aspect * (prop.top - prop.bottom);
  const zFar = prop.zNear + worldWidth / DEPTH_UNIT_PX;
  const readingLeftZ = prop.side < 0 ? prop.zNear : zFar;
  const readingRightZ = prop.side < 0 ? zFar : prop.zNear;
  const topLeft = project(lateral, prop.top, readingLeftZ);
  const topRight = project(lateral, prop.top, readingRightZ);
  const bottomLeft = project(lateral, prop.bottom, readingLeftZ);
  const matrix = [
    topRight[0] - topLeft[0], topRight[1] - topLeft[1],
    bottomLeft[0] - topLeft[0], bottomLeft[1] - topLeft[1],
    topLeft[0], topLeft[1],
  ];
  return svg('image', { href: asset.src, width: 1, height: 1, preserveAspectRatio: 'none', transform: `matrix(${matrix.join(' ')})` });
}

function buildFloorProp(prop, asset) {
  const width = prop.height * asset.aspect;
  const lateral = prop.side * (HALL_HALF_WIDTH - width / 2 - PROP_WALL_GAP);
  const [x, y] = project(lateral, 0, prop.z);
  const scale = 1 / prop.z;
  const el = svg('image', {
    href: asset.src,
    x: -width / 2,
    y: -prop.height,
    width,
    height: prop.height,
    transform: `translate(${x} ${y}) scale(${scale})`,
  });
  return { el, z: prop.z };
}

// ---------- stranger generation ----------

function rollWalkDuration() {
  if (FORCE_LONG) {
    return rand(300, 480);
  }
  const roll = Math.random();
  if (roll < 0.8) {
    return rand(5, 12);
  }
  if (roll < 0.95) {
    return rand(12, 40);
  }
  if (roll < 0.99) {
    return rand(40, 120);
  }
  return rand(300, 480);
}

function rollBehaviour() {
  if (FORCE_BEHAVIOUR) {
    return FORCE_BEHAVIOUR;
  }
  const roll = Math.random();
  if (roll < 0.05) {
    return 'phone';
  }
  if (roll < 0.08) {
    return 'passby';
  }
  if (roll < 0.23) {
    return 'jog';
  }
  return 'normal';
}

// ponytail: SVG placeholder, only used when characters/characters.js is missing
function buildPlaceholderFigure(senior) {
  const body = pick(BODY_COLORS);
  const hair = senior ? '#d6d6d6' : pick(HAIR_COLORS);
  const hatColor = pick(HAT_COLORS);
  const hat = Math.random() < 0.3
    ? `<path d="M-96,-468 A96,88 0 0 1 96,-468 Z" fill="${hatColor}"/>
       <rect x="-102" y="-482" width="204" height="28" rx="12" fill="${hatColor}" filter="brightness(.8)"/>
       <circle cy="-560" r="18" fill="#eee"/>`
    : '';
  const cane = senior ? '<line x1="98" y1="-240" x2="125" y2="0" stroke="#6b4a2b" stroke-width="12" stroke-linecap="round"/>' : '';
  const g = svg('g', {});
  g.innerHTML = `
    ${cane}
    <g class="leg-l"><rect x="-44" y="-125" width="28" height="125" rx="13" fill="#3b3b44"/></g>
    <g class="leg-r"><rect x="16" y="-125" width="28" height="125" rx="13" fill="#3b3b44"/></g>
    <rect x="-104" y="-300" width="32" height="140" rx="16" fill="${body}" filter="brightness(.9)"/>
    <rect x="72" y="-300" width="32" height="140" rx="16" fill="${body}" filter="brightness(.9)"/>
    <rect x="-82" y="-325" width="164" height="225" rx="62" fill="${body}" stroke="rgba(0,0,0,.15)" stroke-width="4"/>
    <circle cy="-420" r="102" fill="${pick(SKIN_COLORS)}"/>
    <g class="face">
      <path d="M-99,-440 A100,100 0 0 1 99,-440 Q55,-488 -5,-470 Q-60,-485 -99,-440 Z" fill="${hair}"/>
      <ellipse cx="-36" cy="-425" rx="9" ry="11" fill="#222"/>
      <ellipse cx="36" cy="-425" rx="9" ry="11" fill="#222"/>
      <ellipse cx="-62" cy="-392" rx="16" ry="9" fill="#ff8a8a" opacity=".35"/>
      <ellipse cx="62" cy="-392" rx="16" ry="9" fill="#ff8a8a" opacity=".35"/>
      <path class="mouth" fill="none" stroke="#3a2a2a" stroke-width="6" stroke-linecap="round"/>
      <g class="sad-bits" display="none" stroke="#3a2a2a" stroke-width="6" stroke-linecap="round">
        <line x1="-60" y1="-446" x2="-20" y2="-462"/>
        <line x1="20" y1="-462" x2="60" y2="-446"/>
        <path d="M-40,-410 q-8,16 0,22 q8,-6 0,-22" fill="#7cc4f5" stroke="none"/>
        <path d="M40,-410 q-8,16 0,22 q8,-6 0,-22" fill="#7cc4f5" stroke="none"/>
      </g>
    </g>
    <circle class="back-hair" cy="-424" r="102" fill="${hair}" display="none"/>
    ${hat}
    <g class="phone" display="none">
      <rect x="-26" y="-335" width="52" height="82" rx="9" fill="#222"/>
      <rect x="-19" y="-327" width="38" height="62" fill="#8fd3ff"/>
    </g>`;
  return g;
}

const SPRITE_PARTS = ['leg-l', 'leg-r', 'torso'];

function buildSprite(character, id) {
  const g = svg('g', {});
  const defs = svg('defs', {});
  g.append(defs);
  for (const part of SPRITE_PARTS) {
    const clipId = `clip-${id}-${part}`;
    const clip = svg('clipPath', { id: clipId, clipPathUnits: 'userSpaceOnUse' });
    clip.append(svg('rect', { class: `clip-${part}` }));
    defs.append(clip);
    const group = svg('g', { class: part });
    group.append(svg('image', { 'clip-path': `url(#${clipId})` }));
    g.append(group);
  }
  for (const mood of ['smile', 'sad', 'back']) {
    new Image().src = character[mood].src;
  }
  return g;
}

function setClipRect(el, part, x, y, width, height) {
  const rect = el.querySelector(`.clip-${part}`);
  rect.setAttribute('x', x);
  rect.setAttribute('y', y);
  rect.setAttribute('width', width);
  rect.setAttribute('height', height);
}

// The sprite is drawn three times, clipped into torso and two legs, so the legs can step.
function applySpritePose(s, mood) {
  const pose = s.character[mood];
  const width = PERSON_HEIGHT * pose.aspect;
  const left = -width / 2;
  const top = -PERSON_HEIGHT;
  const hipY = top + pose.hip * PERSON_HEIGHT;
  const splitX = left + pose.split * width;
  const torsoBottom = hipY + PERSON_HEIGHT * TORSO_OVERLAP;
  for (const image of s.el.querySelectorAll('image')) {
    image.setAttribute('href', pose.src);
    image.setAttribute('x', left);
    image.setAttribute('y', top);
    image.setAttribute('width', width);
    image.setAttribute('height', PERSON_HEIGHT);
  }
  setClipRect(s.el, 'torso', left - CLIP_PAD, top - CLIP_PAD, width + 2 * CLIP_PAD, torsoBottom - top + CLIP_PAD);
  setClipRect(s.el, 'leg-l', left - CLIP_PAD, hipY, splitX - left + CLIP_PAD, -hipY + CLIP_PAD);
  setClipRect(s.el, 'leg-r', splitX, hipY, left + width + CLIP_PAD - splitX, -hipY + CLIP_PAD);
  s.hipY = hipY;
}

function pickCharacter() {
  const forced = CHARACTERS.find(c => c.id === FORCE_CHARACTER);
  if (forced) {
    return forced;
  }
  const inUse = strangers.map(s => s.character);
  const free = CHARACTERS.filter(c => !inUse.includes(c));
  return pick(free.length > 0 ? free : CHARACTERS);
}

// Doors at least QUEUE_GAP_Z behind everyone already in the hallway; null = nowhere free yet.
function freeSpawnDoors() {
  let farthestZ = 0;
  for (const s of strangers) {
    farthestZ = Math.max(farthestZ, s.z);
  }
  return SPAWN_DOORS.filter(door => strangers.length === 0 || door.z >= farthestZ + QUEUE_GAP_Z);
}

function pickSpawnDoor(walkDuration, freeDoors) {
  const farthest = freeDoors[freeDoors.length - 1];
  if (walkDuration > LONG_WALK_S) {
    return farthest;
  }
  return pick(freeDoors);
}

function nearestDoor(z) {
  let nearest = SPAWN_DOORS[0];
  for (const door of SPAWN_DOORS) {
    if (Math.abs(door.z - z) < Math.abs(nearest.z - z)) {
      nearest = door;
    }
  }
  return nearest;
}

function pickLane() {
  const ahead = strangers[strangers.length - 1];
  if (!ahead) {
    return rand(-50, 50);
  }
  const otherSide = ahead.lateralTo > 0 ? -1 : 1;
  return otherSide * rand(60, 120);
}

let nextStrangerId = 1;

function createStranger(freeDoors) {
  const id = nextStrangerId++;
  const character = CHARACTERS.length > 0 ? pickCharacter() : null;
  const senior = character ? Boolean(character.senior) : Math.random() < PLACEHOLDER_SENIOR_CHANCE;
  const el = character ? buildSprite(character, id) : buildPlaceholderFigure(senior);
  const baseDuration = rollWalkDuration();
  const walkDuration = senior ? baseDuration * SENIOR_SLOWDOWN : baseDuration;
  const door = pickSpawnDoor(walkDuration, freeDoors);
  const s = {
    id,
    el,
    character,
    senior,
    hipY: PLACEHOLDER_HIP_Y,
    door,
    legL: el.querySelector('.leg-l'),
    legR: el.querySelector('.leg-r'),
    state: 'walking',
    stateTime: 0,
    walkDuration,
    behaviour: rollBehaviour(),
    mood: 'neutral',
    progress: 0,
    walkedTime: 0,
    zStart: door.z,
    z: door.z,
    lateralFrom: door.lateral * 0.9,
    lateralTo: pickLane(),
    lateral: door.lateral * 0.9,
    facing: 1,
    opacity: 0,
    phase: 0,
    gait: WALK_GAIT,
    moving: true,
    queued: false,
    leaving: false,
    tilt: 0,
    dip: 0,
    jogging: false,
    phoneDone: false,
    phoneLeft: 0,
    doorAuto: false,
    exitFromZ: 0,
    exitFromLateral: 0,
  };
  if (character) {
    applySpritePose(s, 'neutral');
  }
  return s;
}

function walkGait(s) {
  if (s.jogging) {
    return JOG_GAIT;
  }
  return s.senior ? SENIOR_GAIT : WALK_GAIT;
}

// ---------- looks ----------

function setMood(s, mood) {
  if (s.mood === mood) {
    return;
  }
  s.mood = mood;
  if (s.character) {
    applySpritePose(s, mood);
    return;
  }
  if (mood === 'back') {
    s.el.querySelector('.face').setAttribute('display', 'none');
    s.el.querySelector('.back-hair').setAttribute('display', 'inline');
    return;
  }
  s.el.querySelector('.mouth').setAttribute('d', MOUTHS[mood]);
  s.el.querySelector('.sad-bits').setAttribute('display', mood === 'sad' ? 'inline' : 'none');
}

function setPhone(s, visible) {
  const phone = s.el.querySelector('.phone');
  if (phone) {
    phone.setAttribute('display', visible ? 'inline' : 'none');
  }
}

// ---------- counter ----------

// ponytail: zero-backend fallback from spec §7, worker comes later
let doorsHeld = 2841907;

function showCount() {
  $('counter').textContent = `Doors held worldwide: ${doorsHeld.toLocaleString('en-US')}`;
}

function bumpCount() {
  doorsHeld += 1;
  showCount();
}

setInterval(() => {
  doorsHeld += Math.floor(Math.random() * 4);
  showCount();
}, 4000);

// ---------- world state ----------

const strangers = [];
const scenery = [];
let clock = 0;
let holding = false;
let doorOpen = 0;
let handOut = 0;
let bubbleText = null;
let bubbleOwner = null;

const current = () => strangers.find(s => !s.leaving);
const isApproaching = s => s.state === 'walking' || s.state === 'phone';

function enter(s, next) {
  debugLog('state', { id: s.id, from: s.state, to: next, progress: round2(s.progress) });
  s.state = next;
  s.stateTime = 0;
}

function say(s, text) {
  if (text === null && bubbleOwner !== s) {
    return;
  }
  if (text !== bubbleText) {
    debugLog('say', { id: s.id, text });
  }
  bubbleText = text;
  bubbleOwner = s;
}

function spawn() {
  const freeDoors = freeSpawnDoors();
  if (freeDoors.length === 0) {
    return;
  }
  const s = createStranger(freeDoors);
  strangers.push(s);
  $('stranger-far').prepend(s.el);
  debugLog('spawn', { ...describeStranger(s), walkDuration: round2(s.walkDuration), door: s.door });
}

function finish(s) {
  s.el.remove();
  strangers.splice(strangers.indexOf(s), 1);
  if (bubbleOwner === s) {
    bubbleText = null;
  }
  debugLog('finish', { id: s.id, nextCurrent: current() ? current().id : null });
}

function setHolding(next, source) {
  if (next === holding) {
    return;
  }
  holding = next;
  debugLog(holding ? 'hold' : 'release', { source });
  const s = current();
  if (!holding && s && isApproaching(s)) {
    slam(s);
  }
}

function slam(s) {
  const line = pick(SLAM_LINES);
  say(s, line);
  s.shake = line === null;
  s.moving = false;
  setMood(s, 'sad');
  setPhone(s, false);
  s.leaving = true;
  s.exitDoor = nearestDoor(s.z);
  enter(s, 'slammed');
  judgeYou();
}

// ---------- bystanders behind you ----------

function pickJudgeSides() {
  const roll = Math.random();
  if (roll < 0.35) {
    return ['left'];
  }
  if (roll < 0.7) {
    return ['right'];
  }
  return ['left', 'right'];
}

// ponytail: SVG placeholder judging face, becomes a Gemini sprite in the graphics phase
function buildJudgeFace(side) {
  const fur = pick(JUDGE_FUR);
  const ears = Math.random() < 0.5
    ? '<path d="M38,78 L52,8 L98,48 Z"/><path d="M162,78 L148,8 L102,48 Z"/>'
    : '<circle cx="45" cy="48" r="28"/><circle cx="155" cy="48" r="28"/>';
  const look = side === 'left' ? 5 : -5;
  return `
    <g fill="${fur}" stroke="#3a2a2a" stroke-width="5">${ears}<circle cx="100" cy="112" r="80"/></g>
    <ellipse cx="100" cy="145" rx="40" ry="28" fill="#fff" opacity=".5"/>
    <g stroke="#3a2a2a" stroke-width="5" fill="#fff">
      <ellipse cx="70" cy="102" rx="17" ry="12"/><ellipse cx="130" cy="102" rx="17" ry="12"/>
    </g>
    <circle cx="${70 + look}" cy="106" r="6" fill="#222"/><circle cx="${130 + look}" cy="106" r="6" fill="#222"/>
    <rect x="50" y="86" width="40" height="15" fill="${fur}"/><rect x="110" y="86" width="40" height="15" fill="${fur}"/>
    <g stroke="#3a2a2a" stroke-width="5" stroke-linecap="round">
      <line x1="54" y1="101" x2="86" y2="101"/><line x1="114" y1="101" x2="146" y2="101"/>
    </g>
    <g stroke="#3a2a2a" stroke-width="8" stroke-linecap="round">
      <line x1="48" y1="76" x2="88" y2="88"/><line x1="152" y1="76" x2="112" y2="88"/>
    </g>
    <ellipse cx="100" cy="130" rx="11" ry="7" fill="#3a2a2a"/>
    <path d="M80,162 Q100,148 120,162" fill="none" stroke="#3a2a2a" stroke-width="5" stroke-linecap="round"/>`;
}

function showJudge(side, line, bystander) {
  const el = $(`judge-${side}`);
  if (bystander) {
    el.querySelector('img').src = bystander.src;
    el.classList.add('has-image');
  } else {
    el.querySelector('svg').innerHTML = buildJudgeFace(side);
  }
  el.querySelector('.judge-bubble').textContent = line;
  el.classList.add('show');
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => el.classList.remove('show'), JUDGE_SHOW_MS);
  debugLog('judge', { side, line });
}

let recentJudgeLines = [];

function pickFreshJudgeLine() {
  const fresh = JUDGE_LINES.filter(line => !recentJudgeLines.includes(line));
  const line = pick(fresh);
  recentJudgeLines = [...recentJudgeLines, line].slice(-JUDGE_LINE_MEMORY);
  return line;
}

let lastBystanders = [];

function preloadBystanders() {
  for (const bystander of BYSTANDERS) {
    new Image().src = bystander.src;
  }
}

function pickBystanders(count) {
  const chosen = [];
  for (let i = 0; i < count; i++) {
    const fresh = BYSTANDERS.filter(b => !lastBystanders.includes(b) && !chosen.includes(b));
    if (fresh.length > 0) {
      chosen.push(pick(fresh));
    }
  }
  lastBystanders = chosen;
  return chosen;
}

function judgeYou() {
  const sides = pickJudgeSides();
  const bystanders = pickBystanders(sides.length);
  sides.forEach((side, index) => {
    const line = pickFreshJudgeLine();
    setTimeout(() => showJudge(side, line, bystanders[index]), index * JUDGE_STAGGER_MS);
  });
}

function arrive(s) {
  s.moving = false;
  s.exitFromZ = s.z;
  s.exitFromLateral = s.lateral;
  if (s.behaviour === 'passby') {
    if (holding) {
      bumpCount();
    }
    say(s, '👋');
    enter(s, 'passby');
    return;
  }
  if (holding) {
    bumpCount();
    const line = pick(THANKS_LINES);
    say(s, line);
    s.nod = line === null;
    setMood(s, 'smile');
    s.doorAuto = true;
    enter(s, 'arrived');
    return;
  }
  say(s, pick(SIGH_LINES));
  setMood(s, 'neutral');
  enter(s, 'selfopen');
}

// ---------- per-state updates ----------

function queueLimitZ(s) {
  const ahead = current();
  if (s === ahead) {
    return 0;
  }
  return ahead.z + QUEUE_GAP_Z;
}

function updateWalking(s, gameDt, isCurrent) {
  if (isCurrent && s.behaviour === 'phone' && !s.phoneDone && s.progress >= 0.5) {
    s.phoneDone = true;
    s.phoneLeft = rand(5, 20);
    s.moving = false;
    setPhone(s, true);
    say(s, '📱');
    enter(s, 'phone');
    return;
  }
  if (isCurrent) {
    setMood(s, holding ? 'smile' : 'neutral');
  }
  if (isCurrent && s.behaviour === 'jog' && !s.jogging && holding && s.progress >= 0.7) {
    s.jogging = true;
    debugLog('jog', { id: s.id });
  }
  let speed = 1;
  if (isCurrent && holding) {
    speed = HOLD_SPEEDUP;
  }
  if (s.jogging) {
    speed = JOG_SPEEDUP;
  }
  const nextProgress = Math.min(1, s.progress + (gameDt / s.walkDuration) * speed);
  const nextZ = lerp(s.zStart, Z_DOOR, nextProgress);
  const blocked = !isCurrent && (nextProgress > QUEUE_CAP || nextZ < queueLimitZ(s));
  if (blocked !== s.queued) {
    s.queued = blocked;
    debugLog(blocked ? 'queue-wait' : 'queue-go', { id: s.id, z: round2(s.z) });
  }
  s.walkedTime += gameDt;
  s.lateral = lerp(s.lateralFrom, s.lateralTo, smooth(clamp01(s.walkedTime / ENTRY_S)));
  s.opacity = clamp01(s.walkedTime / FADE_IN_S);
  if (blocked) {
    s.moving = false;
    return;
  }
  s.progress = nextProgress;
  s.z = nextZ;
  s.gait = walkGait(s);
  s.moving = true;
  if (isCurrent && s.progress >= 1) {
    arrive(s);
  }
}

function updatePhone(s, gameDt) {
  s.phoneLeft -= gameDt;
  s.dip = 6;
  if (s.phoneLeft <= 0) {
    setPhone(s, false);
    say(s, null);
    enter(s, 'walking');
  }
}

function walkPast(s, k) {
  s.moving = k < 1;
  s.gait = walkGait(s);
  s.z = lerp(s.exitFromZ, Z_PASSED, k);
  s.lateral = lerp(s.exitFromLateral, -280, smooth(k));
  s.opacity = 1 - clamp01((k - 0.75) / 0.25);
}

function updateArrived(s) {
  const t = s.stateTime;
  if (s.nod && t < 0.6) {
    s.dip = Math.abs(Math.sin(t * 10)) * 14;
  }
  if (t > 1.6) {
    say(s, null);
  }
  walkPast(s, clamp01((t - 0.4) / 1.6));
  if (t > 2.1) {
    finish(s);
  }
}

function updateSelfOpen(s) {
  const t = s.stateTime;
  if (t > 0.7) {
    s.doorAuto = true;
  }
  if (t > 2.2) {
    say(s, null);
  }
  walkPast(s, clamp01((t - 1) / 1.6));
  if (t > 2.7) {
    finish(s);
  }
}

function updateSlammed(s) {
  const t = s.stateTime;
  if (s.shake && t < 1) {
    s.tilt = Math.sin(t * 22) * 8;
  }
  if (t < SLAM_PAUSE_S) {
    s.dip = smooth(clamp01(t / 0.6)) * 18;
    return;
  }
  if (s.facing === 1) {
    s.facing = -1;
    setMood(s, 'back');
    say(s, null);
    s.exitFromZ = s.z;
    s.exitFromLateral = s.lateral;
  }
  const k = clamp01((t - SLAM_PAUSE_S) / SLAM_EXIT_S);
  s.moving = true;
  s.gait = walkGait(s) * 0.7;
  s.dip = 18;
  s.z = lerp(s.exitFromZ, s.exitDoor.z, k);
  s.lateral = lerp(s.exitFromLateral, s.exitDoor.lateral * 0.9, smooth(k));
  s.opacity = 1 - clamp01((k - 0.75) / 0.25);
  if (k >= 1) {
    finish(s);
  }
}

function updatePassby(s) {
  const t = s.stateTime;
  if (t < 0.9) {
    s.tilt = Math.sin(t * 14) * 4;
    return;
  }
  if (t > 1.4) {
    say(s, null);
  }
  const k = clamp01((t - 0.9) / 1.6);
  s.moving = true;
  s.lateral = lerp(s.exitFromLateral, 720, smooth(k));
  if (k >= 1) {
    finish(s);
  }
}

function updateStranger(s, realDt, isCurrent) {
  const gameDt = realDt * TIME_SCALE;
  s.stateTime += realDt;
  s.tilt = 0;
  s.dip = 0;
  if (s.state === 'walking') {
    updateWalking(s, gameDt, isCurrent);
  } else if (s.state === 'phone') {
    updatePhone(s, gameDt);
  } else if (s.state === 'arrived') {
    updateArrived(s);
  } else if (s.state === 'selfopen') {
    updateSelfOpen(s);
  } else if (s.state === 'slammed') {
    updateSlammed(s);
  } else if (s.state === 'passby') {
    updatePassby(s);
  }
  if (s.moving) {
    s.phase += realDt * s.gait;
  }
}

function needsNextStranger() {
  const s = current();
  if (!s) {
    return clock > FIRST_SPAWN_DELAY_S;
  }
  const inQueue = strangers.filter(other => !other.leaving).length;
  if (inQueue > 1) {
    return false;
  }
  return !isApproaching(s) || s.progress >= NEXT_SPAWN_AT;
}

function update(realDt) {
  clock += realDt;
  for (const s of [...strangers]) {
    updateStranger(s, realDt, s === current());
  }
  if (needsNextStranger()) {
    spawn();
  }
  const s = current();
  const doorTarget = holding || (s && s.doorAuto) ? 1 : 0;
  doorOpen = approach(doorOpen, doorTarget, realDt / DOOR_ANIM_S);
  handOut = approach(handOut, holding ? 1 : 0, realDt / HAND_ANIM_S);
}

function approach(value, target, step) {
  if (value < target) {
    return Math.min(target, value + step);
  }
  return Math.max(target, value - step);
}

// ---------- render ----------

function renderDoor() {
  const open = smooth(doorOpen);
  const freeX = DOOR_LEFT + 370 * open;
  const freeTop = DOOR_TOP + 55 * open;
  const freeBottom = DOOR_BOTTOM - 98 * open;
  const alongDoor = t => {
    const x = lerp(freeX, DOOR_RIGHT, t);
    const top = lerp(freeTop, DOOR_TOP, t);
    const bottom = lerp(freeBottom, DOOR_BOTTOM, t);
    return { x, at: h => lerp(top, bottom, h) };
  };
  const doorPoints = `${freeX},${freeTop} ${DOOR_RIGHT},${DOOR_TOP} ${DOOR_RIGHT},${DOOR_BOTTOM} ${freeX},${freeBottom}`;
  $('door-outline').setAttribute('points', doorPoints);
  $('door-panel').setAttribute('points', doorPoints);

  const handle = alongDoor(HANDLE_FROM_EDGE);
  for (const bar of [$('door-bar-outline'), $('door-bar')]) {
    bar.setAttribute('x1', handle.x);
    bar.setAttribute('y1', handle.at(HANDLE_TOP));
    bar.setAttribute('x2', handle.x);
    bar.setAttribute('y2', handle.at(HANDLE_BOTTOM));
  }

  const handSpot = alongDoor(HANDLE_FROM_EDGE + HAND_OFFSET_FROM_HANDLE);
  const reach = smooth(handOut);
  const hx = lerp(HAND_REST[0], handSpot.x, reach);
  const hy = lerp(HAND_REST[1], handSpot.at(HANDLE_BOTTOM + HAND_BELOW_HANDLE), reach);
  const handScale = lerp(1, 0.85, open);
  $('palm').setAttribute('transform', `translate(${hx} ${hy}) rotate(-14) scale(${handScale})`);
  for (const arm of [$('arm-outline'), $('arm')]) {
    arm.setAttribute('x1', hx + 10);
    arm.setAttribute('y1', hy + 50);
    arm.setAttribute('x2', 1080);
    arm.setAttribute('y2', 1080);
  }
}

function renderStranger(s) {
  const scale = 1 / s.z;
  const [x, y] = project(s.lateral, 0, s.z);
  const step = s.moving ? Math.sin(s.phase) : 0;
  const sway = step * BODY_SWAY * scale * s.facing;
  const bob = -Math.abs(step) * BODY_BOB * scale;
  const tilt = s.tilt + step * (s.senior ? SENIOR_WOBBLE_DEG : 2.5);
  s.el.setAttribute('transform', `translate(${x + sway} ${y + bob + s.dip * scale}) rotate(${tilt}) scale(${scale * s.facing} ${scale})`);
  s.el.setAttribute('opacity', s.opacity);
  s.legL.setAttribute('transform', legTransform(s.hipY, Math.max(0, step), -1));
  s.legR.setAttribute('transform', legTransform(s.hipY, Math.max(0, -step), 1));
  return [x, y - PERSON_HEIGHT * scale - 14];
}

// A lifted leg is foreshortened (shorter) and swings slightly outward, pivoting at the hip.
function legTransform(hipY, lift, side) {
  return `translate(0 ${hipY}) rotate(${side * lift * LEG_SWING_DEG}) scale(1 ${1 - lift * LEG_LIFT}) translate(0 ${-hipY})`;
}

function renderStrangers() {
  const byDepth = [...strangers, ...scenery].sort((a, b) => b.z - a.z);
  for (const item of byDepth) {
    const layer = item.z >= 1 ? $('stranger-far') : $('stranger-near');
    layer.append(item.el);
  }
  let headTop = null;
  for (const s of strangers) {
    const top = renderStranger(s);
    if (s === bubbleOwner) {
      headTop = top;
    }
  }
  renderBubble(headTop);
  const s = current();
  const showHint = s && isApproaching(s) && !holding && s.opacity >= 1;
  $('hint').classList.toggle('visible', Boolean(showHint));
}

function renderBubble(headTop) {
  const bubble = $('bubble');
  if (!bubbleText || !headTop) {
    bubble.setAttribute('display', 'none');
    return;
  }
  bubble.setAttribute('display', 'inline');
  const text = $('bubble-text');
  if (text.textContent !== bubbleText) {
    text.textContent = bubbleText;
    const width = text.getComputedTextLength() + 30;
    const box = $('bubble-box');
    box.setAttribute('x', -width / 2);
    box.setAttribute('width', width);
  }
  bubble.setAttribute('transform', `translate(${headTop[0]} ${headTop[1]})`);
}

// ---------- debug (?debug) ----------
// Events are POSTed to the dev server (scripts/dev_server.py) and written to debug/*.jsonl.

const DEBUG_FLUSH_MS = 1000;
const DEBUG_SNAPSHOT_MS = 1000;
const DEBUG_OVERLAY_MS = 200;
const debugBuffer = [];

function debugLog(type, data) {
  if (!DEBUG) {
    return;
  }
  debugBuffer.push({ t: round2(clock), type, ...data });
}

function describeStranger(s) {
  return {
    id: s.id,
    char: s.character ? s.character.id : 'svg',
    state: s.state,
    behaviour: s.behaviour,
    senior: s.senior,
    mood: s.mood,
    progress: round2(s.progress),
    z: round2(s.z),
    lateral: Math.round(s.lateral),
    queued: s.queued,
    leaving: s.leaving,
    current: s === current(),
  };
}

function debugSnapshot() {
  return { holding, door: round2(doorOpen), bubble: bubbleText, strangers: strangers.map(describeStranger) };
}

function flushDebug() {
  if (debugBuffer.length === 0) {
    return;
  }
  const body = JSON.stringify(debugBuffer.splice(0));
  fetch('/debug/events', { method: 'POST', body, keepalive: true }).catch(() => {});
}

function markMoment() {
  debugLog('mark', debugSnapshot());
  flushDebug();
  const overlay = $('debug');
  overlay.classList.add('flash');
  setTimeout(() => overlay.classList.remove('flash'), 300);
}

function renderDebugOverlay() {
  const lines = [`t=${clock.toFixed(1)} holding=${holding} door=${doorOpen.toFixed(2)} speed=${TIME_SCALE}`];
  for (const s of strangers) {
    const d = describeStranger(s);
    lines.push(`${d.current ? '▶' : ' '} #${d.id} ${d.state.padEnd(8)} ${d.behaviour.padEnd(6)} p=${d.progress.toFixed(2)} z=${d.z.toFixed(2)} ${d.mood}${d.queued ? ' (waiting)' : ''}${d.leaving ? ' (leaving)' : ''}`);
  }
  $('debug-text').textContent = lines.join('\n');
}

function startDebug() {
  const overlay = document.createElement('div');
  overlay.id = 'debug';
  overlay.innerHTML = '<pre id="debug-text"></pre><button id="debug-mark" type="button">🐞 mark</button>';
  document.body.append(overlay);
  const markButton = $('debug-mark');
  markButton.addEventListener('pointerdown', e => {
    e.stopPropagation();
    markMoment();
  });
  markButton.addEventListener('pointerup', e => e.stopPropagation());
  addEventListener('keydown', e => {
    if (e.code === 'KeyM') {
      markMoment();
    }
  });
  addEventListener('error', e => debugLog('error', { message: e.message, line: e.lineno }));
  debugLog('session', {
    userAgent: navigator.userAgent,
    viewport: [innerWidth, innerHeight],
    params: location.search,
    characters: CHARACTERS.length,
  });
  setInterval(() => debugLog('snapshot', debugSnapshot()), DEBUG_SNAPSHOT_MS);
  setInterval(flushDebug, DEBUG_FLUSH_MS);
  setInterval(renderDebugOverlay, DEBUG_OVERLAY_MS);
  window.htd = { strangers, spawn, markMoment, debugSnapshot };
}

// ---------- input ----------

addEventListener('pointerdown', () => setHolding(true, 'pointer'));
addEventListener('pointerup', () => setHolding(false, 'pointerup'));
addEventListener('pointercancel', () => setHolding(false, 'pointercancel'));
document.documentElement.addEventListener('pointerleave', () => setHolding(false, 'pointerleave'));
addEventListener('blur', () => setHolding(false, 'blur'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    setHolding(false, 'hidden');
  }
});
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.code !== 'Space') {
    return;
  }
  e.preventDefault();
  if (!e.repeat) {
    setHolding(true, 'space');
  }
});
addEventListener('keyup', e => {
  if (e.code === 'Space') {
    setHolding(false, 'space');
  }
});

// ---------- loop ----------

let lastFrame = performance.now();

function frame(now) {
  const realDt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  update(realDt);
  renderDoor();
  renderStrangers();
  requestAnimationFrame(frame);
}

if (DEBUG) {
  startDebug();
}
buildHallway();
showCount();
setTimeout(preloadBystanders, BYSTANDER_PRELOAD_DELAY_MS);
requestAnimationFrame(frame);
