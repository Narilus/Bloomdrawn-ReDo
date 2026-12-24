import { enemy } from '../define.ts';

// For the lab and tests: a target that outlasts any number of plays. Not in any encounter.
export const practiceDummy = enemy({
  id: 'enemy.practice-dummy', name: 'Practice Dummy', hp: 9999,
  description: 'A training construct for the lab and the test bench: a target that outlasts any number of plays and never strikes back.',
});
