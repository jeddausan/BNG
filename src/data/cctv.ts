/** Fixed production cameras. Bathrooms have none on purpose. */
export interface Feed { name: string; pos: [number, number, number]; look: [number, number, number]; fov: number }
export const FEEDS: Feed[] = [
  { name: 'Sala', pos: [21.7, 2.55, 15.6], look: [16.2, 0.6, 12], fov: 68 },
  { name: 'Kusina', pos: [26.6, 2.55, 7.6], look: [21.8, 0.8, 3.6], fov: 72 },
  { name: 'Dining', pos: [22.4, 2.55, 8.5], look: [25.6, 0.5, 12.6], fov: 72 },
  { name: 'Sampaguita Room', pos: [9.6, 2.55, 7.6], look: [4.8, 0.4, 3.6], fov: 74 },
  { name: 'Narra Room', pos: [9.6, 2.55, 10.4], look: [4.8, 0.4, 14.4], fov: 74 },
  { name: 'Confession Room', pos: [17.75, 1.95, 7.3], look: [16.35, 0.95, 4.4], fov: 50 },
  { name: 'Activity Arena', pos: [24.6, 4.4, 27.7], look: [30.2, 0.5, 21.4], fov: 58 },
  { name: 'Courtyard', pos: [23.4, 5, 27.6], look: [11.5, 0, 21.2], fov: 62 },
];
