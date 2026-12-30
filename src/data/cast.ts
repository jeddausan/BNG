import type { HousemateProfile, SkillId, TraitId, VoiceId } from '../sim/types';

export const VOICE_INFO: Record<VoiceId, { name: string; blurb: string; color: string }> = {
  marites: { name: 'Marites', blurb: 'Laging may source. Minsan verified pa.', color: '#ff4fa3' },
  kanal_comedian: { name: 'Kanal Comedian', blurb: 'Punchline muna bago almusal.', color: '#ffb52e' },
  quiet_observer: { name: 'Quiet Observer', blurb: 'Tahimik, pero may resibo.', color: '#8a7cf0' },
  drama_magnet: { name: 'Drama Royalty', blurb: 'Lahat ng bagay, season finale.', color: '#e8486b' },
  flirt: { name: 'Flirt', blurb: 'Ngiti pa lang, may storyline na.', color: '#ff7a59' },
  competitive: { name: 'Competitive', blurb: 'Nandito para manalo. Period.', color: '#3aa0ff' },
  soft_hearted: { name: 'Soft-hearted', blurb: 'Unang lumalapit pag may umiiyak.', color: '#4fc88a' },
  clout_chaser: { name: 'Clout Chaser', blurb: 'Kung walang camera, nangyari ba talaga?', color: '#d65cf0' },
  strategist: { name: 'Strategist', blurb: 'Tatlong hakbang nang nauna sa iyo.', color: '#4a6cf7' },
  peacekeeper: { name: 'Peacekeeper', blurb: 'Pag-usapan natin, huwag pagsigawan.', color: '#2bb7b3' },
};

const T = (s: number, c: number, e: number, h: number, a: number, i: number, p: number, o: number): Record<TraitId, number> =>
  ({ sociability: s, confidence: c, empathy: e, humor: h, ambition: a, impulsiveness: i, patience: p, honesty: o });
const K = (co: number, cl: number, pe: number, sp: number, cr: number, le: number, ne: number, wi: number): Record<SkillId, number> =>
  ({ cooking: co, cleaning: cl, performance: pe, sports: sp, crafting: cr, leadership: le, negotiation: ne, wits: wi });

