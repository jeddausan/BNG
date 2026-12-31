// Core data model. Everything in GameState is plain JSON so it can be saved as-is.

export const NEEDS = ['hunger', 'energy', 'hygiene', 'fun', 'social', 'comfort'] as const;
export type NeedId = (typeof NEEDS)[number];

export const EMOTIONS = ['happy', 'irritated', 'anxious', 'embarrassed', 'lonely', 'jealous', 'proud', 'sad', 'excited', 'overwhelmed'] as const;
export type EmotionId = (typeof EMOTIONS)[number];

export const TRAITS = ['sociability', 'confidence', 'empathy', 'humor', 'ambition', 'impulsiveness', 'patience', 'honesty'] as const;
export type TraitId = (typeof TRAITS)[number];

export const SKILLS = ['cooking', 'cleaning', 'performance', 'sports', 'crafting', 'leadership', 'negotiation', 'wits'] as const;
export type SkillId = (typeof SKILLS)[number];

export const REL_DIMS = ['friendship', 'trust', 'respect', 'attraction', 'jealousy', 'resentment', 'rivalry', 'loyalty'] as const;
export type RelDim = (typeof REL_DIMS)[number];

export const VOICES = ['marites', 'kanal_comedian', 'quiet_observer', 'drama_magnet', 'flirt', 'competitive', 'soft_hearted', 'clout_chaser', 'strategist', 'peacekeeper'] as const;
export type VoiceId = (typeof VOICES)[number];

export type Mode = 'producer' | 'housemate' | 'sandbox';
export type Gender = 'm' | 'f' | 'x';
export type RoomId =
  | 'living' | 'kitchen' | 'dining' | 'bedroomA' | 'bedroomB' | 'bathA' | 'bathB' | 'confession'
  | 'laundry' | 'storage' | 'gym' | 'garden' | 'pool' | 'activity' | 'lanai' | 'hall' | 'corridor';

export type HairStyle = 'long' | 'longwavy' | 'bob' | 'ponytail' | 'bun' | 'crop' | 'quiff' | 'mop' | 'undercut' | 'curly' | 'buzz' | 'hijab';
export type TopStyle = 'tee' | 'tank' | 'crop' | 'hoodie' | 'jacket' | 'polo';
export type BottomStyle = 'jeans' | 'shorts' | 'skirt' | 'joggers';
export type Accessory = 'none' | 'glasses' | 'chain' | 'earrings' | 'cap' | 'headband';

export interface Look {
  skin: string; hair: HairStyle; hairColor: string;
  top: TopStyle; topColor: string; accent: string;
  bottom: BottomStyle; bottomColor: string; shoes: string;
  accessory: Accessory; height: number; build: number; // build 0 slim .. 1 broad
}

export interface HousemateProfile {
  id: string; name: string; nickname: string; age: number; gender: Gender; likes: Gender[];
  hometown: string; occupation: string; bio: string; tagline: string;
  voice: VoiceId; traits: Record<TraitId, number>; skills: Record<SkillId, number>;
  goal: string; fear: string; secret: string; hobbies: string[]; look: Look;
}

export type RuleId = 'no_lapel' | 'whisper' | 'code_name' | 'nom_talk' | 'confidential' | 'furniture_move' | 'furniture_damage' | 'camera_cover' | 'oversleep' | 'mess' | 'shirk' | 'food' | 'outside' | 'threat';
export type PunishId = 'warning' | 'questioning' | 'chores' | 'repair' | 'privilege' | 'group_food' | 'group_privilege' | 'auto_nominate' | 'remove';
export interface Violation {
  id: number; t: number; who: string[]; rule: RuleId; severity: number; room: RoomId; evidence: string; witnesses: string[];
  status: 'pending' | 'resolved' | 'dismissed'; punish?: PunishId; by?: 'direk' | 'producer'; resolvedAt?: number;
}
export interface Penalty { id: number; who: string; kind: 'chores' | 'repair' | 'privilege'; until: number; goal: number; progress: number; status: 'active' | 'served' | 'failed'; violation: number }
export interface Discipline { log: Violation[]; penalties: Penalty[]; autoNominees: string[]; lastHearing: number; hearingNow: boolean }
export type Strictness = 'off' | 'maluwag' | 'normal' | 'istrikto';

export type HousemateStatus = 'in' | 'evicted' | 'winner' | 'finalist';

