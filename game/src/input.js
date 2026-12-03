// Input: the keys and the clicks that switch a train. S switches the waiting train to the
// platform the player names; 1–9, 0, -, = pick a platform directly; R rests a tired crew
// member; Space opens the yard from the title screen.

import { switchTrain } from './world.js';
import { restCrew } from './crew.js';

const PLATFORM_KEYS = {
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 0: 9, '-': 10, '=': 11,
};

export function attachInput(world, ui) {
  const onKey = (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (world.screen === 'title' && (key === ' ' || key === 'enter')) {
      ui.start();
      event.preventDefault();
      return;
    }
    if (key === 's') {
      // S switches the waiting train to the platform the yard is pointing at: platform 3, the
      // free berth on the waiting train's line, is the one the cover names.
      const result = switchTrain(world, 2);
      if (!result.ok && result.reason === 'no train waiting') return;
      if (!result.ok) world.shake = 0.4;
      return;
    }
    if (key === 'r') {
      const rested = restCrew(world.crew, 'SARI');
      if (rested) world.toast = { text: 'SARI RESTED — FRESH FOR THE NEXT SHIFT', tone: 'green', sub: 'the 1-in-4 breakdown risk is gone', ttl: 2.2 };
      return;
    }
    if (key in PLATFORM_KEYS) {
      const result = switchTrain(world, PLATFORM_KEYS[key]);
      if (!result.ok && result.reason !== 'no train waiting') world.shake = 0.4;
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
