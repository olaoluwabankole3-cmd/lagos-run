export const fixedStep = 1 / 120;
export const gravity = 9.8;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createRide(course) {
  return {
    x: course.start_x, y: 0, z: course.sections[0].start_z,
    speed: 0, sideSpeed: 0, vertical: 0, grounded: true,
    state: 'riding', time: 0, distance: 0, impact: 0, landedGap: false,
  };
}

export function deckAt(course, x) {
  return course.sections.find(deck => x >= deck.from && x <= deck.to);
}

export const grade = deck => (deck.end_z - deck.start_z) / (deck.to - deck.from);
export const elevation = (deck, x) => deck.start_z + grade(deck) * (x - deck.from);

export function stepRide(course, bike, input) {
  if (bike.state !== 'riding') return;

  const previous = deckAt(course, bike.x);
  const slope = bike.grounded && previous ? grade(previous) : 0;
  const throttle = clamp(input.throttle, 0, 1);
  const brake = clamp(input.brake, 0, 1);
  const steer = clamp(input.steer, -1, 1);
  const accel = bike.grounded ? 5.35 * throttle - 11 * brake - .24 * bike.speed - 7 * slope : -.035 * bike.speed;
  bike.speed = clamp(bike.speed + accel * fixedStep, 0, 16.5);
  const sideTarget = steer * Math.min(3.2, bike.speed * .25) * (bike.grounded ? 1 : .45);
  bike.sideSpeed += (sideTarget - bike.sideSpeed) * (1 - Math.exp(-6 * fixedStep));
  bike.x += bike.speed * fixedStep;
  bike.y += bike.sideSpeed * fixedStep;
  bike.time += fixedStep;
  bike.distance += Math.hypot(bike.speed, bike.sideSpeed) * fixedStep;
  bike.impact = Math.max(0, bike.impact - fixedStep * 3.5);

  const deck = deckAt(course, bike.x);
  const rail = deck && Math.max(deck.start_z, deck.end_z) > 4;
  if (rail && bike.grounded && Math.abs(bike.y) > deck.half_width - .29) {
    bike.y = Math.sign(bike.y) * (deck.half_width - .29);
    if (bike.sideSpeed * bike.y > 0) {
      bike.impact = Math.min(.45, Math.abs(bike.sideSpeed) * .13);
      bike.speed *= 1 - .04 * Math.abs(bike.sideSpeed);
      bike.sideSpeed *= -.24;
    }
  }
  const overDeck = deck && Math.abs(bike.y) <= deck.half_width;
  const surface = overDeck ? elevation(deck, bike.x) : 0;
  if (bike.grounded && !input.hop && overDeck) {
    bike.z = surface;
    bike.vertical = grade(deck) * bike.speed;
  } else {
    if (bike.grounded && input.hop) bike.vertical = Math.max(bike.vertical, 2.9);
    bike.grounded = false;
    const before = bike.z;
    bike.z += bike.vertical * fixedStep - .5 * gravity * fixedStep ** 2;
    bike.vertical -= gravity * fixedStep;
    if (overDeck && bike.vertical <= 0 && before >= surface - .04 && bike.z <= surface) {
      bike.impact = Math.min(1, Math.abs(bike.vertical) / 8);
      bike.landedGap ||= deck.name === 'Landing';
      bike.z = surface;
      bike.vertical = grade(deck) * bike.speed;
      bike.grounded = true;
    }
  }

  if ((bike.z < -.22 && !overDeck) || bike.z < -1.2 || Math.abs(bike.y) > 10 || bike.x > course.sections.at(-1).to)
    bike.state = 'missed';
  else if (bike.grounded && bike.landedGap && bike.x >= course.finish_x && Math.abs(bike.y) <= 3.3)
    bike.state = 'finished';
}
