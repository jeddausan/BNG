import type { RoomId } from '../sim/types';

/** All units are metres. x runs west to east, z runs north to south. facing 0 = south, PI = north, PI/2 = east. */
export const LOT = { w: 36, d: 28 };
export const S = 0, N = Math.PI, E = Math.PI / 2, W = -Math.PI / 2;

export interface RoomDef { id: RoomId; name: string; x0: number; z0: number; x1: number; z1: number; outdoor?: boolean }
// First match wins, so nested areas are listed before the area that surrounds them.
export const ROOMS: RoomDef[] = [
  { id: 'bedroomA', name: 'Sampaguita Room', x0: 2, z0: 2, x1: 10, z1: 8 },
  { id: 'bedroomB', name: 'Narra Room', x0: 2, z0: 10, x1: 10, z1: 16 },
  { id: 'bathA', name: 'Banyo 1', x0: 10, z0: 2, x1: 14, z1: 8 },
  { id: 'bathB', name: 'Banyo 2', x0: 10, z0: 10, x1: 14, z1: 16 },
  { id: 'confession', name: 'Confession Room', x0: 14, z0: 2, x1: 19, z1: 8 },
  { id: 'kitchen', name: 'Kusina', x0: 19, z0: 2, x1: 27, z1: 8 },
  { id: 'laundry', name: 'Laundry', x0: 27, z0: 2, x1: 31, z1: 8 },
  { id: 'storage', name: 'Bodega', x0: 31, z0: 2, x1: 34, z1: 8 },
  { id: 'hall', name: 'Hallway', x0: 2, z0: 8, x1: 14, z1: 10 },
  { id: 'living', name: 'Sala', x0: 14, z0: 8, x1: 22, z1: 16 },
  { id: 'dining', name: 'Dining Area', x0: 22, z0: 8, x1: 28, z1: 16 },
  { id: 'gym', name: 'Gym', x0: 28, z0: 8, x1: 34, z1: 16 },
  { id: 'corridor', name: 'Production Corridor', x0: 0.5, z0: 0.5, x1: 34, z1: 2 }, { id: 'corridor', name: 'Production Corridor', x0: 0.5, z0: 2, x1: 2, z1: 16 },
  { id: 'pool', name: 'Pool Area', x0: 9.5, z0: 18, x1: 21, z1: 28, outdoor: true },
  { id: 'activity', name: 'Activity Arena', x0: 24, z0: 18, x1: 36, z1: 28, outdoor: true },
  { id: 'garden', name: 'Garden', x0: 0, z0: 17, x1: 9.5, z1: 28, outdoor: true },
  { id: 'lanai', name: 'Lanai', x0: 0, z0: 0, x1: 36, z1: 28, outdoor: true },
];
export const ROOM_NAME = Object.fromEntries(ROOMS.map((r) => [r.id, r.name])) as Record<RoomId, string>;
export function roomAt(x: number, z: number): RoomId {
  for (const r of ROOMS) if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r.id;
  return 'lanai';
}

/** Axis-aligned wall runs. `gaps` are openings along the run; `glass` runs render as sliding glass. */
export interface WallDef { x0: number; z0: number; x1: number; z1: number; ext?: 'n' | 's' | 'e' | 'w'; gaps?: { a: number; b: number; open?: boolean }[]; windows?: [number, number][] }
export const WALLS: WallDef[] = [
  // Production corridor: crew-only passage behind the one-way glass, entered from the lanai or the laundry.
  { x0: 0.5, z0: 0.5, x1: 34, z1: 0.5 }, { x0: 0.5, z0: 0.5, x1: 0.5, z1: 16 }, { x0: 34, z0: 0.5, x1: 34, z1: 2 }, { x0: 0.5, z0: 16, x1: 2, z1: 16, gaps: [{ a: 0.5, b: 1.5 }] },
  { x0: 2, z0: 2, x1: 34, z1: 2, ext: 'n', gaps: [{ a: 30, b: 31 }], windows: [[4.4, 5.6], [8.4, 9.6], [16.9, 18.7], [22.3, 25.5]] },
  { x0: 2, z0: 2, x1: 2, z1: 16, ext: 'w', windows: [[4, 6], [8.3, 9.7], [12, 14]] },
  { x0: 34, z0: 2, x1: 34, z1: 16, ext: 'e', windows: [[9, 15]] },
  { x0: 2, z0: 16, x1: 34, z1: 16, ext: 's', gaps: [{ a: 19.5, b: 21.5 }, { a: 24, b: 26 }, { a: 30, b: 31.5 }], windows: [[3, 9], [15, 18.5]] },
  { x0: 2, z0: 8, x1: 19, z1: 8, gaps: [{ a: 6, b: 7 }, { a: 11.5, b: 12.5 }, { a: 16, b: 17 }] },
  { x0: 19, z0: 8, x1: 34, z1: 8, gaps: [{ a: 20.5, b: 26, open: true }] },
  { x0: 2, z0: 10, x1: 14, z1: 10, gaps: [{ a: 6, b: 7 }, { a: 11.5, b: 12.5 }] },
  { x0: 10, z0: 2, x1: 10, z1: 8 }, { x0: 10, z0: 10, x1: 10, z1: 16 },
  { x0: 14, z0: 2, x1: 14, z1: 8 }, { x0: 14, z0: 10, x1: 14, z1: 16 },
  { x0: 19, z0: 2, x1: 19, z1: 8 },
  { x0: 27, z0: 2, x1: 27, z1: 8, gaps: [{ a: 5, b: 6 }] },
  { x0: 31, z0: 2, x1: 31, z1: 8, gaps: [{ a: 5, b: 6 }] },
  { x0: 28, z0: 8, x1: 28, z1: 16, gaps: [{ a: 11, b: 13 }] },
];

