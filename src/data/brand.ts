/** The game's name lives here only. Change it once and every screen, sign and post follows. */
export const GAME = 'Crib ni Yah!';
export const SUBTITLE = 'Reality House Simulator';
export const TAGLINE = 'Chismis. Drama. Geng geng. Walang uwian!';
export const HASHTAG = '#CribNiYah';
/** Titles and tags from earlier names, updated when an old save is opened. */
export const rebrand = (t: string) => t.replace(/KALAT HOUSE|Housemates PH/g, GAME).replace(/#KalatHouse|#HousematesPH/g, HASHTAG);