export const CAST: HousemateProfile[] = [
  { id: 'mika', name: 'Mika Dela Cruz', nickname: 'Mika', age: 20, gender: 'f', likes: ['m'], hometown: 'Cavite', occupation: 'Student', tagline: 'Marites Queen', voice: 'marites',
    bio: 'Kilala niya ang buong barangay bago pa sila magpakilala. Mabilis makiramdam, mas mabilis magkuwento.', traits: T(88, 66, 58, 70, 52, 68, 40, 55), skills: K(35, 40, 62, 38, 48, 45, 66, 64),
    goal: 'Mapag-aral ang bunsong kapatid', fear: 'Maiwan sa usapan', secret: 'Ako ang admin ng anonymous confessions page ng school namin', hobbies: ['chismis', 'K-drama', 'pagsasayaw'],
    look: { skin: '#e0a985', hair: 'longwavy', hairColor: '#2a1a16', top: 'crop', topColor: '#f6c12b', accent: '#ffffff', bottom: 'jeans', bottomColor: '#4a78b8', shoes: '#f4f4f4', accessory: 'earrings', height: 1.6, build: 0.3 } },
  { id: 'jolo', name: 'Jolo Ramirez', nickname: 'Jolo', age: 24, gender: 'm', likes: ['f'], hometown: 'Iloilo', occupation: 'Events Host', tagline: 'Hari ng Hirit', voice: 'kanal_comedian',
    bio: 'Emcee sa kasal, binyag at minsan sa pila sa bangko. Tumatawa kahit may iniinda.', traits: T(80, 74, 55, 95, 50, 72, 46, 60), skills: K(42, 30, 82, 48, 35, 50, 60, 52),
    goal: 'Makapagpatayo ng sariling comedy bar', fear: 'Matahimik ang lahat pagkatapos ng joke ko', secret: 'Hindi ako nagpaalam sa boss ko bago pumasok dito', hobbies: ['karaoke', 'basketball', 'stand-up'],
    look: { skin: '#d39a73', hair: 'mop', hairColor: '#17120f', top: 'jacket', topColor: '#1f7a4a', accent: '#f1efe6', bottom: 'shorts', bottomColor: '#23262e', shoes: '#f2f2f2', accessory: 'none', height: 1.72, build: 0.45 } },
  { id: 'aya', name: 'Aya Santos', nickname: 'Aya', age: 23, gender: 'f', likes: ['m', 'f'], hometown: 'Baguio', occupation: 'Nursing Graduate', tagline: 'Sweetheart ng Bahay', voice: 'soft_hearted',
    bio: 'May baong band-aid at magandang salita para sa lahat. Umiiyak din pag walang nakatingin.', traits: T(62, 48, 94, 50, 48, 34, 82, 80), skills: K(66, 72, 48, 40, 60, 44, 58, 60),
    goal: 'Makapag-review at makapasa sa board exam', fear: 'Makasakit ng taong mahalaga', secret: 'Dalawang beses na akong umatras sa kasal', hobbies: ['baking', 'journaling', 'halaman'],
    look: { skin: '#ecbd9a', hair: 'long', hairColor: '#1d1413', top: 'tank', topColor: '#d2447f', accent: '#ffffff', bottom: 'skirt', bottomColor: '#34508c', shoes: '#ffffff', accessory: 'none', height: 1.58, build: 0.32 } },
  { id: 'ken', name: 'Ken Villanueva', nickname: 'Ken', age: 25, gender: 'm', likes: ['f'], hometown: 'Davao', occupation: 'Graphic Artist', tagline: 'Tahimik Pero May Resibo', voice: 'quiet_observer',
    bio: 'Tatlong salita kada araw, pero yung isa doon tatagos. Nagdo-drawing ng mga kasama nang palihim.', traits: T(28, 52, 64, 62, 46, 22, 80, 84), skills: K(50, 56, 38, 44, 90, 36, 42, 82),
    goal: 'Makapaglabas ng sariling komiks', fear: 'Magsalita sa harap ng marami', secret: 'May sketchbook ako ng nakakatawang drawing ng buong cast', hobbies: ['drawing', 'video games', 'kape'],
    look: { skin: '#dba67f', hair: 'quiff', hairColor: '#1a1413', top: 'hoodie', topColor: '#7a4fd0', accent: '#cbb6ff', bottom: 'joggers', bottomColor: '#2b2d38', shoes: '#ececec', accessory: 'none', height: 1.74, build: 0.35 } },
  { id: 'macoy', name: 'Marco Salazar', nickname: 'Macoy', age: 27, gender: 'm', likes: ['f'], hometown: 'Cebu', occupation: 'Fitness Coach', tagline: 'Walang Uurungan', voice: 'competitive',
    bio: 'Gumigising nang alas-singko para mag-push up. Ayaw matalo, kahit sa bato-bato-pick.', traits: T(58, 90, 36, 42, 94, 66, 34, 72), skills: K(44, 38, 40, 95, 42, 70, 38, 50),
    goal: 'Libreng gym para sa kabataan ng barangay namin', fear: 'Matawag na mahina', secret: 'Takot na takot ako sa butiki', hobbies: ['pagbubuhat', 'boxing', 'meal prep'],
    look: { skin: '#c98d66', hair: 'undercut', hairColor: '#14100e', top: 'tank', topColor: '#22242c', accent: '#8a8f9c', bottom: 'shorts', bottomColor: '#2f3340', shoes: '#e94b3c', accessory: 'chain', height: 1.8, build: 0.95 } },
  { id: 'trixie', name: 'Trixie Buenaventura', nickname: 'Trixie', age: 24, gender: 'f', likes: ['m'], hometown: 'Pampanga', occupation: 'Theater Actress', tagline: 'Best Actress sa Sala', voice: 'drama_magnet',
    bio: 'Umiiyak sa cue, at minsan kahit walang cue. Malaki ang boses, mas malaki ang puso.', traits: T(74, 80, 60, 56, 70, 88, 24, 66), skills: K(58, 32, 95, 42, 50, 48, 46, 48),
    goal: 'Lumabas sa sarili kong musical', fear: 'Mawala sa spotlight', secret: 'Peke ang British accent sa audition tape ko', hobbies: ['pag-arte', 'pagkanta', 'thrift shopping'],
    look: { skin: '#e8b591', hair: 'ponytail', hairColor: '#4a2418', top: 'crop', topColor: '#e8486b', accent: '#ffd1dc', bottom: 'skirt', bottomColor: '#2c2f3d', shoes: '#ffffff', accessory: 'earrings', height: 1.64, build: 0.3 } },
  { id: 'gab', name: 'Gabriel Lorenzo', nickname: 'Gab', age: 28, gender: 'm', likes: ['f', 'm'], hometown: 'Batangas', occupation: 'Barista at Musikero', tagline: 'Certified Pa-fall', voice: 'flirt',
    bio: 'Bawat timpla ng kape may kasamang kindat. Magaling manligaw, takot sumeryoso.', traits: T(78, 84, 58, 72, 50, 60, 56, 44), skills: K(70, 44, 76, 50, 46, 46, 78, 50),
    goal: 'Unang album at sariling café', fear: 'Pumasok sa totoong commitment', secret: 'Iisa lang ang kantang alam ko nang buo sa gitara', hobbies: ['gitara', 'kape', 'surfing'],
    look: { skin: '#cf976e', hair: 'curly', hairColor: '#2b1b14', top: 'polo', topColor: '#ff7a59', accent: '#fff1dc', bottom: 'jeans', bottomColor: '#33415f', shoes: '#b98a5a', accessory: 'chain', height: 1.76, build: 0.5 } },
  { id: 'rica', name: 'Rica Manalo', nickname: 'Rica', age: 29, gender: 'f', likes: ['m'], hometown: 'Quezon City', occupation: 'Law Student', tagline: 'Laging May Plan B', voice: 'strategist',
    bio: 'May spreadsheet ang utak. Kakampi mo siya hanggang may mas magandang numero.', traits: T(56, 78, 44, 46, 92, 24, 76, 38), skills: K(38, 54, 50, 46, 44, 84, 90, 88),
    goal: 'Mabayaran ang law school nang walang utang', fear: 'Maisahan', secret: 'May ranking ako ng buong bahay sa ilalim ng unan ko', hobbies: ['chess', 'true crime', 'planner'],
    look: { skin: '#e6b48f', hair: 'bob', hairColor: '#191314', top: 'polo', topColor: '#35509e', accent: '#e9eefc', bottom: 'jeans', bottomColor: '#262b3b', shoes: '#ded6cc', accessory: 'glasses', height: 1.65, build: 0.35 } },
  { id: 'ferdie', name: 'Ferdinand Abella', nickname: 'Ferdie', age: 38, gender: 'm', likes: ['f'], hometown: 'Bohol', occupation: 'Public School Teacher', tagline: 'Adviser ng Buong Bahay', voice: 'peacekeeper',
    bio: 'Sanay sa apatnapung batang maingay kaya kalmado kahit nagsisigawan na kayo.', traits: T(60, 62, 88, 54, 44, 18, 94, 86), skills: K(74, 70, 46, 46, 78, 86, 82, 74),
    goal: 'Library para sa eskuwelahan namin sa isla', fear: 'Mawalan ng respeto ang mga bata sa akin', secret: 'Sumasali ako sa online rap battle tuwing Sabado', hobbies: ['karpinterya', 'pagluluto', 'crossword'],
    look: { skin: '#b97f58', hair: 'crop', hairColor: '#241b18', top: 'polo', topColor: '#2bb7b3', accent: '#f4fbf6', bottom: 'joggers', bottomColor: '#6a5d4e', shoes: '#4b3a2e', accessory: 'glasses', height: 1.7, build: 0.65 } },
  { id: 'sky', name: 'Sky Fernandez', nickname: 'Sky', age: 22, gender: 'x', likes: ['m', 'f', 'x'], hometown: 'Taguig', occupation: 'Content Creator', tagline: 'Main Character Daw', voice: 'clout_chaser',
    bio: 'Alam kung nasaan ang bawat camera. May intro kahit papunta lang sa ref.', traits: T(84, 88, 40, 66, 86, 74, 32, 42), skills: K(28, 26, 84, 46, 58, 44, 64, 56),
    goal: 'Isang milyong followers at sariling brand', fear: 'Makalimutan ng lahat', secret: 'Binili ko ang karamihan ng followers ko dati', hobbies: ['vlogging', 'fashion', 'pagsasayaw'],
    look: { skin: '#e3ae88', hair: 'mop', hairColor: '#b23a8e', top: 'hoodie', topColor: '#f3f0fa', accent: '#d65cf0', bottom: 'joggers', bottomColor: '#8f7ae0', shoes: '#ff4fa3', accessory: 'headband', height: 1.68, build: 0.28 } },
  { id: 'luz', name: 'Luzviminda Magbanua', nickname: 'Luz', age: 44, gender: 'f', likes: ['m'], hometown: 'Bacolod', occupation: 'Carinderia Owner', tagline: 'Nanay Mong Savage', voice: 'kanal_comedian',
    bio: 'Dalawampung taon sa carinderia, kabisado ang utang ng lahat. May malasakit, may sandok din.', traits: T(76, 82, 74, 88, 56, 58, 58, 90), skills: K(96, 84, 50, 34, 56, 72, 70, 58),
    goal: 'Pangalawang branch ng carinderia', fear: 'Magutom ang mga anak ko', secret: 'Hindi totoong family recipe ang sikat kong adobo', hobbies: ['pagluluto', 'zumba', 'teleserye'],
    look: { skin: '#c58a62', hair: 'bun', hairColor: '#2a1d19', top: 'tee', topColor: '#ff9f43', accent: '#fff3d6', bottom: 'jeans', bottomColor: '#3c4f78', shoes: '#c65a5a', accessory: 'earrings', height: 1.56, build: 0.75 } },
  { id: 'amir', name: 'Amir Salic', nickname: 'Amir', age: 26, gender: 'm', likes: ['f'], hometown: 'Marawi', occupation: 'Software Developer', tagline: 'Kalma, May Solusyon', voice: 'peacekeeper',
    bio: 'Inaayos ang bug, ang sirang gripo at minsan ang away ng iba. Tuyo ang humor, malalim ang pasensya.', traits: T(46, 58, 78, 60, 66, 20, 86, 88), skills: K(60, 58, 34, 58, 72, 62, 66, 94),
    goal: 'Coding bootcamp para sa kabataan sa probinsya', fear: 'Hindi marinig pag may importanteng sasabihin', secret: 'Kabisado ko lahat ng dance break ng P-pop', hobbies: ['chess', 'football', 'pagtitimpla ng kape'],
    look: { skin: '#c9925f', hair: 'crop', hairColor: '#120f0f', top: 'tee', topColor: '#3aa0ff', accent: '#e9f4ff', bottom: 'jeans', bottomColor: '#2a3552', shoes: '#f0f0f0', accessory: 'none', height: 1.75, build: 0.48 } },
];
export const castById = (id: string) => CAST.find((c) => c.id === id);
export const DEFAULT_CAST = ['mika', 'jolo', 'aya', 'ken', 'macoy', 'trixie', 'rica'];
/** Added by default in Housemate mode, so the player still lives with seven others. */
export const EXTRA_CAST = 'gab';
