/**
 * Spot the Difference — Cozy Scenes
 *
 * Review entry point. The playable game is a single self-contained,
 * offline HTML file at `game/index.html` (no build step, no network,
 * no external assets). Open it in any modern browser to play.
 *
 * This module only exports descriptive metadata about the game so a
 * reviewer (human or automated) can see what is inside without
 * parsing the HTML. All gameplay logic lives in game/index.html:
 *
 *   - Scenes are hand-drawn inline SVG, generated from element lists.
 *   - A "diff" overrides one element in picture B (recolor / resize /
 *     move / hide / extra), so both pictures render from one source.
 *   - Click handling maps taps to a 400x300 viewBox with a 30px
 *     hit radius; found differences get a ring on both pictures.
 *   - Scoring: 100 pts per find, +25 per combo step, -30 per miss,
 *     speed bonus per level, 3 hints per game, S/A/B/C final grade.
 */

export interface LevelInfo {
  /** Display name shown in the HUD. */
  name: string;
  /** Number of differences to find in this level. */
  differences: number;
  /** One-line description of the scene. */
  scene: string;
}

export const game = {
  title: "Spot the Difference — Cozy Scenes",
  entry: "game/index.html",
  offline: true,
  externalAssets: 0,
  controls: "Mouse click or touch tap on either picture",
  hintsPerGame: 3,
  scoring: {
    perFind: 100,
    comboStepBonus: 25,
    missPenalty: -30,
    speedBonus: "up to +180 per level (par 90s)",
  },
  levels: [
    { name: "Level 1 · Little Cottage", differences: 5, scene: "Cottage, apple tree, cat and fence under a sunny sky" },
    { name: "Level 2 · Garden Courtyard", differences: 6, scene: "Arched garden wall, bench, flower pots and a butterfly" },
    { name: "Level 3 · Seaside", differences: 6, scene: "Sailboats, lighthouse, beach umbrella and a crab" },
    { name: "Level 4 · Cozy Study", differences: 7, scene: "Bookshelves, globe, desk lamp and a sleeping cat" },
    { name: "Level 5 · Night Market", differences: 7, scene: "Lantern-lit stalls under the moon and string lights" },
  ] satisfies LevelInfo[],
  totalDifferences: 31,
} as const;

export default game;