export interface ActionState {
  def: string; stage: 'goto' | 'do'; source: 'ai' | 'player' | 'show';
  objId?: string; slot?: number; targetId?: string; intent?: IntentId;
  startedAt: number; endsAt: number; wait?: number; x?: number; z?: number;
}

export type MemoryType =
  | 'chat' | 'joked' | 'gossiped' | 'flirted' | 'argued' | 'comforted' | 'apologized' | 'complimented' | 'roasted'
  | 'betrayed' | 'allied' | 'won' | 'lost' | 'nominated' | 'evicted' | 'couple' | 'rejected' | 'exposed' | 'breakup'
  | 'hugged' | 'jealous' | 'mission' | 'party' | 'cooked' | 'deeptalk' | 'entered' | 'violation' | 'punished';

export interface Memory {
  id: number; t: number; type: MemoryType; who: string[]; about?: string;
  valence: number; importance: number; text: string;
}

export interface Housemate extends HousemateProfile {
  status: HousemateStatus; placement?: number; evictedDay?: number; enterAt: number;
  needs: Record<NeedId, number>; emotions: Record<EmotionId, number>; mood: number;
  x: number; z: number; face: number; path: [number, number][]; moving: boolean;
  action: ActionState | null; queue: ActionState[]; convo: number | null;
  nextThink: number; cooldowns: Record<string, number>; recent: string[];
  memories: Memory[]; popularity: number; sentiment: number; fans: number;
  wakeAt: number; bed: number; asleep: boolean; mic: boolean;
  stats: { convos: number; fights: number; wins: number; timesNominated: number; confessions: number; meals: number };
}

export interface Relationship extends Record<RelDim, number> {
  last: number; history: { t: number; text: string; delta: number }[];
}

export type IntentId =
  | 'chat' | 'joke' | 'compliment' | 'deep_talk' | 'gossip' | 'roast' | 'flirt' | 'confess_feelings'
  | 'argue' | 'confront' | 'apologize' | 'comfort' | 'strategize' | 'hug';

export type Anim = 'talk' | 'laugh' | 'argue' | 'whisper' | 'cry' | 'hug' | 'flirt' | 'listen' | 'shrug';

export interface SpokenLine { who: string; to: string; text: string; anim: Anim; at: number; dur: number }

export interface Conversation {
  id: number; intent: IntentId; a: string; b: string; room: RoomId; start: number; end: number;
  lines: SpokenLine[]; idx: number; success: boolean; subject?: string; rumor?: number; memory?: number;
  topic?: string; tone?: Tone; resolved: boolean; heardBy: string[];
}
export type Tone = 'sakay' | 'seryoso' | 'barahin';

export interface LogLine { t: number; convo: number; who: string; to: string; text: string; intent: IntentId; room: RoomId }

export type RumorKind = 'crush' | 'secret' | 'badmouth' | 'alliance' | 'couple' | 'vote';
export interface Rumor {
  id: number; kind: RumorKind; about: string; other?: string; truth: boolean; origin: string;
  text: string; knownBy: string[]; exposed: boolean; t: number;
}

export interface Confession { id: number; t: number; who: string; text: string[]; topic: string; seen: boolean; /** Yah's comeback. Missing in older saves. */ yah?: string }

export type EventType =
  | 'enter' | 'announce' | 'chat' | 'joke' | 'roast' | 'gossip' | 'flirt' | 'argue' | 'comfort' | 'apologize'
  | 'alliance' | 'couple' | 'rejected' | 'breakup' | 'jealous' | 'exposed' | 'betrayal' | 'hug' | 'cooked' | 'cleaned'
  | 'challenge' | 'weeklyTask' | 'nomination' | 'eviction' | 'mission' | 'twist' | 'party' | 'confession' | 'finale' | 'winner' | 'bestfriends' | 'nap' | 'defend' | 'violation' | 'punishment';

export interface GameEvent {
  id: number; t: number; type: EventType; who: string[]; room?: RoomId; text: string;
  drama: number; valence: number; big?: boolean;
}

export type ChallengeCategory = 'physical' | 'mental' | 'teamwork' | 'cooking' | 'creative' | 'performance' | 'memory' | 'endurance' | 'social';

export interface ChallengeResult {
  challengeId: string; t: number; kind: 'immunity' | 'reward'; mode: 'solo' | 'team';
  teams: string[][]; rounds: Record<string, number>[]; totals: { id: string; score: number }[];
  winners: string[]; reward: string; consequence: string;
  /** How the player did. `safe` means immune from the next nomination. */ player?: { score: number; pass: boolean; safe: boolean };
}

