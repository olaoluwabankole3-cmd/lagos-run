export const footPace={crawl:.60,sneak:1.08,walk:1.65,run:3.55,sprint:6.05};
export const proneDuration=40/60;
export const jumpImpulse=4.25;
export const rollDuration=54/60;
export const landDuration=.30;

export function groundMotion(speed) {
  if(speed<.19) return 'Idle';
  if(speed<2.31) return 'Walk';
  if(speed<4.72) return 'Run';
  return 'Sprint';
}

export function rollDistanceAt(time) {
  const phase=Math.max(0,Math.min(1,time/rollDuration));
  return phase-Math.sin(phase*Math.PI*2)/(Math.PI*2);
}

export const gaitSpeed={Crawl:footPace.crawl,Sneak:footPace.sneak,Walk:footPace.walk,Run:footPace.run,Sprint:footPace.sprint};
