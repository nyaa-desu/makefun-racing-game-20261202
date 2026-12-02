// The track: a closed Catmull-Rom spline through the track's control points, sampled into
// a centreline with a distance and a curvature at every sample. Cars ask it three questions:
// where am I on the line (project), which way does the road go here (tangent), and how sharp
// is the corner ahead (curvature, so rivals and the autopilot know when to brake).
import { TRACK_BOX, TRACK_WIDTH } from './config.js';

/** One Catmull-Rom segment point: p1 and p2 bracket the segment, p0 and p3 shape it. */
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

const SAMPLES_PER_SEGMENT = 24;

/** Build a track from its config: centreline points, cumulative distances, tangents, curvature. */
export function buildTrack(def) {
  const pts = def.points.map(([x, y]) => ({ x: x + TRACK_BOX.x, y: y + TRACK_BOX.y }));
  const n = pts.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < SAMPLES_PER_SEGMENT; s++) {
      raw.push(catmullRom(p0, p1, p2, p3, s / SAMPLES_PER_SEGMENT));
    }
  }
  // Resample to even spacing so "distance along the track" is honest.
  const count = raw.length;
  const segLen = [];
  let total = 0;
  for (let i = 0; i < count; i++) {
    const a = raw[i];
    const b = raw[(i + 1) % count];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    segLen.push(d);
    total += d;
  }
  const step = total / count;
  const points = [];
  let walked = 0;
  let seg = 0;
  for (let i = 0; i < count; i++) {
    const target = i * step;
    while (walked + segLen[seg] < target) {
      walked += segLen[seg];
      seg = (seg + 1) % count;
    }
    const a = raw[seg];
    const b = raw[(seg + 1) % count];
    const f = segLen[seg] === 0 ? 0 : (target - walked) / segLen[seg];
    points.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  const dist = [0];
  for (let i = 1; i <= count; i++) {
    const a = points[i - 1];
    const b = points[i % count];
    dist.push(dist[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const length = dist[count];
  const tangent = points.map((_, i) => {
    const a = points[(i - 1 + count) % count];
    const b = points[(i + 1) % count];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
  });
  const curvature = points.map((_, i) => {
    const a = tangent[(i - 6 + count) % count];
    const b = tangent[(i + 6) % count];
    return Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);
  });
  // Smooth the curvature once so a single sharp sample never makes the AI brake twice.
  for (let i = 0; i < count; i++) {
    curvature[i] = (curvature[(i - 1 + count) % count] + curvature[i] * 2 + curvature[(i + 1) % count]) / 4;
  }
  const pads = def.nitroPads.map((f) => {
    const at = f * length;
    let i = 0;
    while (i < count - 1 && dist[i + 1] < at) i++;
    const p = points[i];
    const t = tangent[i];
    return { x: p.x, y: p.y, angle: Math.atan2(t.y, t.x), taken: false, flash: 0 };
  });
  return {
    def,
    points,
    count,
    length,
    dist,
    tangent,
    curvature,
    pads,
    halfWidth: TRACK_WIDTH / 2,
    start: points[0],
    startAngle: Math.atan2(tangent[0].y, tangent[0].x),
  };
}

/**
 * Where a car is on the track: the nearest centreline sample, searched in a window around
 * the car's last known sample so it costs almost nothing per frame. Returns the sample
 * index, the distance along the track, and how far off the centreline the car sits
 * (positive = left of the direction of travel).
 */
export function project(track, x, y, hint) {
  const window = 48;
  let best = hint;
  let bestD = Infinity;
  for (let k = -window; k <= window; k++) {
    const i = (hint + k + track.count) % track.count;
    const p = track.points[i];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const p = track.points[best];
  const t = track.tangent[best];
  const off = (x - p.x) * -t.y + (y - p.y) * t.x;
  const along = track.dist[best];
  return { index: best, along, off, dist: Math.sqrt(bestD) };
}

/** The point `ahead` metres along the track from sample `index`, and its tangent. */
export function pointAhead(track, index, ahead) {
  const stepLen = track.length / track.count;
  const i = (index + Math.round(ahead / stepLen) + track.count) % track.count;
  return { point: track.points[i], tangent: track.tangent[i], index: i };
}

/** How sharp the road is `ahead` metres from sample `index`: |curvature| summed over the stretch. */
export function cornerAhead(track, index, ahead) {
  const stepLen = track.length / track.count;
  const steps = Math.max(1, Math.round(ahead / stepLen));
  let sum = 0;
  for (let s = 0; s < steps; s++) sum += Math.abs(track.curvature[(index + s) % track.count]);
  return sum;
}
