import type { PunishId, RuleId } from '../sim/types';

/** The House Rulebook. Severity 1 minor, 2 moderate, 3 major, 5 serious. Wording is original to this game. */
export interface RuleDef { id: RuleId; group: RuleGroup; name: string; text: string; severity: 1 | 2 | 3 | 5 }
export type RuleGroup = 'usapan' | 'gamit' | 'gawain' | 'labas' | 'asal';
export const RULE_GROUP: Record<RuleGroup, string> = { usapan: 'Usapan at lapel', gamit: 'Gamit sa bahay', gawain: 'Araw-araw na gawain', labas: 'Bawal ang labas', asal: 'Kaligtasan at asal' };
export const RULES: RuleDef[] = [
  { id: 'no_lapel', group: 'usapan', name: 'Walang lapel', text: 'Isuot ang lapel bago makipag-usap. Ibalik agad pagkatapos maligo, lumangoy o matulog.', severity: 1 },
  { id: 'whisper', group: 'usapan', name: 'Bulungan', text: 'Bawal ang bulong, takip-bibig at senyasan. Dapat naririnig ni Yah ang lahat.', severity: 1 },
  { id: 'code_name', group: 'usapan', name: 'Code name', text: 'Bawal ang lihim na tawag o code para itago ang pinag-uusapan.', severity: 2 },
  { id: 'nom_talk', group: 'usapan', name: 'Usapang nominasyon', text: 'Sa Confession Room lang puwedeng pag-usapan ang boto.', severity: 3 },
  { id: 'confidential', group: 'usapan', name: 'Paglabag sa sikreto', text: 'Huwag ibunyag ang secret mission o bilin ni Yah.', severity: 3 },
  { id: 'furniture_move', group: 'gamit', name: 'Paglipat ng gamit', text: 'Huwag iusog ang muwebles nang walang paalam.', severity: 1 },
  { id: 'furniture_damage', group: 'gamit', name: 'Pagkasira ng gamit', text: 'Ang nakasira, siya ang mag-aayos.', severity: 2 },
  { id: 'camera_cover', group: 'gamit', name: 'Pagtakip sa camera', text: 'Bawal takpan, ikutin o harangan ang mga camera.', severity: 3 },
  { id: 'oversleep', group: 'gawain', name: 'Tulog sa bawal na oras', text: 'Siesta lang mula 1 PM hanggang 3 PM. Sa ibang oras, gising ang bahay.', severity: 1 },
  { id: 'mess', group: 'gawain', name: 'Makalat na bahay', text: 'Panatilihing malinis ang bahay at hugasan ang pinagkainan.', severity: 1 },
  { id: 'shirk', group: 'gawain', name: 'Umiwas sa toka', text: 'Tumulong sa weekly task at tapusin ang iniatas na parusa.', severity: 2 },
  { id: 'food', group: 'gawain', name: 'Lampas sa budget', text: 'Sundin ang badyet sa pagkain. Bawal ang patagong pagkain kapag kapos ang bahay.', severity: 1 },
  { id: 'outside', group: 'labas', name: 'Kontak sa labas', text: 'Bawal ang telepono, sigaw sa labas ng bakod, at pagpasok sa Production Corridor.', severity: 3 },
  { id: 'threat', group: 'asal', name: 'Pananakot o pananakit', text: 'Walang pisikalan at walang banta. Diretso ito sa disciplinary review.', severity: 5 },
];
export const ruleById = (id: RuleId) => RULES.find((r) => r.id === id)!;
export const SEVERITY: Record<number, string> = { 1: 'Minor', 2: 'Katamtaman', 3: 'Major', 5: 'Seryoso' };
export const PUNISH: Record<PunishId, { name: string; text: string; group?: boolean }> = {
  warning: { name: 'Babala', text: 'Pinaalalahanan sa speaker ng bahay.' },
  questioning: { name: 'Tawag sa Confession Room', text: 'Magpapaliwanag kay Yah.' },
  chores: { name: 'Dagdag-toka', text: 'Tatlong gawaing-bahay sa loob ng 24 oras.' },
  repair: { name: 'Kumpunihin', text: 'Aayusin ang nasirang gamit sa loob ng 24 oras.' },
  privilege: { name: 'Bawas-pribilehiyo', text: 'Walang TV, laro, karaoke at pool sa loob ng 24 oras.' },
  group_food: { name: 'Parusang pambahay: pagkain', text: 'Bawas ng sangkapat ang groceries ng lahat.', group: true },
  group_privilege: { name: 'Parusang pambahay: libangan', text: 'Buong bahay, walang libangan sa loob ng 12 oras.', group: true },
  auto_nominate: { name: 'Awtomatikong nominasyon', text: 'Pasok agad sa listahan ng nominado, kahit may immunity.' },
  remove: { name: 'Sapilitang paglabas', text: 'Aalisin sa bahay. Kanselado ang eviction ng linggo kung bukas na ang botohan.' },
};
