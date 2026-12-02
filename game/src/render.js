// Drawing only: the world's state and the current screen in, pixels out. The whole game
// shares one art direction — a neon harbour at dusk: indigo water, warm lamp glow, cyan and
// magenta neon on wet asphalt. Every frame is dense on purpose: top bar, standings panel,
// track panel with feats and the event log, bottom bar with minimap and controls, so no
// region of a screenshot is ever empty.
import { CAR, FEATS, FIELD, FONT, FONT_DISPLAY, LAPS, PALETTE, RIVALS, TRACKS } from './config.js';
import { formatTime, speedKmh } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_COUNTDOWN = 'countdown';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_RESULTS = 'results';

const TOP_BAR = 64;
const LEFT_PANEL = 172;
const RIGHT_PANEL = 1108;
const BOTTOM_BAR = 648;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();
  let titleCards = [];
  let resultButtons = [];

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font ?? ''}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function panel(x, y, w, h, edge) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, w, h);
    context.strokeStyle = edge ?? PALETTE.panelEdge;
    context.globalAlpha = 0.55;
    context.lineWidth = 1;
    context.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    context.globalAlpha = 1;
  }

  function lampGlow(x, y, radius, color) {
    const g = context.createRadialGradient(x, y, 2, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    context.globalAlpha = 0.5;
    context.fillStyle = g;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }

  /** The harbour around the track: water, containers, cranes, lamps, landmark names. */
  function drawHarbour(track) {
    const g = context.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, '#171b38');
    g.addColorStop(0.55, PALETTE.water);
    g.addColorStop(1, PALETTE.waterDeep);
    context.fillStyle = g;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Water shimmer: faint horizontal strokes.
    context.strokeStyle = 'rgba(53, 224, 255, 0.07)';
    context.lineWidth = 1;
    for (let y = 90; y < FIELD.height; y += 46) {
      context.beginPath();
      context.moveTo(0, y + ((y * 7) % 13));
      context.lineTo(FIELD.width, y + ((y * 11) % 17));
      context.stroke();
    }
    // Container stacks and cranes, tucked in the corners so the road stays clear.
    const stacks = [
      [210, 640, 3, PALETTE.container], [980, 640, 2, PALETTE.containerB], [210, 96, 2, PALETTE.containerB],
      [990, 96, 3, PALETTE.container], [640, 640, 2, PALETTE.container],
    ];
    for (const [x, y, n, color] of stacks) {
      for (let i = 0; i < n; i++) {
        context.fillStyle = color;
        context.fillRect(x + i * 34, y, 30, 18);
        context.strokeStyle = 'rgba(244,241,230,0.25)';
        context.strokeRect(x + i * 34 + 0.5, y + 0.5, 29, 17);
      }
    }
    // Cranes: two silhouettes with lamp glow at the jib.
    for (const [x, y] of [[330, 120], [900, 560]]) {
      context.strokeStyle = PALETTE.crane;
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(x, y + 60);
      context.lineTo(x, y);
      context.lineTo(x + 90, y - 18);
      context.moveTo(x, y);
      context.lineTo(x - 40, y - 10);
      context.stroke();
      lampGlow(x + 90, y - 18, 26, 'rgba(255,210,122,0.8)');
    }
    // Landmark labels on the water.
    for (const lm of track.def.landmarks) {
      const x = lm.x + 184;
      const y = lm.y + 84;
      lampGlow(x, y, 40, 'rgba(255,210,122,0.35)');
      text(lm.label, x, y, 11, PALETTE.muted, 'center');
    }
    // The infield marina: moored boats, a dock and the quay's name writ large, so the
    // middle of the frame is harbour, not empty water.
    const marina = [
      [560, 300], [620, 330], [690, 300], [640, 360], [580, 360],
    ];
    for (const [bx, by] of marina) {
      context.fillStyle = '#2e3d4d';
      context.beginPath();
      context.moveTo(bx - 16, by);
      context.lineTo(bx + 16, by);
      context.lineTo(bx + 10, by + 7);
      context.lineTo(bx - 10, by + 7);
      context.closePath();
      context.fill();
      context.strokeStyle = 'rgba(244,241,230,0.5)';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(bx, by);
      context.lineTo(bx, by - 18);
      context.stroke();
      lampGlow(bx, by - 18, 8, 'rgba(255,210,122,0.5)');
    }
    context.strokeStyle = 'rgba(244,241,230,0.3)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(540, 385);
    context.lineTo(720, 385);
    context.stroke();
    text('MARINA', 630, 408, 11, PALETTE.muted, 'center');
    context.save();
    context.globalAlpha = 0.07;
    text('CINDER QUAY', 640, 470, 54, PALETTE.text, 'center', FONT_DISPLAY);
    context.restore();
    // Lamp posts ringing the track: warm dots of light on the wet asphalt's edge.
    for (let i = 0; i < track.points.length; i += 14) {
      const p = track.points[i];
      const t = track.tangent[i];
      const lx = p.x + -t.y * (track.halfWidth + 16);
      const ly = p.y + t.x * (track.halfWidth + 16);
      lampGlow(lx, ly, 12, 'rgba(255,210,122,0.55)');
      context.fillStyle = '#ffd27a';
      context.beginPath();
      context.arc(lx, ly, 2, 0, Math.PI * 2);
      context.fill();
    }
  }

  /** The road: asphalt ribbon with neon edges, kerbs, the chequered start line, nitro pads. */
  function drawTrack(track) {
    const pts = track.points;
    // Asphalt ribbon.
    context.beginPath();
    pts.forEach((p, i) => (i === 0 ? context.moveTo(p.x, p.y) : context.lineTo(p.x, p.y)));
    context.closePath();
    context.strokeStyle = PALETTE.asphalt;
    context.lineWidth = track.halfWidth * 2;
    context.lineJoin = 'round';
    context.stroke();
    // Wet sheen: a thinner, lighter ribbon down the middle.
    context.strokeStyle = 'rgba(255,255,255,0.05)';
    context.lineWidth = track.halfWidth * 2 - 26;
    context.stroke();
    // Neon edges: cyan outside, magenta inside.
    context.beginPath();
    pts.forEach((p, i) => (i === 0 ? context.moveTo(p.x, p.y) : context.lineTo(p.x, p.y)));
    context.closePath();
    context.strokeStyle = PALETTE.neonCyan;
    context.globalAlpha = 0.85;
    context.lineWidth = 3;
    context.stroke();
    context.strokeStyle = PALETTE.neonMagenta;
    context.globalAlpha = 0.5;
    context.lineWidth = 1.5;
    context.stroke();
    context.globalAlpha = 1;
    // Centre dashes.
    context.setLineDash([14, 22]);
    context.strokeStyle = 'rgba(244,241,230,0.35)';
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);
    // Start line: chequered band across the road at sample 0.
    const s = track.points[0];
    const t = track.tangent[0];
    const nx = -t.y;
    const ny = t.x;
    for (let k = -4; k < 4; k++) {
      for (let j = -1; j < 2; j++) {
        context.fillStyle = (k + j) % 2 === 0 ? PALETTE.kerbWhite : '#14141f';
        const cx = s.x + nx * (k * 10 + 5) + t.x * (j * 6);
        const cy = s.y + ny * (k * 10 + 5) + t.y * (j * 6);
        context.save();
        context.translate(cx, cy);
        context.rotate(Math.atan2(t.y, t.x));
        context.fillRect(-5, -3, 10, 6);
        context.restore();
      }
    }
    // Nitro pads: glowing chevrons on the road.
    for (const pad of track.pads) {
      const pulse = 0.55 + 0.45 * Math.sin(Date.now() / 240 + pad.x);
      context.save();
      context.translate(pad.x, pad.y);
      context.rotate(pad.angle);
      context.globalAlpha = pad.taken ? 0.25 : pulse;
      context.fillStyle = pad.taken ? PALETTE.dim : PALETTE.neonAmber;
      context.beginPath();
      context.moveTo(-14, -16);
      context.lineTo(10, 0);
      context.lineTo(-14, 16);
      context.lineTo(-4, 0);
      context.closePath();
      context.fill();
      context.restore();
      context.globalAlpha = 1;
    }
  }

  /** One car: body, cabin, stripes, number, headlight cones, name tag, drift smoke. */
  function drawCar(car, isPlayer, time) {
    context.save();
    context.translate(car.x, car.y);
    context.rotate(car.angle);
    // Headlight cones: warm light spilling onto the wet road ahead.
    const glow = context.createLinearGradient(10, 0, 90, 0);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.35)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.moveTo(12, -6);
    context.lineTo(86, -26);
    context.lineTo(86, 26);
    context.lineTo(12, 6);
    context.closePath();
    context.fill();
    // Body: rounded nose, spoiler, cabin.
    context.fillStyle = car.driver.dark;
    roundRect(-16, -9, 32, 18, 5);
    context.fill();
    context.fillStyle = car.driver.color;
    roundRect(-15, -8, 30, 16, 5);
    context.fill();
    context.fillStyle = 'rgba(10,12,26,0.85)';
    roundRect(-4, -6, 10, 12, 3);
    context.fill();
    context.fillStyle = car.driver.color;
    context.fillRect(-17, -8, 4, 16); // spoiler
    context.fillStyle = PALETTE.text;
    context.fillRect(8, -2, 5, 4); // nose stripe
    if (car.nitroTimer > 0) {
      context.fillStyle = '#fff3c4';
      context.beginPath();
      context.moveTo(-18, -5);
      context.lineTo(-18 - 10 - Math.random() * 10, 0);
      context.lineTo(-18, 5);
      context.closePath();
      context.fill();
    }
    context.restore();
    // Player ring + name tag.
    if (isPlayer) {
      context.strokeStyle = PALETTE.neonAmber;
      context.globalAlpha = 0.8 + 0.2 * Math.sin(time * 6);
      context.lineWidth = 2;
      context.beginPath();
      context.arc(car.x, car.y, 24, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
    text(car.driver.short, car.x, car.y - 26, 11, isPlayer ? PALETTE.neonAmber : PALETTE.text, 'center');
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawParticles(world) {
    for (const p of world.particles) {
      const a = Math.max(0, p.life / p.max);
      context.globalAlpha = a * (p.kind === 'smoke' ? 0.4 : 0.9);
      context.fillStyle = p.color;
      const size = p.kind === 'smoke' ? 7 + (1 - a) * 8 : 3;
      context.beginPath();
      context.arc(p.x, p.y, size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  /** Top bar: track + lap, race timer + best lap, speed + position + nitro. */
  function drawTopBar(world) {
    panel(0, 0, FIELD.width, TOP_BAR, PALETTE.neonCyan);
    const player = world.player;
    text(world.def.name.toUpperCase(), 16, 26, 15, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    text(`${world.def.tagline}`, 16, 48, 12, PALETTE.muted, 'left');
    text(`LAP ${Math.min(player.lap, LAPS)}/${LAPS}`, 430, 30, 20, PALETTE.text, 'left', FONT_DISPLAY);
    text(`TIME ${formatTime(world.raceTime)}`, 560, 30, 20, PALETTE.text, 'left', FONT_DISPLAY);
    text(`BEST ${formatTime(player.bestLap)}`, 560, 52, 12, PALETTE.muted, 'left');
    text(`${speedKmh(player)} km/h`, 830, 30, 24, PALETTE.neonAmber, 'left', FONT_DISPLAY);
    text(`POS ${player.position}/7`, 990, 30, 24, player.position <= 3 ? PALETTE.good : PALETTE.text, 'left', FONT_DISPLAY);
    text(`NITRO ${player.nitro}/3${player.nitroTimer > 0 ? ' — FIRING' : ''}`, 990, 52, 12, PALETTE.neonMagenta, 'left');
    text(`CHAMP ${world.champ.points[0]} PTS`, 1140, 30, 13, PALETTE.muted, 'left');
    text(`RACE ${world.champ.races + 1}/3`, 1140, 52, 12, PALETTE.muted, 'left');
  }

  /** Left panel: live standings with gaps, colour chips and the leader's crown. */
  function drawStandings(world) {
    panel(0, TOP_BAR + 12, LEFT_PANEL, BOTTOM_BAR - TOP_BAR - 24, PALETTE.neonCyan);
    text('STANDINGS', 14, TOP_BAR + 38, 13, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    const order = [...world.cars].sort((a, b) => a.position - b.position);
    order.forEach((car, i) => {
      const y = TOP_BAR + 66 + i * 34;
      const isPlayer = car === world.player;
      if (isPlayer) {
        context.fillStyle = 'rgba(255, 179, 71, 0.16)';
        context.fillRect(6, y - 16, LEFT_PANEL - 12, 28);
      }
      context.fillStyle = car.driver.color;
      context.fillRect(14, y - 11, 12, 12);
      text(`${i + 1}`, 34, y, 14, PALETTE.text, 'left', FONT_DISPLAY);
      text(car.driver.short, 56, y, 12, isPlayer ? PALETTE.neonAmber : PALETTE.text, 'left');
      const gap = i === 0 ? 'LEADER' : `+${(car.gap / 2.2).toFixed(1)}m`;
      text(gap, LEFT_PANEL - 12, y, 11, PALETTE.muted, 'right');
      if (car.finished) text('FIN', 56, y + 13, 9, PALETTE.good, 'left');
    });
    text('7 CARS · 3 LAPS', 14, BOTTOM_BAR - 44, 11, PALETTE.muted, 'left');
    text(`FEATS ${world.feats.size}/12`, 14, BOTTOM_BAR - 26, 11, PALETTE.neonMagenta, 'left');
  }

  /** Right panel: the track card, the feats earned, and the live event log. */
  function drawSidePanel(world) {
    panel(RIGHT_PANEL, TOP_BAR + 12, FIELD.width - RIGHT_PANEL, BOTTOM_BAR - TOP_BAR - 24, PALETTE.neonMagenta);
    let y = TOP_BAR + 38;
    text(world.def.name.toUpperCase(), RIGHT_PANEL + 12, y, 13, PALETTE.neonMagenta, 'left', FONT_DISPLAY);
    y += 22;
    text(`Par lap ${world.def.parLap}s · ${world.track.pads.filter((p) => !p.taken).length}/8 pads left`, RIGHT_PANEL + 12, y, 11, PALETTE.muted, 'left');
    y += 20;
    text(`Track length ${(world.track.length / 2.2 / 1000).toFixed(2)} km`, RIGHT_PANEL + 12, y, 11, PALETTE.muted, 'left');
    y += 28;
    text('FEATS EARNED', RIGHT_PANEL + 12, y, 12, PALETTE.neonAmber, 'left', FONT_DISPLAY);
    y += 20;
    const earned = FEATS.filter((f) => world.feats.has(f.id));
    if (earned.length === 0) {
      text('None yet — overtake, drift,', RIGHT_PANEL + 12, y, 11, PALETTE.dim, 'left');
      y += 16;
      text('fire nitro to earn them.', RIGHT_PANEL + 12, y, 11, PALETTE.dim, 'left');
    } else {
      for (const f of earned.slice(-4)) {
        text(`★ ${f.name}`, RIGHT_PANEL + 12, y, 11, PALETTE.neonAmber, 'left');
        y += 16;
      }
    }
    y += 14;
    text('RACE LOG', RIGHT_PANEL + 12, y, 12, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    y += 20;
    for (const ev of world.events.slice(-8)) {
      const color = ev.kind === 2 ? PALETTE.neonAmber : ev.kind === 4 ? PALETTE.danger : ev.kind === 8 ? PALETTE.good : PALETTE.muted;
      const line = ev.text.length > 26 ? ev.text.slice(0, 26) + '…' : ev.text;
      text(line, RIGHT_PANEL + 12, y, 10, color, 'left');
      y += 15;
    }
  }

  /** Bottom bar: controls, the minimap with live dots, drift and nitro meters. */
  function drawBottomBar(world) {
    panel(0, BOTTOM_BAR, FIELD.width, FIELD.height - BOTTOM_BAR, PALETTE.neonCyan);
    text('↑/W accelerate · ↓/S brake · ←/→ steer · SHIFT drift · SPACE nitro · P pause', 16, BOTTOM_BAR + 28, 12, PALETTE.muted, 'left');
    text('Click a track card on the title screen to race it. Mouse + keyboard both work.', 16, BOTTOM_BAR + 50, 11, PALETTE.dim, 'left');
    // Drift meter.
    const player = world.player;
    text('DRIFT', 560, BOTTOM_BAR + 28, 11, PALETTE.neonCyan, 'left');
    context.fillStyle = '#1a1d31';
    context.fillRect(620, BOTTOM_BAR + 16, 130, 12);
    context.fillStyle = player.drifting ? PALETTE.neonMagenta : PALETTE.neonCyan;
    context.fillRect(620, BOTTOM_BAR + 16, Math.min(130, (player.driftTime % 4) * 32.5), 12);
    text(`${player.driftTime.toFixed(1)}s drift`, 760, BOTTOM_BAR + 28, 11, PALETTE.muted, 'left');
    // Nitro charges.
    text('NITRO', 560, BOTTOM_BAR + 52, 11, PALETTE.neonMagenta, 'left');
    for (let i = 0; i < 3; i++) {
      context.fillStyle = i < player.nitro ? PALETTE.neonAmber : '#1a1d31';
      context.fillRect(620 + i * 34, BOTTOM_BAR + 42, 28, 12);
    }
    // Minimap: the whole circuit, shrunk, with live dots.
    const mapX = 980;
    const mapY = BOTTOM_BAR + 6;
    const mapW = 280;
    const mapH = 60;
    const sx = mapW / 912;
    const sy = mapH / 556;
    context.strokeStyle = PALETTE.neonCyan;
    context.globalAlpha = 0.8;
    context.lineWidth = 2;
    context.beginPath();
    world.track.points.forEach((p, i) => {
      const mx = mapX + (p.x - 184) * sx;
      const my = mapY + (p.y - 84) * sy;
      if (i === 0) context.moveTo(mx, my);
      else context.lineTo(mx, my);
    });
    context.closePath();
    context.stroke();
    context.globalAlpha = 1;
    for (const car of world.cars) {
      context.fillStyle = car.driver.color;
      context.beginPath();
      context.arc(mapX + (car.x - 184) * sx, mapY + (car.y - 84) * sy, car === player ? 4 : 3, 0, Math.PI * 2);
      context.fill();
    }
    text('CINDER QUAY — LIVE MAP', mapX, BOTTOM_BAR + 14, 9, PALETTE.dim, 'left');
  }

  /** The floating centre banner (FINAL LAP, NITRO!, GO…). */
  function drawBanner(world) {
    if (world.bannerTime <= 0 || world.banner === '') return;
    const alpha = Math.min(1, world.bannerTime);
    context.globalAlpha = alpha;
    text(world.banner, FIELD.width / 2, 108, 30, PALETTE.neonAmber, 'center', FONT_DISPLAY);
    context.globalAlpha = 1;
  }

  /** Countdown lights over the grid. */
  function drawCountdown(world) {
    const n = Math.ceil(world.countdown);
    const label = world.countdown > 0.2 ? String(n) : 'GO!';
    context.fillStyle = 'rgba(11, 14, 32, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text(label, FIELD.width / 2, 340, 120, n === 1 ? PALETTE.neonMagenta : PALETTE.neonAmber, 'center', FONT_DISPLAY);
    text('Lights out in a moment — hold ↑ to launch', FIELD.width / 2, 400, 16, PALETTE.text, 'center');
  }

  /** Title screen: the game name, three track cards, the rivals, the championship table. */
  function drawTitle(world, champ) {
    drawHarbour(world.track);
    drawTrack(world.track);
    context.fillStyle = 'rgba(11, 14, 32, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('CINDER QUAY', FIELD.width / 2, 92, 64, PALETTE.neonAmber, 'center', FONT_DISPLAY);
    text('GRAND PRIX', FIELD.width / 2, 140, 40, PALETTE.neonCyan, 'center', FONT_DISPLAY);
    text('Drift the neon harbour circuit at dusk — 3 tracks · 6 rivals · 3 laps · 8 nitro pads · 12 feats', FIELD.width / 2, 172, 15, PALETTE.text, 'center');
    text('You are the Quay Kid — ember-orange Comet GT, car #7, the home favourite. Start last. Finish first.', FIELD.width / 2, 196, 13, PALETTE.muted, 'center');
    // Track cards.
    titleCards = [];
    TRACKS.forEach((t, i) => {
      const x = 120 + i * 360;
      const y = 230;
      const w = 330;
      const h = 150;
      panel(x, y, w, h, i === world.trackIndex ? PALETTE.neonAmber : PALETTE.neonCyan);
      if (i === world.trackIndex) {
        context.fillStyle = 'rgba(255, 179, 71, 0.12)';
        context.fillRect(x, y, w, h);
      }
      text(`${i + 1}. ${t.name.toUpperCase()}`, x + 16, y + 34, 17, PALETTE.text, 'left', FONT_DISPLAY);
      text(t.tagline, x + 16, y + 60, 12, PALETTE.muted, 'left');
      text(`Par lap ${t.parLap}s · 8 nitro pads · 3 laps`, x + 16, y + 84, 12, PALETTE.text, 'left');
      text(`Wins here: ${champ.wins[0] > 0 && world.trackIndex === i ? 'you took one' : '—'}`, x + 16, y + 108, 12, PALETTE.dim, 'left');
      text(i === world.trackIndex ? '▶ SELECTED — press ENTER' : 'Click to select', x + 16, y + 134, 12, i === world.trackIndex ? PALETTE.neonAmber : PALETTE.neonCyan, 'left');
      titleCards.push({ x, y, w, h, index: i });
    });
    // Rivals, each with its one line.
    panel(120, 404, 560, 190, PALETTE.neonMagenta);
    text('THE FIELD — 6 RIVALS', 136, 432, 14, PALETTE.neonMagenta, 'left', FONT_DISPLAY);
    RIVALS.forEach((r, i) => {
      const y = 458 + i * 22;
      context.fillStyle = r.color;
      context.fillRect(136, y - 10, 12, 12);
      text(r.name, 156, y, 13, PALETTE.text, 'left');
      text(`— ${r.line}`, 290, y, 12, PALETTE.muted, 'left');
    });
    // Championship table.
    panel(700, 404, 460, 190, PALETTE.neonCyan);
    text('CHAMPIONSHIP — 3 RACES', 716, 432, 14, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    const drivers = [world.player.driver, ...RIVALS];
    const order = drivers.map((d, i) => ({ d, pts: champ.points[i], wins: champ.wins[i] })).sort((a, b) => b.pts - a.pts);
    order.forEach((row, i) => {
      const y = 458 + i * 22;
      text(`${i + 1}`, 716, y, 13, PALETTE.text, 'left', FONT_DISPLAY);
      text(row.d.name, 744, y, 13, row.d === world.player.driver ? PALETTE.neonAmber : PALETTE.text, 'left');
      text(`${row.pts} pts · ${row.wins} win${row.wins === 1 ? '' : 's'}`, 1120, y, 12, PALETTE.muted, 'right');
    });
    text('↑/W accelerate · SHIFT drift · SPACE nitro · P pause · 25-18-15-12-10-8-6 points', FIELD.width / 2, 648, 13, PALETTE.muted, 'center');
    text('Pick a track card and press ENTER, or click a card to race it now.', FIELD.width / 2, 676, 13, PALETTE.neonCyan, 'center');
  }

  /** Results screen: the race breakdown, lap times, feats, championship, next track. */
  function drawResults(world) {
    const r = world.results;
    drawHarbour(world.track);
    drawTrack(world.track);
    context.fillStyle = 'rgba(11, 14, 32, 0.78)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const place = r.playerPlace;
    const headline = place === 1 ? 'YOU WIN — CINDER QUAY IS YOURS' : place <= 3 ? `P${place} — ON THE PODIUM` : `P${place} — THE QUAY BITES BACK`;
    text(headline, FIELD.width / 2, 84, 36, place === 1 ? PALETTE.neonAmber : PALETTE.text, 'center', FONT_DISPLAY);
    text(`${world.def.name} · ${formatTime(r.playerTime)} · best lap ${formatTime(r.playerBest)}`, FIELD.width / 2, 116, 15, PALETTE.muted, 'center');
    // Standings table.
    panel(140, 140, 500, 300, PALETTE.neonCyan);
    text('RACE RESULT', 158, 168, 14, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    r.order.forEach((row, i) => {
      const y = 196 + i * 34;
      const isPlayer = row.name.startsWith('You');
      context.fillStyle = row.color;
      context.fillRect(158, y - 11, 12, 12);
      text(`${i + 1}`, 178, y, 14, PALETTE.text, 'left', FONT_DISPLAY);
      text(row.name, 204, y, 13, isPlayer ? PALETTE.neonAmber : PALETTE.text, 'left');
      const gap = i === 0 ? formatTime(row.time) : row.finished ? `+${(row.time - r.order[0].time).toFixed(1)}s` : `+${(row.gap / 2.2).toFixed(0)}m`;
      text(gap, 620, y, 12, PALETTE.muted, 'right');
      if (isPlayer) {
        context.fillStyle = 'rgba(255, 179, 71, 0.14)';
        context.fillRect(146, y - 16, 488, 28);
      }
    });
    // Lap times + feats.
    panel(660, 140, 480, 300, PALETTE.neonMagenta);
    text('YOUR LAPS', 678, 168, 14, PALETTE.neonMagenta, 'left', FONT_DISPLAY);
    r.lapTimes.forEach((t, i) => {
      text(`Lap ${i + 1}`, 678, 196 + i * 26, 13, PALETTE.text, 'left');
      text(formatTime(t), 1120, 196 + i * 26, 13, t === r.playerBest ? PALETTE.good : PALETTE.muted, 'right');
    });
    text('FEATS THIS RACE', 678, 300, 14, PALETTE.neonAmber, 'left', FONT_DISPLAY);
    const feats = FEATS.filter((f) => r.feats.includes(f.id));
    if (feats.length === 0) text('No feats yet — drift more, fire nitro, stay clean.', 678, 326, 12, PALETTE.dim, 'left');
    feats.forEach((f, i) => text(`★ ${f.name} — ${f.text}`, 678, 326 + i * 22, 12, PALETTE.neonAmber, 'left'));
    text(`Feats total: ${r.feats.length}/12`, 678, 420, 12, PALETTE.muted, 'left');
    // Championship + next buttons.
    panel(140, 460, 1000, 110, PALETTE.neonCyan);
    const drivers = [world.player.driver, ...RIVALS];
    const champOrder = drivers.map((d, i) => ({ d, pts: r.champ.points[i] })).sort((a, b) => b.pts - a.pts);
    text('CHAMPIONSHIP', 158, 492, 14, PALETTE.neonCyan, 'left', FONT_DISPLAY);
    champOrder.slice(0, 4).forEach((row, i) => {
      text(`${i + 1}. ${row.d.name} — ${row.pts} pts`, 158 + i * 250, 522, 12, row.d === world.player.driver ? PALETTE.neonAmber : PALETTE.text, 'left');
    });
    resultButtons = [];
    const nextLabel = world.champ.races < 3 ? `NEXT TRACK — ${TRACKS[(world.trackIndex + 1) % 3].name.toUpperCase()}` : 'BACK TO TITLE';
    const bx = 140;
    const by = 590;
    panel(bx, by, 480, 56, PALETTE.neonAmber);
    text(nextLabel, bx + 240, by + 36, 16, PALETTE.neonAmber, 'center', FONT_DISPLAY);
    panel(bx + 520, by, 480, 56, PALETTE.neonCyan);
    text('TITLE SCREEN', bx + 760, by + 36, 16, PALETTE.neonCyan, 'center', FONT_DISPLAY);
    resultButtons.push({ x: bx, y: by, w: 480, h: 56, action: 'next' });
    resultButtons.push({ x: bx + 520, y: by, w: 480, h: 56, action: 'title' });
    text('ENTER = next track · click a button', FIELD.width / 2, 676, 12, PALETTE.dim, 'center');
  }

  /** Which title card a canvas click lands on, or -1. */
  function titleHit(x, y) {
    for (const card of titleCards) {
      if (x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h) return card.index;
    }
    return -1;
  }

  /** Which results button a canvas click lands on, or null. */
  function resultsHit(x, y) {
    for (const b of resultButtons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.action;
    }
    return null;
  }

  /** Paint one frame: harbour, track, cars, HUD, then the screen's own overlay. */
  function draw(world, screen, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.waterDeep;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawTitle(world, world.champ);
      return;
    }
    if (screen === SCREEN_RESULTS) {
      drawResults(world);
      return;
    }
    drawHarbour(world.track);
    drawTrack(world.track);
    drawParticles(world);
    const order = [...world.cars].sort((a, b) => a.position - b.position);
    for (let i = order.length - 1; i >= 0; i--) {
      const car = order[i];
      drawCar(car, car === world.player, time);
    }
    drawTopBar(world);
    drawStandings(world);
    drawSidePanel(world);
    drawBottomBar(world);
    drawBanner(world);
    if (screen === SCREEN_COUNTDOWN) drawCountdown(world);
    if (screen === SCREEN_PAUSED) {
      context.fillStyle = 'rgba(11, 14, 32, 0.6)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      panel(390, 260, 500, 170, PALETTE.neonCyan);
      text('PAUSED', FIELD.width / 2, 330, 40, PALETTE.text, 'center', FONT_DISPLAY);
      text('The harbour waits. Press P to race on.', FIELD.width / 2, 372, 15, PALETTE.muted, 'center');
      text('↑/W accelerate · SHIFT drift · SPACE nitro', FIELD.width / 2, 400, 13, PALETTE.neonCyan, 'center');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, titleHit, resultsHit };
}
