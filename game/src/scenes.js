// Twinlight Atlas — scene catalogue.
// Every scene is drawn twice from one procedural definition (see art.js):
// the left panel is the original, the right panel applies each listed
// difference. Coordinates are normalised to the panel (0..1 on both axes);
// r is the click tolerance in panel pixels (panels are 600x560).

export const PANEL_W = 600;
export const PANEL_H = 560;

export const SCENES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    place: 'Chapter 1 · Dusk at the quay',
    seconds: 150,
    blurb: 'Fishing boats come home under the first lanterns.',
    diffs: [
      { id: 'lighthouse-stripe', x: 0.835, y: 0.30, r: 44, label: 'the lighthouse stripe changed colour' },
      { id: 'sail-flag', x: 0.295, y: 0.565, r: 40, label: 'a flag vanished from the tall sail' },
      { id: 'bright-star', x: 0.135, y: 0.135, r: 38, label: 'the brightest star went out' },
      { id: 'string-lantern', x: 0.50, y: 0.205, r: 40, label: 'one harbour lantern turned violet' },
      { id: 'lit-window', x: 0.175, y: 0.445, r: 38, label: 'a quay window went dark' },
      { id: 'gull', x: 0.615, y: 0.155, r: 40, label: 'a gull flew away' },
      { id: 'buoy', x: 0.685, y: 0.83, r: 42, label: 'the mooring buoy changed colour' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market Row',
    place: 'Chapter 2 · Stalls and string lights',
    seconds: 160,
    blurb: 'Fruit, jars and paper lanterns crowd the lane.',
    diffs: [
      { id: 'awning', x: 0.50, y: 0.335, r: 46, label: 'the middle awning was re-striped' },
      { id: 'fruit-pile', x: 0.205, y: 0.635, r: 44, label: 'the apple pile became oranges' },
      { id: 'paper-lantern', x: 0.745, y: 0.19, r: 40, label: 'a paper lantern is missing' },
      { id: 'shop-sign', x: 0.845, y: 0.42, r: 40, label: 'the shop sign changed its emblem' },
      { id: 'market-cat', x: 0.36, y: 0.80, r: 42, label: 'the market cat changed its coat' },
      { id: 'spice-jars', x: 0.668, y: 0.66, r: 42, label: 'a spice jar changed colour' },
      { id: 'bunting-flag', x: 0.155, y: 0.175, r: 38, label: 'a bunting flag dropped off' },
    ],
  },
  {
    id: 'clocktower',
    name: 'Clocktower Square',
    place: 'Chapter 3 · Noon in the old town',
    seconds: 160,
    blurb: 'Pigeons, balloons and a fountain that never rests.',
    diffs: [
      { id: 'clock-hands', x: 0.50, y: 0.20, r: 44, label: 'the clock tells a different time' },
      { id: 'balloon', x: 0.815, y: 0.36, r: 42, label: 'one balloon changed colour' },
      { id: 'apple-tree', x: 0.155, y: 0.536, r: 46, label: 'the apples left the tree' },
      { id: 'fountain-arc', x: 0.50, y: 0.72, r: 46, label: 'a fountain jet dried up' },
      { id: 'shutters', x: 0.27, y: 0.437, r: 40, label: 'the shutters were repainted' },
      { id: 'pigeon', x: 0.665, y: 0.845, r: 40, label: 'a pigeon strutted off' },
      { id: 'flower-bed', x: 0.85, y: 0.91, r: 44, label: 'the flower bed changed colour' },
    ],
  },
  {
    id: 'rooftops',
    name: 'Rooftop Gardens',
    place: 'Chapter 4 · Sunset above the streets',
    seconds: 170,
    blurb: 'Laundry, chimneys and cats own the skyline.',
    diffs: [
      { id: 'laundry', x: 0.30, y: 0.339, r: 44, label: 'a shirt on the line changed colour' },
      { id: 'roof-cat', x: 0.72, y: 0.565, r: 42, label: 'the rooftop cat slipped away' },
      { id: 'smoke', x: 0.155, y: 0.335, r: 42, label: 'a chimney stopped smoking' },
      { id: 'flower-pots', x: 0.545, y: 0.755, r: 44, label: 'the potted flowers changed colour' },
      { id: 'attic-window', x: 0.855, y: 0.685, r: 40, label: 'an attic window lit up' },
      { id: 'weather-vane', x: 0.50, y: 0.175, r: 40, label: 'the weather vane swung around' },
      { id: 'string-bulb', x: 0.672, y: 0.363, r: 38, label: 'a string bulb burned out' },
    ],
  },
  {
    id: 'canal',
    name: 'Festival Canal',
    place: 'Chapter 5 · Fireworks over the water',
    seconds: 180,
    blurb: 'The whole city floats out for the last night of the fair.',
    diffs: [
      { id: 'firework', x: 0.24, y: 0.17, r: 48, label: 'a firework burst changed colour' },
      { id: 'boat-lantern', x: 0.50, y: 0.665, r: 42, label: 'the boat lantern turned green' },
      { id: 'bridge-lamp', x: 0.50, y: 0.435, r: 40, label: 'a bridge lamp went out' },
      { id: 'canal-bunting', x: 0.765, y: 0.379, r: 40, label: 'a bunting flag changed colour' },
      { id: 'canal-window', x: 0.135, y: 0.46, r: 40, label: 'a canal-house window went dark' },
      { id: 'moon-reflection', x: 0.845, y: 0.845, r: 44, label: 'the moon left the water' },
      { id: 'duck', x: 0.30, y: 0.85, r: 42, label: 'a duck paddled away' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
