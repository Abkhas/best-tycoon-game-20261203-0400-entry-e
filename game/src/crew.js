// The crew: three named people with a wage, a job, and a mood. A tired driver delays one train
// in four; a tired engineer risks a breakdown one in four — rest them with [R] or pay the delay.
// The wage bill is $110 a day, and it is printed on the sheet.

export const CREW = [
  { name: 'BIMO', role: 'driver', job: 'DRIVER', wage: 45, skill: 'punctuality', risk: 'a tired driver delays 1 in 4' },
  { name: 'RANI', role: 'conductor', job: 'CONDUCTOR', wage: 35, skill: 'ticket sales', risk: 'a tired conductor sells 1 in 4 short' },
  { name: 'SARI', role: 'engineer', job: 'ENGINEER', wage: 30, skill: 'maintenance', risk: 'a tired engineer risks a breakdown 1 in 4' },
];

export function createCrew() {
  return CREW.map((member) => ({ ...member, mood: 'fresh', tired: false, trips: 0 }));
}

export function dailyWages(crew) {
  return crew.reduce((sum, member) => sum + member.wage, 0);
}

export function wageLines(crew) {
  return crew.map((member) => ({ label: `${member.name} · ${member.job}`, cost: member.wage }));
}

/** Rest a crew member: mood back to fresh, the 1-in-4 risk gone for the rest of the day. */
export function restCrew(crew, name) {
  const member = crew.find((entry) => entry.name === name);
  if (!member) return false;
  member.mood = 'fresh';
  member.tired = false;
  return true;
}

/** Tire a crew member after a long shift: the 1-in-4 risk is live until they rest. */
export function tireCrew(crew, name) {
  const member = crew.find((entry) => entry.name === name);
  if (!member) return false;
  member.mood = 'tired';
  member.tired = true;
  return true;
}
