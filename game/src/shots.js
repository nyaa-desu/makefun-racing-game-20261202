// The screenshot scenes behind ?shot=title|race|climax|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by the same AI that drives
// the rivals, so every frame is what a short game really looks like and the same seed always
// gives the same frame. The climax shot is staged at the maximum state: final lap, P2, a
// rival 12 metres ahead, nitro firing, the timer nearly out, feedback text on screen.
import { LAPS, STEP, TRACKS } from './config.js';
import { createWorld, driveAi, refreshStandings, stepWorld, EVENT_FINISH } from './world.js';
import { SCREEN_COUNTDOWN, SCREEN_PLAY, SCREEN_RESULTS, SCREEN_TITLE } from './render.js';

const SHOT_SEED = 20261202;
const RACE_SECONDS = 9;

/** Move a car to an exact total distance along the track (position, sample and lap follow). */
function placeCarAt(world, car, totalDist) {
  const track = world.track;
  const lap = Math.floor(totalDist / track.length);
  const along = totalDist - lap * track.length;
  let i = 0;
  while (i < track.count - 1 && track.dist[i + 1] < along) i++;
  const p = track.points[i];
  const t = track.tangent[i];
  car.x = p.x;
  car.y = p.y;
  car.angle = Math.atan2(t.y, t.x);
  car.vx = t.x * 300;
  car.vy = t.y * 300;
  car.speed = 300;
  car.sample = i;
  car.along = along;
  car.totalDist = totalDist;
  car.lap = Math.min(lap + 1, LAPS + 1);
}

/** Run the race forward `seconds` of race time with the autopilot driving the player. */
function simulate(world, seconds, stopWhen) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    if (world.phase === 'countdown') {
      stepWorld(world, { throttle: 0, brake: false, steer: 0, drift: false, nitro: false }, STEP);
      continue;
    }
    if (world.phase === 'results') break;
    const input = driveAi(world, world.player, STEP, false);
    const events = stepWorld(world, input, STEP);
    if (stopWhen && stopWhen(world)) break;
    if (events & EVENT_FINISH) break;
  }
}

function startRace(world) {
  world.phase = 'racing';
  world.countdown = 0;
  world.raceTime = 0;
  for (const car of world.cars) car.lapStart = 0;
}

/**
 * Set up the named scene and return the world and the screen to draw over it.
 * Any other name is the title screen.
 */
export function stageShot(name, random) {
  const champ = { points: [43, 36, 30, 25, 18, 12, 6], wins: [1, 1, 0, 0, 0, 0, 0], races: 2 };
  if (name === 'title') {
    const world = createWorld(random, 0, champ);
    return { world, screen: SCREEN_TITLE };
  }
  if (name === 'race') {
    // The second track, mid lap 1: a different circuit shape from the cover's Harbour Loop.
    const world = createWorld(random, 1, champ);
    startRace(world);
    simulate(world, RACE_SECONDS);
    return { world, screen: SCREEN_PLAY };
  }
  if (name === 'climax') {
    const world = createWorld(random, 0, champ);
    startRace(world);
    // Drive to the final lap, deep into it, then freeze the duel at its hottest:
    // the player is always P2, 12 metres behind the leader, nitro firing.
    simulate(world, 400, (w) => w.player.lap === LAPS && w.player.totalDist > (LAPS - 1 + 0.82) * w.track.length);
    const player = world.player;
    const order = [...world.cars].sort((a, b) => b.totalDist - a.totalDist);
    const leader = order[0];
    if (leader === player) {
      // The player led: drop the player 12 m behind the new leader instead.
      placeCarAt(world, player, order[1].totalDist - 26);
    } else {
      placeCarAt(world, leader, player.totalDist + 26);
    }
    refreshStandings(world);
    player.nitro = 2;
    player.nitroTimer = 1.6;
    player.nitroUses = 3;
    world.banner = 'FINAL LAP — 12m TO THE LEADER';
    world.bannerTime = 99;
    world.events.push({ text: 'Vex — 0.4s ahead, last corner', t: world.raceTime, kind: 1 });
    world.events.push({ text: 'NITRO fired — 2/3 left', t: world.raceTime, kind: 1 });
    world.events.push({ text: 'FEAT — Drift King', t: world.raceTime, kind: 2 });
    return { world, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    const world = createWorld(random, 0, champ);
    startRace(world);
    simulate(world, 600);
    if (world.phase !== 'results') {
      // The autopilot finished the race; force the results table if it ran long.
      world.results = null;
      world.phase = 'finishing';
      world.resultsAt = world.raceTime;
      stepWorld(world, { throttle: 0, brake: false, steer: 0, drift: false, nitro: false }, STEP);
    }
    return { world, screen: SCREEN_RESULTS };
  }
  const world = createWorld(random, 0, champ);
  return { world, screen: SCREEN_TITLE };
}

export { SHOT_SEED, TRACKS };