export type ObjType =
  | 'bed' | 'nightstand' | 'wardrobe' | 'shower' | 'sink' | 'toilet' | 'confessChair' | 'camera'
  | 'fridge' | 'stove' | 'counter' | 'kitchenSink' | 'island' | 'washer' | 'ironing' | 'shelf' | 'crate'
  | 'sofa' | 'armchair' | 'coffeeTable' | 'tv' | 'karaoke' | 'diningTable' | 'chair' | 'treadmill' | 'bench' | 'weights' | 'yogaMat' | 'punchbag'
  | 'lounger' | 'poolWater' | 'plantBed' | 'hammock' | 'firepit' | 'logSeat' | 'tree' | 'palm' | 'plant' | 'backdrop' | 'podium' | 'standSpot' | 'stageSpot' | 'grill' | 'broom' | 'rulebook' | 'vanity' | 'buzzer' | 'rack';

export interface Slot { x: number; z: number; face: number; pose: string; y?: number }
export interface HouseObject { id: string; type: ObjType; name: string; x: number; z: number; w: number; d: number; rot: number; solid: boolean; slots: Slot[] }

const list: HouseObject[] = [];
/** w/d are the world-space footprint (already rotated). Slot offsets are world-space from the centre. */
function add(type: ObjType, name: string, x: number, z: number, w: number, d: number, rot = 0, slots: [number, number, number, string, number?][] = [], solid = true) {
  const n = list.filter((o) => o.type === type).length + 1;
  list.push({ id: `${type}${n}`, type, name, x, z, w, d, rot, solid, slots: slots.map(([sx, sz, face, pose, y]) => ({ x: x + sx, z: z + sz, face, pose, y })) });
}

