import type { EngineId, Skin } from './engines';

/** Which game each challenge and weekly task plays. `quiz` games are lists of questions, handled by the UI. */
export interface GameSpec { engine: EngineId | 'quiz'; how: string; skin: Skin; about?: 'cast' | 'trivia' }
const LAMAN = ['🧄', '🧅', '🍗', '🥔', '🌶️'], MALI = ['🩴', '🪳', '🧦', '🧼'];
export const GAMES: Record<string, GameSpec> = {
  takbo: { engine: 'lanes', how: 'I-tap ang kaliwa o kanan para umiwas. Bawal matamaan ng lumilipad na tsinelas.', skin: { a: '🏃', bad: ['🩴', '🪣', '🐕', '🚧'] } },
  hilahan: { engine: 'mash', how: 'Salitan: kaliwa, kanan, kaliwa, kanan. Bilisan para mahila ang kalaban.', skin: { a: '💪', b: '😤' } },
  quiz: { engine: 'quiz', about: 'trivia', how: 'Limang tanong, sampung segundo bawat isa. Tatlong tama para pumasa.', skin: {} },
  budgetan: { engine: 'budget', how: 'Pumili ng bibilhin. Ilapit ang total sa budget, pero huwag lalampas.', skin: { good: ['🍚', '🐟', '🥚', '🥬', '🍗', '🥫', '🍞', '🧄', '🍌'] } },
  tulay: { engine: 'stack', how: 'I-tap para ibagsak ang tabla sa ibabaw ng huli. Putol ang lumampas.', skin: {} },
  lutong: { engine: 'catch', how: 'I-drag ang kawali. Saluhin ang sangkap sa itaas, iwasan ang hindi pagkain.', skin: { good: LAMAN, bad: MALI } },
  adobo: { engine: 'hold', how: 'Pindutin para lumakas ang apoy, bitawan para humina. Manatili sa ginto.', skin: { a: '🔥' } },
  obra: { engine: 'pairs', how: 'Tandaan ang pwesto ng mga basura, saka hanapin ang magkapares.', skin: { good: ['🥫', '🧴', '📦', '📰', '🥤', '👕'] } },
  dula: { engine: 'rhythm', how: 'I-tap ang tamang arrow kapag tumapat sa linya.', skin: {} },
  birit: { engine: 'hold', how: 'Pindutin para tumaas ang boses, bitawan para bumaba. Sundan ang gintong nota.', skin: { a: '🎤', wild: true } },
  resibo: { engine: 'simon', how: 'Tandaan ang pagkakasunod, saka ulitin. Isang mali, tapos.', skin: { good: ['💔', '🍚', '🛁', '📣'] } },
  kapit: { engine: 'balance', how: 'Pindutin ang kaliwa o kanan para hindi matapon ang tray. May nanunulak!', skin: {} },
  planking: { engine: 'ring', how: 'I-tap kapag dumikit ang bilog. Sabay sa hinga, beh.', skin: { a: '😤' } },
  kilala: { engine: 'quiz', about: 'cast', how: 'Limang tanong tungkol sa mga kasama mo. Tatlong tama para pumasa.', skin: {} },
  // Weekly tasks
  sayaw: { engine: 'rhythm', how: 'I-tap ang tamang arrow kapag tumapat sa linya.', skin: {} },
  linis: { engine: 'whack', how: 'I-tap ang kalat bago mawala. Huwag galawin ang pusa.', skin: { good: ['🍌', '🧦', '🥤', '🍕', '🗑️'], bad: ['🐈', '🪴'] } },
  pawis: { engine: 'mash', how: 'Salitan: kaliwa, kanan, kaliwa, kanan. Huwag titigil!', skin: { a: '🏋️', b: '🥱' } },
  luto: { engine: 'catch', how: 'I-drag ang kawali. Saluhin ang sangkap sa itaas, iwasan ang hindi pagkain.', skin: { good: ['🐟', '🍅', '🍆', '🥬', '🍚'], bad: MALI } },
  halaman: { engine: 'plants', how: 'I-tap ang uhaw na halaman. Huwag lunurin ang basa pa.', skin: {} },
};
export const TRIVIA: [string, string, string, string, string][] = [
  ['Sino ang sumulat ng Noli Me Tangere?', 'Jose Rizal', 'Andres Bonifacio', 'Apolinario Mabini', 'Francisco Balagtas'], ['Ano ang pinakamataas na bundok sa Pilipinas?', 'Bundok Apo', 'Bundok Pulag', 'Bundok Makiling', 'Bundok Banahaw'],
  ['Saang probinsya ang Chocolate Hills?', 'Bohol', 'Cebu', 'Iloilo', 'Palawan'], ['Kailan ang Araw ng Kalayaan ng Pilipinas?', 'Hunyo 12', 'Hulyo 4', 'Agosto 21', 'Nobyembre 30'], ['Aling bulkan ang sikat sa halos perpektong hugis apa?', 'Mayon', 'Taal', 'Pinatubo', 'Kanlaon'],
  ['Sino ang sumulat ng Florante at Laura?', 'Francisco Balagtas', 'Jose Rizal', 'Julian Felipe', 'Marcelo del Pilar'], ['Sino ang kompositor ng Lupang Hinirang?', 'Julian Felipe', 'Jose Palma', 'Ryan Cayabyab', 'Levi Celerio'], ['Ano ang karaniwang pampaasim ng sinigang?', 'Sampalok', 'Asukal', 'Gata', 'Toyo'],
  ['Bumili ka ng ₱365, binayaran mo ng ₱1,000. Magkano ang sukli?', '₱635', '₱645', '₱735', '₱535'], ['Tatlong turon, ₱45. Magkano ang pito?', '₱105', '₱90', '₱115', '₱135'], ['Kung Lunes kahapon, anong araw bukas?', 'Miyerkules', 'Martes', 'Huwebes', 'Linggo'], ['Ano ang susunod: 2, 6, 12, 20, ...?', '30', '28', '26', '32'],
  ['Ilang letra ang salitang KALOKOHAN?', '9', '8', '10', '7'], ['Walong pandesal, hati-hati ang apat na tao. Kinain mo ang sa katabi mo. Ilan ang nakain mo?', '4', '2', '3', '6'], ['Saan matatagpuan ang sikat na hagdan-hagdang palayan ng Banaue?', 'Ifugao', 'Benguet', 'Batangas', 'Quezon'],
];
