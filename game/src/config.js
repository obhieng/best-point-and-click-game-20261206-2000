// The Keeper's Letter — scene data: hotspots, dialogue and story flags.
// One scene: the lighthouse keeper's study on a storm night.

export const VIEW = { w: 1280, h: 720 };

// Hotspots: rects in canvas space, drawn with a shimmer so they look usable.
export const HOTSPOTS = [
  { id: 'key', label: 'Brass Key', x: 468, y: 428, w: 76, h: 44 },
  { id: 'drawer', label: 'Locked Drawer', x: 556, y: 498, w: 148, h: 86 },
  { id: 'window', label: 'Storm Window', x: 84, y: 64, w: 296, h: 316 },
  { id: 'portrait', label: "Grandfather's Portrait", x: 556, y: 66, w: 148, h: 156 },
  { id: 'fireplace', label: 'Fireplace', x: 1004, y: 448, w: 216, h: 196 },
  { id: 'mira', label: 'Mira, the Keeper', x: 860, y: 330, w: 120, h: 290 },
];

export const DIALOGUE = {
  intro: [
    { who: 'Mira', text: 'The lamp is going dark, and Grandfather\u2019s letter holds the way to relight it. It is somewhere in this room.' },
    { who: 'Mira', text: 'Find the letter before the storm takes the light. Click what looks usable \u2014 and mind the locked drawer.' },
  ],
  keyTaken: [
    { who: 'Mira', text: 'The brass key \u2014 cold as the sea. It must fit the drawer.' },
  ],
  drawerLocked: [
    { who: 'Mira', text: 'Locked. The keyhole is shaped like a wave. I need the key first.' },
  ],
  drawerOpened: [
    { who: 'Mira', text: 'It opens! There \u2014 the letter, in Grandfather\u2019s handwriting.' },
  ],
  letterTaken: [
    { who: 'Mira', text: 'The letter \u2014 \u201cFor the keeper who comes after me.\u201d Give it to me, and we will read it together.' },
  ],
  windowFirst: [
    { who: 'Mira', text: 'The storm has not eased since dusk. The beam sweeps, but it is dimming \u2014 the lamp is starving.' },
  ],
  windowAgain: [
    { who: 'Mira', text: 'Rain on the glass, and the sea climbing the rocks. We have one night, maybe less.' },
  ],
  portraitFirst: [
    { who: 'Mira', text: 'Grandfather kept this light for forty years. He left a letter for whoever came after him. That is me now.' },
  ],
  portraitAgain: [
    { who: 'Mira', text: 'His eyes follow the lamp, even in paint. I will not be the keeper who lets it go dark.' },
  ],
  fireplaceFirst: [
    { who: 'Mira', text: 'The fire is the only warm thing in the house tonight. It will not relight the lamp, though.' },
  ],
  fireplaceAgain: [
    { who: 'Mira', text: 'Warm hands, cold feet. The kettle can wait \u2014 the lamp cannot.' },
  ],
  miraIdle: [
    { who: 'Mira', text: 'The drawer, the desk, the window \u2014 the answer is in this room. I can feel it.' },
  ],
  miraAfterKey: [
    { who: 'Mira', text: 'You have the key. The drawer is waiting.' },
  ],
  miraAfterLetter: [
    { who: 'Mira', text: 'Read it with me? No \u2014 give me the letter, and I will read it aloud by the lamp.' },
  ],
  ending: [
    { who: 'Mira', text: '\u201cTrim the wick, turn the lens to the north star, and the light will remember its way home.\u201d' },
    { who: 'Mira', text: 'The light is ours again. Thank you, keeper. The End.' },
  ],
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