// Bedrooms: four beds each. The two outer beds are double-deckers, so eight frames sleep a full cast of twelve.
export const isBunk = (id: string) => ['bed1', 'bed4', 'bed5', 'bed8'].includes(id);
for (const [z, f] of [[3, S], [15, N]] as const) for (const x of [3, 5, 7, 9]) add('bed', x === 3 || x === 9 ? 'Double-deck' : 'Kama', x, z, 1, 2, f, [[0, 0, f, 'sleep', 0.55], ...(x === 3 || x === 9 ? [[0, 0, f, 'sleep', 1.6] as [number, number, number, string, number]] : [])]);
/** Bed numbers 9 to 12 are the upper bunks. */
export const bedOf = (n: number): { obj: string; slot: number } => (n <= 8 ? { obj: `bed${n}`, slot: 0 } : { obj: ['bed1', 'bed4', 'bed5', 'bed8'][(n - 9) % 4], slot: 1 });
for (const x of [2.75, 8.75]) { add('vanity', 'Vanity mirror', x, 7.75, 1, 0.5, N, [[0, -0.75, S, 'wash']]); add('vanity', 'Vanity mirror', x, 10.25, 1, 0.5, S, [[0, 0.75, N, 'wash']]); }
for (const x of [4, 6, 8]) { add('nightstand', 'Side table', x, 2.25, 0.5, 0.5); add('nightstand', 'Side table', x, 15.75, 0.5, 0.5, N); }
add('wardrobe', 'Aparador', 4.75, 7.75, 1.5, 0.5, N); add('wardrobe', 'Aparador', 4.75, 10.25, 1.5, 0.5);
// Bathrooms
add('shower', 'Shower', 11, 2.5, 1, 1, S, [[0, 0, S, 'shower']]); add('shower', 'Shower', 13, 2.5, 1, 1, S, [[0, 0, S, 'shower']]);
add('sink', 'Lababo', 13.75, 5, 0.5, 1, W, [[-0.5, 0, E, 'wash']]); add('toilet', 'CR', 10.5, 5.75, 1, 0.5, E, [[0.1, 0, E, 'sit', 0.42]]);
add('shower', 'Shower', 11, 15.5, 1, 1, N, [[0, 0, N, 'shower']]); add('shower', 'Shower', 13, 15.5, 1, 1, N, [[0, 0, N, 'shower']]);
add('sink', 'Lababo', 13.75, 12.5, 0.5, 1, W, [[-0.5, 0, E, 'wash']]); add('toilet', 'CR', 10.5, 13.25, 1, 0.5, E, [[0.1, 0, E, 'sit', 0.42]]);
// Confession room
add('confessChair', 'Trono ng Chismis', 16.5, 4.5, 1, 1, S, [[0, 0, S, 'sit', 0.46]]); add('camera', 'Production camera', 15, 6.75, 0.5, 0.5, N);
add('camera', 'Studio camera', 17.75, 0.75, 0.5, 0.5, S); for (const x of [6.25, 24.25]) add('rack', 'Monitor rack', x, 0.75, 1.5, 0.5, S); add('camera', 'Studio camera', 0.75, 12.75, 0.5, 0.5, E);
// Kitchen
add('fridge', 'Ref', 19.5, 2.5, 1, 1, S, [[0, 1, N, 'reach']]); add('counter', 'Counter', 20.5, 2.5, 1, 1);
add('stove', 'Kalan', 21.5, 2.5, 1, 1, S, [[0, 0.95, N, 'cook']]); add('counter', 'Counter', 22.5, 2.5, 1, 1);
add('kitchenSink', 'Lababo sa kusina', 23.5, 2.5, 1, 1, S, [[0, 0.95, N, 'washdish']]); add('counter', 'Counter', 25, 2.5, 2, 1);
add('island', 'Kitchen island', 23, 5.5, 3, 1, S, [[-0.9, 0.85, N, 'cook'], [0.9, 0.85, N, 'cook']]);
// Utility
add('washer', 'Washing machine', 28, 2.5, 1, 1, S, [[0, 1, N, 'reach']]); add('washer', 'Dryer', 29, 2.5, 1, 1, S, [[0, 1, N, 'reach']]);
add('ironing', 'Plantsahan', 29.25, 6.75, 1.5, 0.5, S, [[0, -0.55, S, 'clean']]);
add('shelf', 'Estante ng supplies', 32.5, 2.5, 3, 1, S, [[-0.6, 1, N, 'reach'], [0.6, 1, N, 'reach']]); add('crate', 'Mga kahon', 33.25, 7.25, 1, 1);
add('broom', 'Walis at mop', 27.25, 7.25, 0.5, 0.5);
// Living room
add('tv', 'TV', 14.5, 13, 1, 2, E); add('karaoke', 'Karaoke', 14.5, 10.5, 1, 1, S, [[0, 1, N, 'sing'], [1, 0.9, N, 'dance']]);
add('sofa', 'Sofa', 18.5, 13, 1, 3, W, [[-0.05, -0.95, W, 'sit', 0.46], [-0.05, 0, W, 'sit', 0.46], [-0.05, 0.95, W, 'sit', 0.46]]);
add('sofa', 'Sofa', 16.5, 15.5, 3, 1, N, [[-0.95, -0.05, N, 'sit', 0.46], [0, -0.05, N, 'sit', 0.46], [0.95, -0.05, N, 'sit', 0.46]]);
add('armchair', 'Armchair', 16.5, 10.5, 1, 1, S, [[0, 0.05, S, 'sit', 0.46]]); add('armchair', 'Armchair', 18.5, 10.5, 1, 1, S, [[0, 0.05, S, 'sit', 0.46]]);
add('coffeeTable', 'Coffee table', 16.5, 13, 1, 2);
// The Book of Violations stands where everyone passes it on the way to the pool.
add('rulebook', 'House Rulebook', 23.25, 15.25, 0.5, 0.5, N, [[0, -0.8, S, 'read']]);
// Dining
add('diningTable', 'Hapag-kainan', 25, 12, 2, 4);
for (const z of [10.75, 11.75, 12.25, 13.25]) { const zz = z === 11.75 ? 11.6 : z === 12.25 ? 12.4 : z; add('chair', 'Upuan', 23.75, z, 0.5, 0.5, E, [[0.05, zz - z, E, 'sit', 0.46]]); add('chair', 'Upuan', 26.25, z, 0.5, 0.5, W, [[-0.05, zz - z, W, 'sit', 0.46]]); }
// One seat at each end makes ten.
add('chair', 'Upuan', 25, 9.75, 1, 0.5, S, [[0, 0.05, S, 'sit', 0.46]]); add('chair', 'Upuan', 25, 14.25, 1, 0.5, N, [[0, -0.05, N, 'sit', 0.46]]);
// Gym
add('treadmill', 'Treadmill', 29.5, 9.5, 1, 2, N, [[0, 0.1, N, 'run', 0.18]]); add('treadmill', 'Treadmill', 31, 9.5, 1, 2, N, [[0, 0.1, N, 'run', 0.18]]);
add('bench', 'Bench press', 33, 10, 1, 2, S, [[0, 0.1, S, 'benchpress', 0.5]]); add('weights', 'Dumbbell rack', 33.5, 13, 1, 2, W, [[-1, 0, E, 'lift']]);
add('yogaMat', 'Yoga mat', 32, 14.75, 1, 2, S, [[0, 0, S, 'stretch']], false); add('punchbag', 'Punching bag', 29, 14.75, 0.5, 0.5, S, [[0.6, 0, W, 'punch']]);
// Pool
add('poolWater', 'Swimming pool', 15, 23, 10, 6, S, [[-3, -1, E, 'swim', -0.95], [0, 1, W, 'swim', -0.95], [2.8, -0.6, S, 'swim', -0.95], [-1.2, 0.2, E, 'swim', -0.95]]);
for (const x of [11, 13, 16, 18]) add('lounger', 'Lounger', x, 19, 1, 2, S, [[0, -0.1, S, 'lounge', 0.42]]);
// Garden
add('plantBed', 'Gulayan', 1.5, 20, 1, 3, E, [[1, -0.7, W, 'water'], [1, 0.7, W, 'water']]);
add('firepit', 'Bonfire', 5.5, 22, 1, 1);
for (const [dx, dz, f] of [[0, -1.75, S], [0, 1.75, N], [-1.75, 0, E], [1.75, 0, W]] as const) add('logSeat', 'Bangko', 5.5 + dx, 22 + dz, dx ? 0.5 : 1.5, dx ? 1.5 : 0.5, f, dx ? [[0, -0.35, f, 'sit', 0.42], [0, 0.35, f, 'sit', 0.42]] : [[-0.35, 0, f, 'sit', 0.42], [0.35, 0, f, 'sit', 0.42]]);
add('hammock', 'Duyan', 3, 26, 2.5, 1, S, [[0, 0, E, 'lounge', 0.62]]); add('grill', 'Ihawan', 8, 18.5, 1, 0.5, S, [[0, 0.75, N, 'cook']]);
// Activity area
add('backdrop', 'Entablado', 29.5, 18.75, 8, 0.5);
add('stageSpot', 'Practice spot', 29.5, 22, 1, 1, S, [[-2.5, -0.5, S, 'dance'], [0, -0.8, S, 'dance'], [2.5, -0.5, S, 'dance'], [-1.2, 1, S, 'dance'], [1.2, 1, S, 'dance']], false);
add('buzzer', 'Weekly task buzzer', 25.25, 20, 0.5, 0.5, S, [[0, 0.75, N, 'reach']]);
// Decor
for (const [x, z] of [[1, 27.25], [8.75, 26.75], [35, 27], [35, 18.5], [1, 17.75]] as const) add('palm', 'Niyog', x, z, 0.5, 0.5);
for (const [x, z] of [[21.75, 8.25], [14.25, 9.75], [27.75, 15.25], [18.75, 2.25], [22.25, 15.25], [18.75, 15.25], [9.75, 21], [21.25, 26.25]] as const) add('plant', 'Halaman', x, z, 0.5, 0.5);
for (const [x, z] of [[1, 24], [35, 25.5]] as const) add('tree', 'Mangga', x, z, 0.5, 0.5);

export const OBJECTS: readonly HouseObject[] = list;
export const OBJ = new Map(list.map((o) => [o.id, o]));
export const objectsOf = (...types: ObjType[]) => list.filter((o) => types.includes(o.type));

/** Where the cast gathers for announcements and games. */
export const GATHER: Record<'living' | 'activity' | 'pool', Slot[]> = {
  living: [
    ...objectsOf('sofa', 'armchair').flatMap((o) => o.slots),
    { x: 20.25, z: 11.25, face: W, pose: 'stand' }, { x: 20.25, z: 12.75, face: W, pose: 'stand' }, { x: 20.25, z: 14.25, face: W, pose: 'stand' }, { x: 21.25, z: 13.25, face: W, pose: 'stand' },
  ],
  activity: [0, 1].flatMap((r) => [0, 1, 2, 3, 4, 5].map((i) => ({ x: 26.25 + i * 1.3, z: 20.75 + r * 2, face: S, pose: 'stand' }))),
  pool: [...Array(12)].map((_, i) => ({ x: 10.75 + (i % 6) * 1.6, z: i < 6 ? 17.25 : 26.75, face: i < 6 ? S : N, pose: 'dance' })),
};
export const GATE = { x: 22.75, z: 27.75 };