export interface NominationBallot { voter: string; picks: { id: string; points: number; reason: string }[] }
export interface NominationRound { week: number; t: number; ballots: NominationBallot[]; points: Record<string, number>; nominees: string[]; immune: string[]; exposed: boolean; auto?: string[] }

export type LiveKind = 'welcome' | 'challenge' | 'nomination' | 'eviction' | 'finale' | 'announce' | 'party' | 'hearing';
export interface LiveShow {
  kind: LiveKind; stage: 'summon' | 'run' | 'reveal' | 'done'; startedAt: number; stageAt: number; place: 'living' | 'activity' | 'pool';
  challenge?: { id: string; kind: 'immunity' | 'reward'; teams: string[][]; rounds: Record<string, number>[]; playerSkill?: number };
  ballots?: NominationBallot[]; order?: string[]; cursor?: number;
  evictees?: string[]; message?: string; results?: ChallengeResult; ranking?: string[]; double?: boolean; cases?: number[];
}

export interface WeeklyTask { id: string; name: string; text: string; metric: string; goal: number; progress: number; done: boolean; success?: boolean; by?: Record<string, number>; buzzAt?: number; /** The player's own games, at most one per day. */ plays?: { day: number; score: number }[]; playerPass?: boolean }
export type PlayerFail = 'task' | 'ligtas' | 'team';
export interface Mission { id: number; who: string; kind: string; target?: string; text: string; count: number; goal: number; deadline: number; status: 'active' | 'success' | 'failed'; reward: string }
export interface ScheduledItem { id: number; t: number; type: 'weeklyTask' | 'taskResult' | 'challenge' | 'nomination' | 'eviction' | 'mission' | 'party' | 'finale' | 'finalists' | 'delivery'; label: string; data?: { challengeId?: string; kind?: 'immunity' | 'reward' } }

export interface Alliance { id: number; name: string; members: string[]; since: number }
export interface Couple { a: string; b: string; name: string; since: number }

export interface SocialPost { id: number; t: number; handle: string; name: string; text: string; likes: number; shares: number; tag?: string; sentiment: number; eventId?: number }
export interface Trend { tag: string; heat: number; posts: number }
export interface Voting { open: boolean; nominees: string[]; tally: Record<string, number>; history: { t: number; share: Record<string, number> }[]; double: boolean; mode: 'save' | 'winner'; playerVotes: number }

export interface Episode { day: number; title: string; recap: string[]; rating: number; highlights: number[] }

export interface HouseState {
  style: 'kalat' | 'gable' | 'modern' | 'tropical' | 'industrial' | 'pinoy';
  groceries: number; meals: number; mealQuality: number; dishes: number; clean: number; laundry: number; plants: number; budget: number;
}

export interface SeasonRules { strictness: Strictness; offRules: RuleId[]; weekDays: 4 | 7; finalists: number; nominees: number; twists: boolean; romance: boolean; prize: number }

export interface SeasonState {
  title: string; number: number; phase: 'running' | 'finals' | 'finished'; week: number; weekStartDay: number;
  rules: SeasonRules; schedule: ScheduledItem[]; live: LiveShow | null; pendingLive: ScheduledItem[];
  immune: string[]; nominees: string[]; nominations: NominationRound[]; challenges: ChallengeResult[];
  evictions: { id: string; t: number; week: number; share: number; forced?: boolean }[];
  weeklyTask: WeeklyTask | null; missions: Mission[]; voting: Voting | null; usedChallenges: string[]; winner?: string;
  /** What the player failed this week. Housemates hold it against them at nomination. */ fails?: PlayerFail[];
}

export interface GameState {
  version: number; rng: number; nextId: number; time: number; mode: Mode; playerId: string | null; freeWill: boolean;
  housemates: Housemate[]; rels: Record<string, Relationship>; convos: Conversation[];
  chatLog: LogLine[]; lineUse: Record<string, number>; rumors: Rumor[]; confessions: Confession[]; events: GameEvent[];
  alliances: Alliance[]; couples: Couple[]; house: HouseState; season: SeasonState;
  social: { posts: SocialPost[]; trends: Trend[]; queue: { t: number; eventId: number }[] };
  discipline: Discipline; episodes: Episode[]; pendingPick: 'nominate' | 'minigame' | 'task' | null;
}
