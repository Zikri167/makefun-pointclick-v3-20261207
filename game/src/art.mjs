// art.mjs — every painted pixel of the Sunken Observatory.
// Layered gradients, seeded speckle, soft silhouettes and volumetric
// light, all drawn with Canvas 2D paths. A fixed seed per scene keeps
// every render identical, so screenshots are honest and repeatable.

export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1280;
const H = 720;

function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A pre-rendered grain of painterly speckle, one per seed, laid over
// every scene so flat gradients read as paint rather than plastic.
const speckleCache = new Map();
function speckleLayer(seed) {
  if (speckleCache.has(seed)) return speckleCache.get(seed);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rng = seededRng(seed * 7919 + 13);
  for (let i = 0; i < 2400; i += 1) {
    const x = rng() * W;
    const y = rng() * H;
    const r = 0.5 + rng() * 1.5;
    g.fillStyle = rng() > 0.5 ? 'rgba(255,244,220,0.026)' : 'rgba(8,10,24,0.032)';
    g.beginPath();
    g.ellipse(x, y, r * (1 + rng() * 2), r, rng() * 3, 0, Math.PI * 2);
    g.fill();
  }
  speckleCache.set(seed, c);
  return c;
}

function finishPaint(ctx, seed) {
  ctx.drawImage(speckleLayer(seed), 0, 0);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,16,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

export function sparkle(ctx, x, y, t, phase) {
  const pulse = 0.72 + 0.28 * Math.sin(t * 3.1 + phase);
  const r = 13 * pulse;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35 * Math.sin(t * 1.7 + phase));
  ctx.globalAlpha = 0.55 + 0.4 * pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.fill();
  ctx.globalAlpha *= 0.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,233,168,0.25)';
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- Mira
// The cartographer herself: a third of the screen tall, mustard coat,
// teal scarf, hair in a bun, satchel of charts at her hip.
export function paintMira(ctx, x, groundY, t, walking, facing) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 1.9) * 2.2;
  const swing = walking ? Math.sin(t * 9) : 0;
  const blink = (t % 3.4) < 0.11;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(facing, 1);
  // soft contact shadow
  ellipse(ctx, 0, bob + 4, 46, 9, 'rgba(6,8,18,0.35)');
  const ink = '#23203a';
  ctx.lineCap = 'round';
  // legs and boots
  ctx.strokeStyle = '#3d3654';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-6, -78);
  ctx.lineTo(-6 + swing * 17, -34);
  ctx.lineTo(-4 + swing * 22, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(9, -78);
  ctx.lineTo(9 - swing * 17, -34);
  ctx.lineTo(11 - swing * 22, -4);
  ctx.stroke();
  ctx.fillStyle = '#4a2f22';
  ellipse(ctx, -2 + swing * 22, -3, 13, 6, '#4a2f22');
  ellipse(ctx, 13 - swing * 22, -3, 13, 6, '#4a2f22');
  // coat: a warm mustard bell with a darker hem
  const coat = ctx.createLinearGradient(0, -196, 0, -66);
  coat.addColorStop(0, '#e0a53e');
  coat.addColorStop(0.55, '#c9842e');
  coat.addColorStop(1, '#9a5f24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -196);
  ctx.quadraticCurveTo(-34, -120, -38, -70);
  ctx.quadraticCurveTo(0, -58, 38, -70);
  ctx.quadraticCurveTo(34, -122, 24, -196);
  ctx.quadraticCurveTo(0, -206, -24, -196);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // belt and buttons
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-29, -128, 58, 9);
  ctx.fillStyle = '#e8c877';
  ctx.fillRect(-5, -128, 10, 9);
  ctx.beginPath();
  ctx.arc(0, -168, 3.4, 0, Math.PI * 2);
  ctx.arc(0, -148, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // satchel with a chart tube poking out
  ctx.save();
  ctx.translate(-36, -112);
  ctx.rotate(0.12);
  ctx.fillStyle = '#6d4423';
  rrect(ctx, -16, 0, 34, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  rrect(ctx, -16, 0, 34, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#e9dcc0';
  ctx.save();
  ctx.translate(10, -4);
  ctx.rotate(-0.5);
  ctx.fillRect(-4, -26, 8, 28);
  ctx.restore();
  ctx.restore();
  // arms: far arm dimmer, near arm swings against the stride
  ctx.strokeStyle = '#a86f27';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-20, -188);
  ctx.quadraticCurveTo(-34, -150, -28 + swing * 12, -116);
  ctx.stroke();
  ctx.strokeStyle = '#d99a36';
  ctx.beginPath();
  ctx.moveTo(20, -188);
  ctx.quadraticCurveTo(34, -150, 28 - swing * 12, -116);
  ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(28 - swing * 12, -112, 7, 0, Math.PI * 2);
  ctx.fill();
  // scarf, fluttering a little even at rest
  const flutter = Math.sin(t * 2.6) * 3;
  ctx.fillStyle = '#2e7f86';
  ctx.beginPath();
  ctx.moveTo(-16, -204);
  ctx.quadraticCurveTo(0, -214, 17, -203);
  ctx.quadraticCurveTo(20, -190, 8, -186);
  ctx.quadraticCurveTo(-8, -188, -16, -196);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -198);
  ctx.quadraticCurveTo(-30, -178 + flutter, -26, -156 + flutter);
  ctx.quadraticCurveTo(-16, -164, -8, -184);
  ctx.closePath();
  ctx.fillStyle = '#256a71';
  ctx.fill();
  // head: big, expressive, three-quarter
  const skin = ctx.createRadialGradient(4, -238, 6, 0, -232, 34);
  skin.addColorStop(0, '#ffd9ae');
  skin.addColorStop(1, '#eda96f');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, -232, 27, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // hair and bun
  ctx.fillStyle = '#3a2440';
  ctx.beginPath();
  ctx.ellipse(-3, -252, 28, 19, -0.25, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-24, -262, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-27, -246);
  ctx.quadraticCurveTo(-31, -222, -24, -208);
  ctx.quadraticCurveTo(-18, -224, -19, -244);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8c877';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -272);
  ctx.lineTo(-15, -259);
  ctx.stroke();
  // face
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(3, -243);
  ctx.quadraticCurveTo(10, -246, 16, -243);
  ctx.stroke();
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(5, -235);
    ctx.quadraticCurveTo(10, -233, 15, -235);
    ctx.stroke();
  } else {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(10, -236, 3.1, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(11.2, -237.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#a34d3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(6, -218);
  ctx.quadraticCurveTo(12, -214, 18, -219);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ellipse(ctx, 17, -226, 6, 4, '#e07a5f');
  ctx.globalAlpha = 1;
  ctx.restore();
}

// Nara, the tide-wright: the observatory's young keeper of hinges,
// ropes and iron. A second living person in every scene she shares —
// teal oilskin, rust-red cap over a short bob, tool belt with a wrench
// in hand. Poses: 'talk' gestures mid-conversation, 'rope' keeps one
// hand on the bell rope, 'point' aims an arm at the dials, and
// 'celebrate' throws both arms skyward with a chart scroll in hand.
// Feet at groundY; facing 1 looks right, -1 looks left.
export function paintNara(ctx, x, groundY, t, facing, pose) {
  const bob = Math.sin(t * 2.2 + 1.1) * 1.9;
  const blink = ((t + 1.7) % 3.9) < 0.11;
  const lean = pose === 'rope' ? 0.05 : pose === 'point' ? 0.03 : 0;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(facing, 1);
  ctx.rotate(lean);
  ellipse(ctx, 0, bob + 4, 42, 8.5, 'rgba(6,8,18,0.35)');
  const ink = '#23203a';
  ctx.lineCap = 'round';
  // legs in rolled waders and boots
  ctx.strokeStyle = '#2c3a44';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-6, -76);
  ctx.lineTo(-7, -34);
  ctx.lineTo(-6, -5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -76);
  ctx.lineTo(12, -34);
  ctx.lineTo(13, -5);
  ctx.stroke();
  ctx.fillStyle = '#24303a';
  ctx.fillRect(-14, -16, 15, 13);
  ctx.fillRect(6, -16, 15, 13);
  ctx.fillStyle = '#171f28';
  ellipse(ctx, -4, -3, 13, 5.6, '#171f28');
  ellipse(ctx, 15, -3, 13, 5.6, '#171f28');
  // oilskin jacket: sea-teal, salt-faded at the shoulders
  const jacket = ctx.createLinearGradient(0, -194, 0, -64);
  jacket.addColorStop(0, '#3d9a92');
  jacket.addColorStop(0.5, '#2b7a76');
  jacket.addColorStop(1, '#1d5a5e');
  ctx.fillStyle = jacket;
  ctx.beginPath();
  ctx.moveTo(-23, -194);
  ctx.quadraticCurveTo(-32, -118, -35, -68);
  ctx.quadraticCurveTo(0, -57, 35, -68);
  ctx.quadraticCurveTo(32, -120, 23, -194);
  ctx.quadraticCurveTo(0, -204, -23, -194);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // storm flap, brass snaps and a patch of sailcloth
  ctx.fillStyle = 'rgba(20,60,62,0.55)';
  ctx.fillRect(-4, -192, 9, 118);
  ctx.fillStyle = '#e8c877';
  for (const yy of [-176, -152, -128]) {
    ctx.beginPath();
    ctx.arc(0, yy, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9c9a3';
  ctx.save();
  ctx.translate(-20, -96);
  ctx.rotate(0.14);
  ctx.fillRect(-8, -7, 16, 14);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-8, -7, 16, 14);
  ctx.restore();
  // tool belt: hammer loop, oil can, coiled twine
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(-28, -122, 56, 9);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-4, -122, 9, 9);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-19, -108, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b03a3a';
  rrect(ctx, 14, -114, 10, 13, 3);
  ctx.fill();
  ctx.fillStyle = '#7a2828';
  ctx.fillRect(17, -118, 4, 5);
  // arms by pose: the far arm rests (or joins the celebration), the
  // near arm does the talking
  ctx.strokeStyle = '#226663';
  ctx.lineWidth = 12.5;
  ctx.beginPath();
  ctx.moveTo(-19, -186);
  if (pose === 'celebrate') {
    ctx.quadraticCurveTo(-38, -202, -44, -232 + Math.sin(t * 3.4 + 1) * 3);
  } else {
    ctx.quadraticCurveTo(-32, -148, -27, -114);
  }
  ctx.stroke();
  ctx.fillStyle = '#e8b07e';
  ctx.beginPath();
  ctx.arc(pose === 'celebrate' ? -44 : -27, pose === 'celebrate' ? -234 + Math.sin(t * 3.4 + 1) * 3 : -110, 6.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#31958d';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(19, -186);
  if (pose === 'celebrate') {
    ctx.quadraticCurveTo(40, -210, 50, -248 + Math.sin(t * 3.4) * 3);
  } else if (pose === 'point') {
    ctx.quadraticCurveTo(42, -178, 58, -168 + Math.sin(t * 2.4) * 2);
  } else if (pose === 'rope') {
    ctx.quadraticCurveTo(40, -172, 50, -146);
  } else {
    ctx.quadraticCurveTo(36, -160, 32, -134 + Math.sin(t * 2.8) * 4);
  }
  ctx.stroke();
  const hand = pose === 'celebrate' ? [51, -250 + Math.sin(t * 3.4) * 3]
    : pose === 'point' ? [60, -168 + Math.sin(t * 2.4) * 2]
    : pose === 'rope' ? [51, -144] : [32, -130 + Math.sin(t * 2.8) * 4];
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(hand[0], hand[1], 7, 0, Math.PI * 2);
  ctx.fill();
  if (pose === 'celebrate') {
    // the finished chart scroll, waved high at the sky
    ctx.save();
    ctx.translate(hand[0], hand[1]);
    ctx.rotate(-0.55 + Math.sin(t * 3.4) * 0.08);
    ctx.fillStyle = '#e9dcc0';
    rrect(ctx, -6.5, -46, 13, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#b03a3a';
    ctx.fillRect(-6.5, -16, 13, 6);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.6;
    rrect(ctx, -6.5, -46, 13, 50, 6);
    ctx.stroke();
    ctx.restore();
  } else {
    // her wrench, never far from her hand
    ctx.save();
    ctx.translate(hand[0], hand[1]);
    ctx.rotate(pose === 'point' ? 1.25 : 0.5);
    ctx.strokeStyle = '#aeb9c4';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -19);
    ctx.stroke();
    ctx.strokeStyle = '#8d9aa8';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -23, 5.4, Math.PI * 0.35, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  }
  // head: young, bright, three-quarter like Mira's
  const skin = ctx.createRadialGradient(4, -238, 6, 0, -232, 34);
  skin.addColorStop(0, '#ffdcb2');
  skin.addColorStop(1, '#e8a06a');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, -232, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // short bob under a rust-red tide-wright's cap
  ctx.fillStyle = '#26314a';
  ctx.beginPath();
  ctx.moveTo(-25, -244);
  ctx.quadraticCurveTo(-29, -218, -23, -204);
  ctx.quadraticCurveTo(-16, -216, -17, -240);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -246);
  ctx.quadraticCurveTo(28, -224, 22, -208);
  ctx.quadraticCurveTo(17, -222, 17, -242);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8543a';
  ctx.beginPath();
  ctx.ellipse(-1, -254, 27, 14, -0.06, Math.PI * 0.98, Math.PI * 2.02);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(19, -248, 13, 4.4, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8f3e2a';
  ctx.beginPath();
  ctx.arc(-1, -267, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // face: quick grin, freckles from a life outdoors
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(3, -243);
  ctx.quadraticCurveTo(10, -246, 16, -243);
  ctx.stroke();
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(5, -235);
    ctx.quadraticCurveTo(10, -233, 15, -235);
    ctx.stroke();
  } else {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(10, -236, 3.1, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(11.2, -237.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#9a4632';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(5, -219);
  ctx.quadraticCurveTo(12, -213, 19, -220);
  ctx.stroke();
  ctx.fillStyle = 'rgba(154,90,60,0.65)';
  for (const [fx, fy] of [[14, -226], [18, -228], [11, -224]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.3;
  ellipse(ctx, 18, -224, 5.6, 3.8, '#e07a5f');
  ctx.globalAlpha = 1;
  // a pencil tucked behind her ear, ready for tide tables
  ctx.strokeStyle = '#e8c877';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -240);
  ctx.lineTo(-13, -252);
  ctx.stroke();
  ctx.restore();
}

// The warden gull: the observatory's second resident, big enough to
// argue with. Perched, feathered, and visibly alive — head tilts, wing
// settles, crest bobs. Feet at (x, y); flip faces it left.
export function paintWardenGull(ctx, x, y, t, s, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  const bob = Math.sin(t * 1.6) * 1.6;
  const tilt = Math.sin(t * 0.9) * 0.09;
  ellipse(ctx, 0, 3, 30, 5, 'rgba(6,8,18,0.3)');
  // tail feathers, fanned behind
  ctx.fillStyle = '#cdd8e6';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.translate(-26, -22 + bob);
    ctx.rotate(0.5 + i * 0.22);
    ctx.beginPath();
    ctx.ellipse(-12, 0, 15, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // body: plump, shaded from pearl to slate
  const body = ctx.createLinearGradient(0, -44, 0, -4);
  body.addColorStop(0, '#f7fafd');
  body.addColorStop(0.6, '#dde6f0');
  body.addColorStop(1, '#aebfd2');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -24 + bob, 36, 21, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.35)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // folded wing with feather arcs
  ctx.save();
  ctx.translate(-4, -26 + bob);
  ctx.rotate(Math.sin(t * 2.1) * 0.03);
  ctx.fillStyle = '#b9c8da';
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.quadraticCurveTo(-6, -14, 20, -6);
  ctx.quadraticCurveTo(24, 4, 8, 10);
  ctx.quadraticCurveTo(-12, 13, -26, 2);
  ctx.fill();
  ctx.strokeStyle = '#8fa5bd';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-18 + i * 4, 2 + i * 2);
    ctx.quadraticCurveTo(0, -6 + i * 3, 16 - i * 2, 0 + i * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7290';
  ctx.beginPath();
  ctx.ellipse(17, 3, 6, 3.4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // chest fluff
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(22, -18 + bob, 13, 11, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // head, tilting with opinions
  ctx.save();
  ctx.translate(28, -40 + bob);
  ctx.rotate(tilt);
  ctx.fillStyle = '#fbfdff';
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,58,0.3)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // crest feather
  ctx.strokeStyle = '#d5e1ee';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -13);
  ctx.quadraticCurveTo(-8, -21, -15, -22 + Math.sin(t * 2.6) * 1.5);
  ctx.stroke();
  // beak: long, orange, with the red spot of office
  ctx.fillStyle = '#f0a03a';
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(30, 1.5);
  ctx.lineTo(11, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d95f43';
  ctx.beginPath();
  ctx.arc(20, 2.4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // eye: bright, judging
  const gullBlink = (t % 4.1) < 0.1;
  if (gullBlink) {
    ctx.strokeStyle = '#23203a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(3, -3);
    ctx.lineTo(9, -3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#23203a';
    ctx.beginPath();
    ctx.arc(6, -3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(6.9, -3.9, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // legs and webbed feet gripping the perch
  ctx.strokeStyle = '#e8912f';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-5, 1);
  ctx.moveTo(8, -6);
  ctx.lineTo(9, 1);
  ctx.stroke();
  ctx.fillStyle = '#e8912f';
  ctx.beginPath();
  ctx.ellipse(-5, 2.4, 6.4, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(10, 2.4, 6.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The Keeper's Echo, standing in the map room: a translucent figure in
// a long robe, stepped half out of the tall mirror. Feet at groundY.
export function paintEchoFigure(ctx, x, groundY, t) {
  const sway = Math.sin(t * 0.8) * 2.4;
  ctx.save();
  ctx.translate(x + sway, groundY);
  // light pooled at her feet
  const poolPulse = 0.32 + 0.08 * Math.sin(t * 1.7);
  const pool = ctx.createRadialGradient(0, -4, 4, 0, -4, 74);
  pool.addColorStop(0, 'rgba(200,232,255,0.55)');
  pool.addColorStop(1, 'rgba(200,232,255,0)');
  ctx.globalAlpha = poolPulse + 0.3;
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(0, -4, 74, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // the robe: layered veils widening to a wavy hem that never quite lands
  const robe = ctx.createLinearGradient(0, -196, 0, -4);
  robe.addColorStop(0, 'rgba(226,242,255,0.78)');
  robe.addColorStop(0.55, 'rgba(178,212,240,0.5)');
  robe.addColorStop(1, 'rgba(140,180,220,0.16)');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-17, -188);
  ctx.quadraticCurveTo(-30, -110, -38, -26);
  for (let i = 0; i <= 4; i += 1) {
    const hx = -38 + i * 19;
    ctx.quadraticCurveTo(hx + 9, -12 + Math.sin(t * 1.3 + i * 1.6) * 3, hx + 19, -24);
  }
  ctx.quadraticCurveTo(30, -110, 17, -188);
  ctx.quadraticCurveTo(0, -198, -17, -188);
  ctx.fill();
  // an inner veil, brighter, so she reads as depth not fog
  ctx.fillStyle = 'rgba(240,250,255,0.34)';
  ctx.beginPath();
  ctx.moveTo(-9, -182);
  ctx.quadraticCurveTo(-16, -100, -19, -30);
  ctx.quadraticCurveTo(0, -20, 19, -30);
  ctx.quadraticCurveTo(16, -100, 9, -182);
  ctx.quadraticCurveTo(0, -190, -9, -182);
  ctx.fill();
  // sash of deeper blue across the robe
  ctx.strokeStyle = 'rgba(90,130,175,0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-20, -150);
  ctx.quadraticCurveTo(2, -132, 22, -104);
  ctx.stroke();
  // arms: one stretched out in a clear pointing gesture toward the
  // dawn dials across the room, the other resting at her side — she
  // directs, she does not merely hover
  ctx.strokeStyle = 'rgba(215,238,255,0.8)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -178);
  ctx.quadraticCurveTo(-42, -166, -62, -146 + Math.sin(t * 1.1) * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(15, -178);
  ctx.quadraticCurveTo(30, -150, 27, -122);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  ctx.beginPath();
  ctx.arc(-64, -144 + Math.sin(t * 1.1) * 2, 5.6, 0, Math.PI * 2);
  ctx.arc(27, -120, 5.4, 0, Math.PI * 2);
  ctx.fill();
  // a short ray of light from her pointing hand toward the dials
  ctx.strokeStyle = 'rgba(200,232,255,0.4)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.moveTo(-68, -142 + Math.sin(t * 1.1) * 2);
  ctx.lineTo(-120, -122);
  ctx.stroke();
  ctx.setLineDash([]);
  // head: pale, kind, unmistakably a person
  const face = ctx.createRadialGradient(3, -224, 4, 0, -218, 30);
  face.addColorStop(0, 'rgba(248,253,255,0.95)');
  face.addColorStop(1, 'rgba(185,214,240,0.7)');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.ellipse(0, -218, 21, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  // hair swept up into the keeper's bun
  ctx.fillStyle = 'rgba(120,158,198,0.75)';
  ctx.beginPath();
  ctx.ellipse(-2, -238, 22, 13, -0.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-19, -246, 8.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-21, -232);
  ctx.quadraticCurveTo(-25, -210, -19, -198);
  ctx.quadraticCurveTo(-14, -212, -15, -230);
  ctx.closePath();
  ctx.fill();
  // face
  ctx.fillStyle = 'rgba(52,72,102,0.85)';
  ctx.beginPath();
  ctx.ellipse(-6, -219, 2.4, 3.6, 0, 0, Math.PI * 2);
  ctx.ellipse(8, -219, 2.4, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,72,102,0.8)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-3, -206);
  ctx.quadraticCurveTo(2, -202, 7, -206);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -227);
  ctx.quadraticCurveTo(-6, -229, -2, -227);
  ctx.moveTo(4, -227);
  ctx.quadraticCurveTo(8, -229, 12, -227);
  ctx.stroke();
  // shimmer lines drifting down the veil
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = -2; i <= 2; i += 1) {
    ctx.globalAlpha = 0.2 + 0.16 * Math.sin(t * 1.9 + i * 1.4);
    ctx.beginPath();
    ctx.moveTo(i * 11, -196);
    ctx.quadraticCurveTo(i * 13 + Math.sin(t + i) * 3, -110, i * 15, -34);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // motes of light rising around her
  ctx.fillStyle = 'rgba(220,242,255,0.8)';
  for (let i = 0; i < 7; i += 1) {
    const my = -8 - ((t * 13 + i * 41) % 180);
    const mx = Math.sin(i * 2.3 + t * 0.7) * 30;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.4 + i * 2.1));
    ctx.beginPath();
    ctx.arc(mx, my, 1.7 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A close-up face for the dialogue box: Mira, or the silvery Echo.
export function paintPortrait(ctx, x, y, r, t, speaker) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  if (speaker === 'Warden Gull') {
    const sky = ctx.createLinearGradient(x, y - r, x, y + r);
    sky.addColorStop(0, '#c96f4a');
    sky.addColorStop(0.55, '#7a5a7e');
    sky.addColorStop(1, '#2e4a66');
    ctx.fillStyle = sky;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ellipse(ctx, x - r * 0.3, y + r * 0.55, r * 0.75, r * 0.42, '#dde6f0');
    ctx.fillStyle = '#fbfdff';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.08, y - r * 0.02, r * 0.52, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d5e1ee';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.2, y - r * 0.58);
    ctx.quadraticCurveTo(x - r * 0.34, y - r * 0.86, x - r * 0.58, y - r * 0.88 + Math.sin(t * 2.6) * 2);
    ctx.stroke();
    ctx.fillStyle = '#f0a03a';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.34, y - r * 0.08);
    ctx.lineTo(x + r * 1.02, y + r * 0.08);
    ctx.lineTo(x + r * 0.34, y + r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d95f43';
    ctx.beginPath();
    ctx.arc(x + r * 0.66, y + r * 0.1, r * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#23203a';
    ctx.beginPath();
    ctx.arc(x + r * 0.12, y - r * 0.16, r * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(x + r * 0.15, y - r * 0.19, r * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8fa5bd';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.55, y + r * 0.5);
    ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.36, x + r * 0.18, y + r * 0.5);
    ctx.stroke();
  } else if (speaker === 'The Keeper’s Echo') {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r * 1.4);
    g.addColorStop(0, '#dfe9f2');
    g.addColorStop(1, '#5d7290');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = 'rgba(240,248,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.08, r * 0.52, r * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#42506a';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.2, y - r * 0.05, r * 0.07, r * 0.11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.2, y - r * 0.05, r * 0.07, r * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#42506a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.14, y + r * 0.34);
    ctx.quadraticCurveTo(x, y + r * 0.42, x + r * 0.14, y + r * 0.34);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * r * 0.3, y - r);
      ctx.lineTo(x + i * r * 0.42, y + r);
      ctx.stroke();
    }
  } else if (speaker.startsWith('Nara')) {
    const bg = ctx.createLinearGradient(x, y - r, x, y + r);
    bg.addColorStop(0, '#2e6a72');
    bg.addColorStop(1, '#17323e');
    ctx.fillStyle = bg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const skin = ctx.createRadialGradient(x + r * 0.15, y - r * 0.1, 4, x, y, r * 0.95);
    skin.addColorStop(0, '#ffdcb2');
    skin.addColorStop(1, '#e8a06a');
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.08, r * 0.54, r * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26314a';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.56, y - r * 0.34);
    ctx.quadraticCurveTo(x - r * 0.64, y + r * 0.22, x - r * 0.48, y + r * 0.42);
    ctx.quadraticCurveTo(x - r * 0.36, y + r * 0.05, x - r * 0.38, y - r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + r * 0.54, y - r * 0.36);
    ctx.quadraticCurveTo(x + r * 0.62, y + r * 0.14, x + r * 0.47, y + r * 0.34);
    ctx.quadraticCurveTo(x + r * 0.37, y, x + r * 0.38, y - r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8543a';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.02, y - r * 0.52, r * 0.6, r * 0.32, -0.05, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + r * 0.44, y - r * 0.38, r * 0.3, r * 0.1, 0.18, 0, Math.PI * 2);
    ctx.fill();
    const blink = ((t + 1.7) % 3.9) < 0.11;
    ctx.strokeStyle = '#23203a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, y - r * 0.2);
    ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.26, x - r * 0.06, y - r * 0.2);
    ctx.moveTo(x + r * 0.08, y - r * 0.2);
    ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.26, x + r * 0.32, y - r * 0.2);
    ctx.stroke();
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.28, y - r * 0.06);
      ctx.lineTo(x - r * 0.08, y - r * 0.06);
      ctx.moveTo(x + r * 0.1, y - r * 0.06);
      ctx.lineTo(x + r * 0.3, y - r * 0.06);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#23203a';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.18, y - r * 0.06, r * 0.06, r * 0.1, 0, 0, Math.PI * 2);
      ctx.ellipse(x + r * 0.2, y - r * 0.06, r * 0.06, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.arc(x - r * 0.16, y - r * 0.09, r * 0.025, 0, Math.PI * 2);
      ctx.arc(x + r * 0.22, y - r * 0.09, r * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#9a4632';
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.14, y + r * 0.3);
    ctx.quadraticCurveTo(x + r * 0.02, y + r * 0.43, x + r * 0.18, y + r * 0.29);
    ctx.stroke();
    ctx.fillStyle = 'rgba(154,90,60,0.7)';
    for (const [fx, fy] of [[0.26, 0.16], [0.34, 0.12], [0.2, 0.2]]) {
      ctx.beginPath();
      ctx.arc(x + r * fx, y + r * fy, r * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2b7a76';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.94, r * 0.64, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c877';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.46, y - r * 0.28);
    ctx.lineTo(x - r * 0.3, y - r * 0.48);
    ctx.stroke();
  } else {
    const bg = ctx.createLinearGradient(x, y - r, x, y + r);
    bg.addColorStop(0, '#7a4a63');
    bg.addColorStop(1, '#2c2a4a');
    ctx.fillStyle = bg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const skin = ctx.createRadialGradient(x + r * 0.15, y - r * 0.1, 4, x, y, r * 0.95);
    skin.addColorStop(0, '#ffd9ae');
    skin.addColorStop(1, '#eda96f');
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.06, r * 0.56, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2440';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.08, y - r * 0.52, r * 0.6, r * 0.4, -0.2, Math.PI * 0.9, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.52, y - r * 0.66, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.58, y - r * 0.4);
    ctx.quadraticCurveTo(x - r * 0.66, y + r * 0.1, x - r * 0.5, y + r * 0.34);
    ctx.quadraticCurveTo(x - r * 0.38, y, x - r * 0.4, y - r * 0.36);
    ctx.closePath();
    ctx.fill();
    const blink = (t % 3.4) < 0.11;
    ctx.strokeStyle = '#23203a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, y - r * 0.22);
    ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.28, x - r * 0.06, y - r * 0.22);
    ctx.moveTo(x + r * 0.08, y - r * 0.22);
    ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.28, x + r * 0.32, y - r * 0.22);
    ctx.stroke();
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.28, y - r * 0.08);
      ctx.lineTo(x - r * 0.08, y - r * 0.08);
      ctx.moveTo(x + r * 0.1, y - r * 0.08);
      ctx.lineTo(x + r * 0.3, y - r * 0.08);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#23203a';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.18, y - r * 0.08, r * 0.06, r * 0.1, 0, 0, Math.PI * 2);
      ctx.ellipse(x + r * 0.2, y - r * 0.08, r * 0.06, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.arc(x - r * 0.16, y - r * 0.11, r * 0.025, 0, Math.PI * 2);
      ctx.arc(x + r * 0.22, y - r * 0.11, r * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#a34d3a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.12, y + r * 0.3);
    ctx.quadraticCurveTo(x + r * 0.02, y + r * 0.4, x + r * 0.16, y + r * 0.29);
    ctx.stroke();
    ctx.globalAlpha = 0.3;
    ellipse(ctx, x + r * 0.34, y + r * 0.14, r * 0.13, r * 0.08, '#e07a5f');
    ellipse(ctx, x - r * 0.34, y + r * 0.14, r * 0.13, r * 0.08, '#e07a5f');
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#2e7f86';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.92, r * 0.62, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

// ------------------------------------------------------------ item icons
export function paintItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  ctx.lineCap = 'round';
  if (item === 'oil') {
    ctx.fillStyle = '#d98a2b';
    rrect(ctx, -9, -6, 18, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#a8641c';
    ctx.fillRect(-4, -16, 8, 11);
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(-5, -20, 10, 5);
    ctx.fillStyle = 'rgba(255,240,200,0.75)';
    ctx.fillRect(-5, -2, 4, 16);
  } else if (item === 'crank' || item === 'crankOiled') {
    ctx.strokeStyle = item === 'crank' ? '#b06a3a' : '#e8c877';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(-14, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(8, 8);
    ctx.stroke();
    ctx.fillStyle = item === 'crank' ? '#8a4f28' : '#c9a45c';
    ctx.beginPath();
    ctx.arc(8, 12, 6, 0, Math.PI * 2);
    ctx.fill();
    if (item === 'crank') {
      ctx.fillStyle = 'rgba(122,58,26,0.8)';
      ctx.beginPath();
      ctx.arc(-14, 2, 3, 0, Math.PI * 2);
      ctx.arc(0, -6, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,244,200,0.9)';
      ctx.beginPath();
      ctx.arc(-14, -12, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (item === 'chart') {
    ctx.save();
    ctx.rotate(-0.18);
    ctx.fillStyle = '#e9dcc0';
    rrect(ctx, -17, -13, 34, 26, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#31456e';
    const pts = [[-10, 4], [-3, -4], [5, -1], [11, -7]];
    ctx.strokeStyle = '#31456e';
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (item === 'arm') {
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = '#e8c877';
    ctx.beginPath();
    ctx.arc(-16, 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(13, -13, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item === 'opener') {
    ctx.save();
    ctx.rotate(0.7);
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-3, -20);
    ctx.lineTo(3, -20);
    ctx.lineTo(2, 2);
    ctx.lineTo(-2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6d4423';
    rrect(ctx, -4, 2, 8, 16, 3);
    ctx.fill();
    ctx.restore();
  } else if (item === 'lens') {
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, 18);
    g.addColorStop(0, '#eafcff');
    g.addColorStop(0.55, '#7fd4e8');
    g.addColorStop(1, '#2e7f9e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(-5, -6, 4, 2.4, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === 'shell') {
    const sg = ctx.createLinearGradient(-14, -14, 16, 16);
    sg.addColorStop(0, '#f6d9c8');
    sg.addColorStop(0.55, '#e8a58e');
    sg.addColorStop(1, '#b96a5e');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a4a3e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(1, 2, 10, 0.4, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1, 2, 5.4, 0.4, Math.PI * 1.8);
    ctx.stroke();
    ctx.fillStyle = '#fff3e2';
    ctx.beginPath();
    ctx.ellipse(-6, -6, 4.4, 2.6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a85a4c';
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.quadraticCurveTo(17, 15, 14, 20);
    ctx.quadraticCurveTo(7, 18, 8, 12);
    ctx.fill();
  } else if (item === 'feather') {
    ctx.save();
    ctx.rotate(0.5);
    ctx.fillStyle = '#f2f6fb';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.quadraticCurveTo(11, -8, 7, 8);
    ctx.quadraticCurveTo(4, 16, 0, 18);
    ctx.quadraticCurveTo(-5, 14, -7, 4);
    ctx.quadraticCurveTo(-9, -9, 0, -20);
    ctx.fill();
    ctx.strokeStyle = '#aebfd2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, -12 + i * 6);
      ctx.lineTo(6, -16 + i * 6);
      ctx.moveTo(0, -12 + i * 6);
      ctx.lineTo(-6, -16 + i * 6);
      ctx.stroke();
    }
    ctx.restore();
  } else if (item === 'ink') {
    ctx.fillStyle = '#23203a';
    rrect(ctx, -10, -4, 20, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#31456e';
    ctx.beginPath();
    ctx.ellipse(0, -4, 10, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e1428';
    ctx.beginPath();
    ctx.ellipse(0, -4.6, 6.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,220,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(-2.4, -5.4, 2.2, 0.9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(10, 6);
    ctx.stroke();
    ctx.fillStyle = '#dfe6ee';
    ctx.save();
    ctx.translate(9, -13);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3, 4);
    ctx.lineTo(-3, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (item === 'compass') {
    const cg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 17);
    cg.addColorStop(0, '#f6ecd4');
    cg.addColorStop(1, '#d9c49a');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2e';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = '#8a6a2e';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a) * 13.6, Math.sin(a) * 13.6);
      ctx.stroke();
    }
    ctx.fillStyle = '#b03a3a';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(3, 0);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#31456e';
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.lineTo(3, 0);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -19, 3.6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item === 'kelp') {
    ctx.strokeStyle = '#57c785';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 8, 16);
      ctx.quadraticCurveTo(i * 8 + 5, 0, i * 8 - 2, -16);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(140,255,190,0.85)';
    ctx.beginPath();
    ctx.arc(-2, -10, 3, 0, Math.PI * 2);
    ctx.arc(7, 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------- terrace
function paintTerrace(ctx, state, t, seed) {
  const rng = seededRng(seed);
  ctx.fillStyle = vgrad(ctx, 0, 340, [[0, '#1b2340'], [0.45, '#4a3a5e'], [0.78, '#c96f4a'], [1, '#f2b879']]);
  ctx.fillRect(0, 0, W, 345);
  glow(ctx, 872, 320, 230, 'rgba(255,190,110,0.85)', 0.5);
  ellipse(ctx, 872, 320, 32, 28, '#ffd9a0');
  // the sky in bands: violet deepening upward, ember lingering low
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#141b3d';
  ctx.fillRect(0, 0, W, 64);
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#7a4a63';
  ctx.fillRect(0, 150, W, 42);
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#f2a56a';
  ctx.fillRect(0, 268, W, 30);
  ctx.globalAlpha = 1;
  // first stars pricking through the upper dusk
  for (let i = 0; i < 70; i += 1) {
    const sx = rng() * W;
    const sy = rng() * 170;
    ctx.globalAlpha = (1 - sy / 190) * (0.3 + rng() * 0.6) * (0.6 + 0.4 * Math.sin(t * 1.8 + i * 2.3));
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + rng() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // dusk clouds, layered and slow
  for (let i = 0; i < 14; i += 1) {
    const cx = rng() * W;
    const cy = 30 + rng() * 190;
    const drift = Math.sin(t * 0.05 + i) * 8;
    ctx.globalAlpha = 0.09 + rng() * 0.13;
    ellipse(ctx, cx + drift, cy, 90 + rng() * 150, 10 + rng() * 12, i % 3 ? '#2c2447' : '#e8906a');
    ellipse(ctx, cx + drift + 30, cy + 7, 60 + rng() * 90, 7 + rng() * 8, i % 3 ? '#241d3d' : '#d97f5c');
    // a rim of ember light along each cloud's underside
    ctx.globalAlpha *= 1.7;
    ellipse(ctx, cx + drift + 12, cy + 13, 70 + rng() * 110, 3.4, '#ffb37a');
  }
  ctx.globalAlpha = 1;
  // sea with a column of sun-streaks
  ctx.fillStyle = vgrad(ctx, 340, 445, [[0, '#7a5a6e'], [0.3, '#3d5a6e'], [1, '#274b5e']]);
  ctx.fillRect(0, 340, W, 105);
  for (let i = 0; i < 90; i += 1) {
    const y = 348 + rng() * 90;
    const spread = 30 + (y - 340) * 1.6;
    const x = 872 + (rng() - 0.5) * spread * 2;
    ctx.globalAlpha = 0.12 + rng() * 0.4;
    ctx.fillStyle = '#ffcf96';
    ctx.fillRect(x, y, 8 + rng() * 30, 1.6);
  }
  ctx.globalAlpha = 1;
  // headlands
  ctx.fillStyle = '#241f3d';
  ctx.beginPath();
  ctx.moveTo(0, 345);
  ctx.quadraticCurveTo(150, 300, 330, 345);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 345);
  ctx.quadraticCurveTo(1150, 306, 1010, 345);
  ctx.closePath();
  ctx.fill();
  // a lighthouse keeping the far headland, beam sweeping the dusk
  ctx.save();
  ctx.translate(200, 318);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-9, 26);
  ctx.lineTo(-6, -22);
  ctx.lineTo(6, -22);
  ctx.lineTo(9, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b03a3a';
  ctx.fillRect(-7.4, -8, 14.8, 8);
  ctx.fillRect(-8.4, 8, 16.8, 8);
  ctx.fillStyle = '#2c2447';
  ctx.fillRect(-7, -30, 14, 9);
  glow(ctx, 0, -25, 30, 'rgba(255,220,150,0.85)', 0.75);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(0, -25, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.1 + 0.04 * Math.sin(t * 0.7);
  ctx.fillStyle = '#ffe2b0';
  ctx.beginPath();
  ctx.moveTo(0, -25);
  ctx.lineTo(190, -2);
  ctx.lineTo(190, 26);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // a sailboat making for harbour before the storm
  ctx.save();
  ctx.translate(452 + Math.sin(t * 0.22) * 5, 376);
  ctx.fillStyle = '#241d3d';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(14, 8);
  ctx.lineTo(-14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -30);
  ctx.lineTo(15, -2);
  ctx.closePath();
  ctx.fillStyle = '#3d3358';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.lineTo(-2, -24);
  ctx.lineTo(-13, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // distant gulls heading home across the ember band, in a loose V
  ctx.strokeStyle = 'rgba(36,29,61,0.75)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 9; i += 1) {
    const rank = Math.ceil(i / 2);
    const side = i === 0 ? 0 : (i % 2 ? -1 : 1);
    const gx = 430 + side * rank * 46 + Math.sin(t * 0.4 + i * 2) * 6;
    const gy = 96 + rank * 15 + Math.cos(t * 0.5 + i) * 3;
    const flap = Math.sin(t * 3.2 + i * 1.7) * 3;
    const s = 1 - rank * 0.07;
    ctx.beginPath();
    ctx.moveTo(gx - 11 * s, gy + flap);
    ctx.quadraticCurveTo(gx - 4 * s, gy - 4 * s, gx, gy);
    ctx.quadraticCurveTo(gx + 4 * s, gy - 4 * s, gx + 11 * s, gy + flap);
    ctx.stroke();
  }
  // wet terrace sand and stone
  ctx.fillStyle = vgrad(ctx, 440, H, [[0, '#6e5648'], [0.4, '#54403c'], [1, '#332a33']]);
  ctx.fillRect(0, 440, W, H - 440);
  for (let i = 0; i < 26; i += 1) {
    ctx.globalAlpha = 0.1 + rng() * 0.14;
    ellipse(ctx, rng() * W, 470 + rng() * 220, 40 + rng() * 110, 7 + rng() * 10, rng() > 0.5 ? '#8a6a52' : '#241d2c');
  }
  ctx.globalAlpha = 1;
  // a path of worn stone slabs from the steps to the dome door
  for (let i = 0; i < 9; i += 1) {
    const sx = 250 + i * 88;
    const sy = 528 + Math.sin(i * 1.7) * 5;
    ctx.fillStyle = i % 2 ? '#5d4c46' : '#66544c';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,20,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,180,0.16)';
    ctx.beginPath();
    ctx.ellipse(sx - 4, sy - 2, 30, 6, 0, Math.PI * 1.05, Math.PI * 1.7);
    ctx.stroke();
  }
  // crates, a bucket, and a coil of rope: the terrace is worked, not staged
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(36, 496, 62, 48);
  ctx.fillStyle = '#6d4e2e';
  ctx.fillRect(48, 462, 54, 40);
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(36, 496, 62, 48);
  ctx.strokeRect(48, 462, 54, 40);
  ctx.beginPath();
  ctx.moveTo(36, 520);
  ctx.lineTo(98, 520);
  ctx.moveTo(48, 482);
  ctx.lineTo(102, 482);
  ctx.moveTo(48, 462);
  ctx.lineTo(102, 502);
  ctx.moveTo(102, 462);
  ctx.lineTo(48, 502);
  ctx.stroke();
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(112, 512);
  ctx.lineTo(140, 512);
  ctx.lineTo(136, 540);
  ctx.lineTo(116, 540);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d6a76';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(126, 512, 13, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#b59a6a';
  ctx.lineWidth = 3.6;
  for (const rr of [13, 8.6, 4.6]) {
    ctx.beginPath();
    ctx.ellipse(336, 540, rr, rr * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // shells and a starfish left by the tide
  for (const [sx, sy, sc] of [[548, 522, 1], [806, 512, 0.8], [300, 538, 0.9]]) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#e8a58e';
    ctx.beginPath();
    ctx.arc(0, 0, 6, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#b96a5e';
    ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(i * 2.6, -5.4 + Math.abs(i) * 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(688, 492);
  ctx.fillStyle = '#d97f5c';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 4.4, 7.4, 3.2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // tidal pool holding the dusk, ringed with wet stones
  const pool = ctx.createLinearGradient(620, 505, 820, 560);
  pool.addColorStop(0, '#e8906a');
  pool.addColorStop(0.5, '#7a5a7e');
  pool.addColorStop(1, '#2e4a66');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(720, 532, 102, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    ctx.globalAlpha = 0.25 + rng() * 0.4;
    ctx.fillStyle = '#ffe2b0';
    ctx.fillRect(650 + rng() * 130, 522 + rng() * 18, 6 + rng() * 16, 1.4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#4c3f45';
  for (const [px, py, pr] of [[626, 524, 13], [648, 544, 10], [806, 522, 12], [790, 546, 9], [700, 552, 8]]) {
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the glass dome, cracked, on its stone drum
  ctx.fillStyle = '#3d3348';
  ctx.fillRect(920, 330, 360, 215);
  ctx.fillStyle = '#4c3f57';
  ctx.fillRect(920, 330, 360, 16);
  const domeG = ctx.createLinearGradient(920, 120, 1280, 340);
  domeG.addColorStop(0, 'rgba(190,225,235,0.34)');
  domeG.addColorStop(0.6, 'rgba(140,190,215,0.16)');
  domeG.addColorStop(1, 'rgba(240,170,120,0.22)');
  ctx.fillStyle = domeG;
  ctx.beginPath();
  ctx.arc(1100, 335, 195, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,245,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 6; i += 1) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(1100, 335);
    ctx.lineTo(1100 + Math.cos(a) * 195, 335 + Math.sin(a) * 195);
    ctx.stroke();
  }
  for (const rr of [65, 125, 175]) {
    ctx.beginPath();
    ctx.arc(1100, 335, rr, Math.PI, 0);
    ctx.stroke();
  }
  // the crack: a bright jagged star in one pane
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  const crackRng = seededRng(seed + 41);
  for (let i = 0; i < 7; i += 1) {
    const a = crackRng() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1160, 235);
    ctx.lineTo(1160 + Math.cos(a) * (18 + crackRng() * 34), 235 + Math.sin(a) * (14 + crackRng() * 26));
    ctx.stroke();
  }
  // dome door with brass bands
  ctx.fillStyle = '#2c1f1a';
  rrect(ctx, 1048, 308, 152, 232, 60);
  ctx.fill();
  ctx.fillStyle = state.flags.doorOpen ? '#0e1420' : '#4a3220';
  rrect(ctx, 1058, 318, 132, 222, 52);
  ctx.fill();
  if (state.flags.doorOpen) {
    glow(ctx, 1124, 430, 130, 'rgba(255,205,130,0.7)', 0.5);
    ctx.fillStyle = '#f7c877';
    rrect(ctx, 1078, 340, 92, 200, 40);
    ctx.fill();
    ctx.fillStyle = 'rgba(60,40,20,0.55)';
    ctx.fillRect(1118, 340, 8, 200);
  } else {
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 5;
    for (const yy of [360, 420, 480]) {
      ctx.beginPath();
      ctx.moveTo(1062, yy);
      ctx.lineTo(1186, yy);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(1124, 428, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // the winch wheel
  ctx.save();
  ctx.translate(982, 432);
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
  ctx.fillStyle = '#3d3348';
  ctx.fillRect(968, 470, 28, 72);
  // the barometer post: brass gauge, needle sinking toward storm
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(99, 404, 13, 108);
  ctx.fillStyle = '#5d4a3a';
  ctx.beginPath();
  ctx.moveTo(88, 404);
  ctx.lineTo(124, 404);
  ctx.lineTo(106, 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1f1a';
  ctx.beginPath();
  ctx.arc(106, 384, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.fillStyle = '#f2e3bb';
  ctx.beginPath();
  ctx.arc(106, 384, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(106 + Math.cos(a) * 15.5, 384 + Math.sin(a) * 15.5);
    ctx.lineTo(106 + Math.cos(a) * 19, 384 + Math.sin(a) * 19);
    ctx.stroke();
  }
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(106, 384);
  ctx.lineTo(106 + Math.cos(Math.PI * 0.82) * 16, 384 + Math.sin(Math.PI * 0.82) * 16);
  ctx.stroke();
  ctx.fillStyle = '#5d4420';
  ctx.beginPath();
  ctx.arc(106, 384, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(106, 384, 18, Math.PI * 1.15, Math.PI * 1.5);
  ctx.stroke();
  // the harbour bell on its gallows, rope swaying in the sea wind
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(886, 304, 11, 172);
  ctx.fillRect(924, 304, 11, 172);
  ctx.fillStyle = '#5d4a3a';
  ctx.fillRect(878, 294, 66, 12);
  ctx.save();
  ctx.translate(910, 306);
  ctx.rotate(Math.sin(t * 1.15) * 0.035);
  const bellG = ctx.createLinearGradient(-16, 0, 16, 0);
  bellG.addColorStop(0, '#8a6a2e');
  bellG.addColorStop(0.45, '#e8c877');
  bellG.addColorStop(1, '#7a5a26');
  ctx.fillStyle = bellG;
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.quadraticCurveTo(-15, 22, -17, 34);
  ctx.lineTo(17, 34);
  ctx.quadraticCurveTo(15, 22, 7, 4);
  ctx.quadraticCurveTo(0, -2, -7, 4);
  ctx.fill();
  ctx.fillStyle = '#5d4420';
  ctx.beginPath();
  ctx.arc(0, 38, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b59a6a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(3, 90, -2, 142);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.arc(-2, 144, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // the observatory sign, chained high on the dome drum
  ctx.fillStyle = '#33231a';
  rrect(ctx, 950, 298, 132, 30, 5);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  rrect(ctx, 950, 298, 132, 30, 5);
  ctx.stroke();
  ctx.strokeStyle = '#8a8a96';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(962, 298);
  ctx.lineTo(962, 288);
  ctx.moveTo(1070, 298);
  ctx.lineTo(1070, 288);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNKEN OBSERVATORY', 1016, 314);
  // a lantern hanging by the dome door, already lit against the dusk
  ctx.strokeStyle = '#2c1f1a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(1032, 372);
  ctx.lineTo(1032, 388);
  ctx.stroke();
  glow(ctx, 1032, 404, 52, 'rgba(255,205,120,0.7)', 0.5);
  ctx.fillStyle = '#2c1f1a';
  rrect(ctx, 1021, 388, 22, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  rrect(ctx, 1026, 394, 12, 19, 3);
  ctx.fill();
  // bench with chart tube and oil flask
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(405, 498, 250, 14);
  ctx.fillRect(420, 512, 14, 42);
  ctx.fillRect(622, 512, 14, 42);
  ctx.fillStyle = '#6d4423';
  ctx.fillRect(405, 492, 250, 8);
  if (!state.flags.gotChart) {
    ctx.save();
    ctx.translate(482, 468);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#8a5a2e';
    rrect(ctx, -46, -13, 92, 26, 12);
    ctx.fill();
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(-8, -13, 12, 26);
    ctx.fillStyle = '#e9dcc0';
    ctx.beginPath();
    ctx.ellipse(46, 0, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (!state.flags.gotOil) paintItemIcon(ctx, 'oil', 588, 472, 52);
  // bench dressing that stays: a lit lantern and a stack of tide tables
  glow(ctx, 636, 472, 56, 'rgba(255,205,120,0.75)', 0.55);
  ctx.fillStyle = '#2c1f1a';
  rrect(ctx, 624, 452, 24, 38, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  rrect(ctx, 629, 459, 14, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(636, 452, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7a3a4a';
  ctx.fillRect(412, 482, 44, 9);
  ctx.fillStyle = '#2e5a6e';
  ctx.fillRect(416, 473, 38, 9);
  // Nara's toolbox: shut until the crank is taken, then left open
  // with her spare washers showing — it stays on the terrace either way
  ctx.fillStyle = '#7a3a2c';
  rrect(ctx, 152, 478, 116, 62, 8);
  ctx.fill();
  ctx.strokeStyle = '#4a241c';
  ctx.lineWidth = 2.4;
  rrect(ctx, 152, 478, 116, 62, 8);
  ctx.stroke();
  if (state.flags.gotCrank) {
    ctx.fillStyle = '#93503c';
    ctx.save();
    ctx.translate(152, 478);
    ctx.rotate(-0.62);
    rrect(ctx, 0, -18, 116, 20, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3d1f18';
    rrect(ctx, 160, 484, 100, 14, 5);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2.6;
    for (const wx of [182, 208, 234]) {
      ctx.beginPath();
      ctx.arc(wx, 491, 5.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#93503c';
    rrect(ctx, 152, 478, 116, 20, 8);
    ctx.fill();
    ctx.strokeStyle = '#4a241c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(210, 478, 24, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(200, 492, 20, 16);
  }
  // a bundle of chart scrolls tied with twine, waiting on the bench
  ctx.save();
  ctx.translate(452, 486);
  ctx.rotate(-0.08);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i % 2 ? '#e9dcc0' : '#dcc9a3';
    rrect(ctx, -30, -6 + i * 7, 62, 6.4, 3.2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-4, 16);
  ctx.moveTo(12, -8);
  ctx.lineTo(12, 16);
  ctx.stroke();
  ctx.restore();
  // the warden gull on its post, with a fish bucket it pretends not to guard
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(327, 392, 15, 122);
  ctx.fillStyle = '#5d4a3a';
  ctx.fillRect(318, 386, 34, 8);
  paintWardenGull(ctx, 336, 388, t, 1.22, 1);
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(288, 500);
  ctx.lineTo(316, 500);
  ctx.lineTo(312, 526);
  ctx.lineTo(292, 526);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#bfeaf5';
  ctx.beginPath();
  ctx.ellipse(302, 500, 13, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8aa6';
  ctx.beginPath();
  ctx.moveTo(300, 498);
  ctx.lineTo(308, 490);
  ctx.lineTo(310, 499);
  ctx.closePath();
  ctx.fill();
  // Nara's vice bench by the bell gallows: the tide-wright's station,
  // oil can at the ready and a second lantern burning
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(792, 516, 58, 10);
  ctx.fillRect(798, 526, 10, 22);
  ctx.fillRect(834, 526, 10, 22);
  ctx.fillStyle = '#3d4652';
  rrect(ctx, 806, 500, 22, 17, 3);
  ctx.fill();
  ctx.fillStyle = '#5d6a76';
  ctx.fillRect(824, 504, 12, 5);
  ctx.strokeStyle = '#8d9aa8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(836, 499);
  ctx.lineTo(836, 512);
  ctx.stroke();
  if (state.flags.crankOiled && !state.flags.doorOpen) paintItemIcon(ctx, 'crankOiled', 817, 492, 30);
  ctx.fillStyle = '#b03a3a';
  rrect(ctx, 842, 502, 11, 15, 3);
  ctx.fill();
  ctx.fillStyle = '#7a2828';
  ctx.fillRect(845, 497, 4, 6);
  // Nara herself, standing with Mira in the dusk: talking her through
  // the storm, or braced on the bell rope while Mira works the winch
  const naraBracing = state.flags.crankOiled && !state.flags.doorOpen;
  paintNara(ctx, 860, 540, t, naraBracing ? 1 : -1, naraBracing ? 'rope' : 'talk');
  // a worked foreground, layered like a harbour edge: a plank dock
  // platform under the crates, a barrel by the gull post, a big
  // lantern burning on the crate stack, bucket and rope by the bench
  ctx.fillStyle = '#4a3626';
  ctx.beginPath();
  ctx.moveTo(18, 506);
  ctx.lineTo(316, 506);
  ctx.lineTo(330, 524);
  ctx.lineTo(32, 524);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d2c20';
  ctx.fillRect(32, 524, 298, 22);
  ctx.strokeStyle = 'rgba(16,10,6,0.6)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(48 + i * 42, 524);
    ctx.lineTo(48 + i * 42, 546);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(32, 535);
  ctx.lineTo(330, 535);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.18)';
  ctx.beginPath();
  ctx.moveTo(18, 506);
  ctx.lineTo(316, 506);
  ctx.stroke();
  ctx.fillStyle = '#5d4226';
  ctx.beginPath();
  ctx.moveTo(362, 492);
  ctx.lineTo(404, 492);
  ctx.lineTo(399, 532);
  ctx.lineTo(367, 532);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(364, 505);
  ctx.lineTo(402, 505);
  ctx.moveTo(366, 520);
  ctx.lineTo(400, 520);
  ctx.stroke();
  ctx.fillStyle = '#2e5a6e';
  ctx.fillRect(368, 481, 30, 11);
  glow(ctx, 76, 440, 58, 'rgba(255,205,120,0.7)', 0.55);
  ctx.fillStyle = '#241a12';
  rrect(ctx, 64, 422, 25, 38, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  rrect(ctx, 70, 429, 13, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(76, 422, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(656, 514);
  ctx.lineTo(686, 514);
  ctx.lineTo(682, 538);
  ctx.lineTo(660, 538);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#bfeaf5';
  ctx.beginPath();
  ctx.ellipse(671, 514, 14, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b59a6a';
  ctx.lineWidth = 4.2;
  for (const rr of [18, 12.4, 7]) {
    ctx.beginPath();
    ctx.ellipse(592, 534, rr, rr * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // foreground rocks
  ctx.fillStyle = '#1d1828';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 650);
  ctx.quadraticCurveTo(120, 610, 230, 660);
  ctx.quadraticCurveTo(300, 690, 340, H);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, H);
  ctx.lineTo(W, 640);
  ctx.quadraticCurveTo(1180, 600, 1090, 660);
  ctx.quadraticCurveTo(1030, 695, 1000, H);
  ctx.closePath();
  ctx.fill();
  finishPaint(ctx, seed);
}

// -------------------------------------------------------------- map room
function paintOrrery(ctx, cx, cy, scale, t, state, turning) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const spin = turning ? t * 0.5 : 0.7;
  // table
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(0, 78, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-16, 78, 32, 66);
  ctx.beginPath();
  ctx.ellipse(0, 146, 58, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // rings
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3.4;
  for (const [rx, ry, tilt] of [[128, 34, 0.16], [96, 26, -0.2], [62, 17, 0.3]]) {
    ctx.save();
    ctx.rotate(tilt + (turning ? Math.sin(t * 0.4) * 0.05 : 0));
    ctx.beginPath();
    ctx.ellipse(0, 8, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // central sun
  glow(ctx, 0, 0, 70, 'rgba(255,205,120,0.8)', 0.6);
  const sun = ctx.createRadialGradient(-4, -5, 2, 0, 0, 22);
  sun.addColorStop(0, '#fff3cf');
  sun.addColorStop(1, '#e8a33a');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  // planets on the arm
  const planets = [
    { r: 62, colour: '#e8a33a', size: 8, speed: 1.6 },
    { r: 96, colour: '#3fb8af', size: 11, speed: 1.0 },
    { r: 128, colour: '#9a7fd4', size: 13, speed: 0.62 },
  ];
  if (state.flags.armInstalled) {
    ctx.strokeStyle = '#e8c877';
    ctx.lineWidth = 4;
    for (const p of planets) {
      const a = spin * p.speed + p.r;
      const px = Math.cos(a) * p.r;
      const py = Math.sin(a) * p.r * 0.27 + 8;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(px, py);
      ctx.stroke();
      const pg = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, p.size);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.35, p.colour);
      pg.addColorStop(1, '#23203a');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
      if (turning) sparkle(ctx, px + p.size + 4, py - p.size - 2, t, p.r * 0.11);
    }
  } else {
    ctx.fillStyle = 'rgba(200,190,170,0.5)';
    ctx.beginPath();
    ctx.arc(0, 4, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // the crystal eye
  if (state.flags.lensInstalled) {
    glow(ctx, 0, -34, 46, 'rgba(150,230,255,0.85)', 0.7);
    paintItemIcon(ctx, 'lens', 0, -34, 34);
    ctx.strokeStyle = 'rgba(170,235,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(6, -150);
    ctx.stroke();
  }
  ctx.restore();
}

function paintMapRoom(ctx, state, t, seed) {
  const rng = seededRng(seed);
  ctx.fillStyle = vgrad(ctx, 0, 500, [[0, '#3a2a33'], [0.6, '#4c3527'], [1, '#5d4030']]);
  ctx.fillRect(0, 0, W, 505);
  // floorboards in perspective
  ctx.fillStyle = vgrad(ctx, 500, H, [[0, '#6d4a2e'], [1, '#3d2a1c']]);
  ctx.fillRect(0, 500, W, H - 500);
  ctx.strokeStyle = 'rgba(20,12,6,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + (i - 4) * 90, 500);
    ctx.lineTo(640 + (i - 4) * 230, H);
    ctx.stroke();
  }
  for (const yy of [540, 590, 650]) {
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
  ellipse(ctx, 640, 600, 300, 52, 'rgba(122,58,64,0.55)');
  ellipse(ctx, 640, 600, 262, 42, 'rgba(90,40,48,0.6)');
  // lamplight
  glow(ctx, 210, 150, 330, 'rgba(255,190,110,0.55)', 0.5);
  ctx.strokeStyle = '#2c1f1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(210, 0);
  ctx.lineTo(210, 92);
  ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.moveTo(178, 118);
  ctx.lineTo(242, 118);
  ctx.lineTo(228, 92);
  ctx.lineTo(192, 92);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 210, 124, 60, 'rgba(255,220,150,0.9)', 0.8);
  // circular window onto the dusk
  ctx.save();
  ctx.beginPath();
  ctx.arc(660, 185, 112, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, 70, 300, [[0, '#2c2a4a'], [0.55, '#7a4a63'], [0.8, '#e8906a'], [1, '#3d5a6e']]);
  ctx.fillRect(548, 70, 224, 230);
  ellipse(ctx, 700, 238, 17, 15, '#ffd9a0');
  for (let i = 0; i < 16; i += 1) {
    ctx.globalAlpha = 0.2 + rng() * 0.4;
    ctx.fillStyle = '#ffcf96';
    ctx.fillRect(640 + rng() * 110, 252 + rng() * 34, 6 + rng() * 18, 1.4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(660, 185, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(548, 185);
  ctx.lineTo(772, 185);
  ctx.moveTo(660, 73);
  ctx.lineTo(660, 297);
  ctx.stroke();
  // a pinned star map and a candle sconce on the right wall
  ctx.save();
  ctx.translate(884, 196);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#e9dcc0';
  rrect(ctx, -76, -58, 152, 116, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.2;
  rrect(ctx, -76, -58, 152, 116, 4);
  ctx.stroke();
  const posterPts = [[-52, 22], [-28, -6], [-2, 12], [24, -18], [48, 2], [58, -30]];
  ctx.strokeStyle = '#31456e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  posterPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  for (const [px, py] of posterPts) {
    ctx.fillStyle = '#31456e';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(49,69,110,0.45)';
  ctx.beginPath();
  ctx.arc(0, -4, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b03a3a';
  ctx.beginPath();
  ctx.arc(-70, -52, 3.6, 0, Math.PI * 2);
  ctx.arc(70, -52, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#2c1f1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1006, 268);
  ctx.quadraticCurveTo(992, 252, 994, 240);
  ctx.stroke();
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(990, 222, 8, 20);
  glow(ctx, 994, 216, 44, 'rgba(255,205,120,0.8)', 0.6);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.ellipse(994, 216, 3.4, 6.4 + Math.sin(t * 7) * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // shelves of books, left wall
  for (let s = 0; s < 2; s += 1) {
    const sy = 250 + s * 78;
    ctx.fillStyle = '#3d2a1c';
    ctx.fillRect(330, sy + 46, 180, 8);
    let bx = 338;
    while (bx < 492) {
      const bw = 12 + rng() * 14;
      const bh = 30 + rng() * 15;
      ctx.fillStyle = ['#7a3a4a', '#2e5a6e', '#8a6a2e', '#4a5a3a', '#5d3a6e'][Math.floor(rng() * 5)];
      ctx.fillRect(bx, sy + 46 - bh, bw, bh);
      bx += bw + 3;
    }
  }
  // chart table
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(96, 452);
  ctx.lineTo(316, 436);
  ctx.lineTo(330, 474);
  ctx.lineTo(110, 492);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(120, 488, 14, 52);
  ctx.fillRect(292, 478, 14, 56);
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath();
  ctx.moveTo(118, 452);
  ctx.lineTo(296, 440);
  ctx.lineTo(306, 464);
  ctx.lineTo(128, 478);
  ctx.closePath();
  ctx.fill();
  if (state.flags.chartPlaced) {
    const dots = [[150, 462], [185, 452], [222, 458], [258, 449], [282, 457]];
    const cols = ['#e8a33a', '#3fb8af', '#9a7fd4', '#e8a33a', '#3fb8af'];
    ctx.strokeStyle = '#31456e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    dots.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    dots.forEach(([px, py], i) => {
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.arc(px, py, 4.4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.strokeStyle = 'rgba(90,70,40,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 458);
    ctx.lineTo(280, 450);
    ctx.moveTo(145, 468);
    ctx.lineTo(260, 461);
    ctx.stroke();
  }
  // drawer cabinet
  ctx.fillStyle = '#5d3a1e';
  rrect(ctx, 352, 462, 116, 76, 6);
  ctx.fill();
  ctx.fillStyle = state.flags.gotArm ? '#4a2f18' : '#6d4423';
  rrect(ctx, 362, 474, 96, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(410, 489, 5, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.gotArm) glow(ctx, 410, 489, 26, 'rgba(255,220,150,0.6)', 0.4);
  // writing desk with the opener
  ctx.fillStyle = '#3d2a1c';
  ctx.fillRect(1014, 486, 176, 44);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1006, 470, 192, 16);
  ctx.fillRect(1020, 486, 14, 56);
  ctx.fillRect(1168, 486, 14, 56);
  ctx.fillStyle = '#e9dcc0';
  ctx.save();
  ctx.translate(1060, 462);
  ctx.rotate(-0.06);
  ctx.fillRect(-34, -8, 68, 14);
  ctx.restore();
  ctx.save();
  ctx.translate(1130, 464);
  ctx.rotate(0.1);
  ctx.fillRect(-26, -6, 52, 12);
  ctx.restore();
  if (!state.flags.gotOpener) paintItemIcon(ctx, 'opener', 1105, 452, 40);
  // the tall mirror
  ctx.fillStyle = '#2c1f1a';
  ctx.beginPath();
  ctx.ellipse(1185, 330, 52, 116, 0, 0, Math.PI * 2);
  ctx.fill();
  const mg = ctx.createLinearGradient(1140, 220, 1230, 440);
  mg.addColorStop(0, '#cfe0ee');
  mg.addColorStop(0.5, '#7d94b0');
  mg.addColorStop(1, '#42506a');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.ellipse(1185, 330, 43, 106, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.15 + 0.05 * Math.sin(t * 1.4);
  ellipse(ctx, 1185, 310, 17, 24, '#eef6ff');
  ctx.globalAlpha = 0.1;
  ellipse(ctx, 1185, 362, 24, 34, '#dfeaf6');
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1162, 250);
  ctx.lineTo(1196, 410);
  ctx.stroke();
  // the Keeper's Echo herself, stepped half out of the glass to stand
  // in the room and be spoken with
  paintEchoFigure(ctx, 1100, 548, t);
  // Nara, followed Mira in: she stands by the dial console pointing
  // out the dawn order, oil can set down at her feet — three people
  // in the room, each with a job
  paintNara(ctx, 442, 548, t, 1, state.flags.chartPlaced && !state.flags.dialsSolved ? 'point' : 'talk');
  ctx.fillStyle = '#b03a3a';
  rrect(ctx, 478, 530, 11, 15, 3);
  ctx.fill();
  ctx.fillStyle = '#7a2828';
  ctx.fillRect(481, 525, 4, 6);
  glow(ctx, 404, 520, 40, 'rgba(255,205,120,0.45)', 0.4);
  // terrace door, far left
  ctx.fillStyle = '#33231a';
  rrect(ctx, 34, 306, 84, 214, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  rrect(ctx, 34, 306, 84, 214, 10);
  ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(102, 418, 5, 0, Math.PI * 2);
  ctx.fill();
  // the star globe on its stand, tilted to the southern sky
  ctx.save();
  ctx.translate(845, 452);
  ctx.strokeStyle = '#5d3a1e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(-26, 52);
  ctx.moveTo(0, 18);
  ctx.lineTo(26, 52);
  ctx.moveTo(0, 18);
  ctx.lineTo(0, 54);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(0, 54, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.rotate(-0.42);
  const globeG = ctx.createRadialGradient(-10, -12, 4, 0, -16, 40);
  globeG.addColorStop(0, '#7fd4c8');
  globeG.addColorStop(0.6, '#2e7f86');
  globeG.addColorStop(1, '#1c4a5e');
  ctx.fillStyle = globeG;
  ctx.beginPath();
  ctx.arc(0, -16, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(233,220,192,0.85)';
  const landRng = seededRng(seed + 97);
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(-24 + landRng() * 48, -38 + landRng() * 44, 5 + landRng() * 9, 3.4 + landRng() * 5, landRng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,243,207,0.9)';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.arc(-26 + landRng() * 52, -42 + landRng() * 52, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, -16, 40, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  // the orrery, heart of the room
  paintOrrery(ctx, 660, 352, 1.12, t, state, state.flags.dialsSolved);
  // three dawn dials
  const dials = [
    { x: 588, colour: '#e8a33a', name: 'amber' },
    { x: 668, colour: '#3fb8af', name: 'teal' },
    { x: 748, colour: '#9a7fd4', name: 'violet' },
  ];
  // a brass console rail carries the dials, clear of the dialogue panel
  ctx.fillStyle = '#33231a';
  rrect(ctx, 548, 486, 240, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  rrect(ctx, 548, 486, 240, 52, 10);
  ctx.stroke();
  for (const d of dials) {
    const lit = state.flags.dialsSolved || state.dialProgress.includes(d.name);
    if (lit) glow(ctx, d.x, 512, 42, 'rgba(255,220,150,0.7)', 0.55);
    ctx.fillStyle = '#2c1f1a';
    ctx.beginPath();
    ctx.arc(d.x, 512, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = d.colour;
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(d.x + Math.cos(a) * 13, 512 + Math.sin(a) * 13);
      ctx.lineTo(d.x + Math.cos(a) * 19, 512 + Math.sin(a) * 19);
      ctx.stroke();
    }
    ctx.fillStyle = d.colour;
    ctx.beginPath();
    ctx.arc(d.x, 512, lit ? 8.5 : 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // fallen chart pages and an hourglass: work in progress, everywhere
  ctx.save();
  ctx.translate(968, 534);
  ctx.rotate(0.16);
  ctx.fillStyle = 'rgba(233,220,192,0.85)';
  ctx.fillRect(-30, -6, 60, 12);
  ctx.restore();
  ctx.save();
  ctx.translate(1036, 540);
  ctx.rotate(-0.1);
  ctx.fillStyle = 'rgba(233,220,192,0.7)';
  ctx.fillRect(-24, -5, 48, 10);
  ctx.restore();
  ctx.save();
  ctx.translate(496, 262);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(-9, -16, 18, 3.4);
  ctx.fillRect(-9, 12.6, 18, 3.4);
  ctx.fillStyle = 'rgba(190,225,235,0.5)';
  ctx.beginPath();
  ctx.moveTo(-7, -12.6);
  ctx.lineTo(7, -12.6);
  ctx.lineTo(1.6, 0);
  ctx.lineTo(7, 12.6);
  ctx.lineTo(-7, 12.6);
  ctx.lineTo(-1.6, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  ctx.moveTo(-5, 12.6);
  ctx.lineTo(5, 12.6);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // glass hatch in the floor
  ctx.save();
  ctx.translate(945, 526);
  ctx.fillStyle = state.flags.dialsSolved ? '#9fd8e8' : '#3d5a66';
  rrect(ctx, -62, -16, 124, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  rrect(ctx, -62, -16, 124, 34, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-62, 1);
  ctx.lineTo(62, 1);
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 18);
  ctx.stroke();
  if (state.flags.dialsSolved) glow(ctx, 0, 0, 90, 'rgba(140,220,240,0.7)', 0.5);
  ctx.restore();
  finishPaint(ctx, seed);
}

// -------------------------------------------------------------- corridor
function fishPath(ctx, x, y, s, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-4, -7, 8, -4);
  ctx.quadraticCurveTo(16, 0, 8, 4);
  ctx.quadraticCurveTo(-4, 7, -16, 0);
  ctx.moveTo(-16, 0);
  ctx.lineTo(-24, -6);
  ctx.lineTo(-24, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintCorridor(ctx, state, t, seed) {
  const rng = seededRng(seed);
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#0d2f42'], [0.45, '#14506b'], [0.75, '#0e3d55'], [1, '#082636']]);
  ctx.fillRect(0, 0, W, H);
  // god-rays slanting through the water
  for (let i = 0; i < 6; i += 1) {
    const x = 120 + i * 200 + Math.sin(t * 0.3 + i * 2) * 14;
    ctx.globalAlpha = 0.05 + 0.03 * Math.sin(t * 0.7 + i);
    ctx.fillStyle = '#bfeaf5';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 70, 0);
    ctx.lineTo(x + 190, H);
    ctx.lineTo(x + 60, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // fish beyond the glass
  ctx.fillStyle = 'rgba(10,30,48,0.75)';
  for (let i = 0; i < 9; i += 1) {
    const speed = 9 + (i % 4) * 5;
    const dir = i % 2 ? 1 : -1;
    const span = W + 160;
    let fx = (i * 173 + t * speed * dir) % span;
    if (fx < 0) fx += span;
    fx -= 80;
    const fy = 90 + (i % 5) * 62 + Math.sin(t * 0.9 + i * 2.1) * 9;
    fishPath(ctx, fx, fy, 1 + (i % 3) * 0.5, dir);
  }
  // outside kelp silhouettes
  ctx.strokeStyle = 'rgba(8,36,34,0.8)';
  ctx.lineWidth = 9;
  for (let i = 0; i < 8; i += 1) {
    const kx = 60 + i * 165 + rng() * 40;
    ctx.beginPath();
    ctx.moveTo(kx, H);
    ctx.quadraticCurveTo(kx + Math.sin(t * 0.6 + i) * 22, 430, kx + Math.sin(t * 0.5 + i * 2) * 30, 250 + rng() * 90);
    ctx.stroke();
  }
  // glass ribs of the corridor
  for (let i = 0; i <= 6; i += 1) {
    const x = 40 + i * 200;
    ctx.strokeStyle = 'rgba(170,220,235,0.4)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + 26, 300, x + 60, 40);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201,164,92,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 6, H);
    ctx.quadraticCurveTo(x + 20, 300, x + 54, 40);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(170,220,235,0.3)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(640, 96, W, 150);
  ctx.stroke();
  // glass floor with caustic light
  ctx.fillStyle = vgrad(ctx, 520, H, [[0, '#1a5a74'], [1, '#0a2e42']]);
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(170,220,235,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 200, 520);
    ctx.lineTo(i * 200 - 60, H);
    ctx.stroke();
  }
  const caustic = seededRng(seed + 7);
  for (let i = 0; i < 42; i += 1) {
    const cx = caustic() * W;
    const cy = 535 + caustic() * 150;
    const r = 12 + caustic() * 30;
    ctx.globalAlpha = 0.1 + 0.12 * Math.abs(Math.sin(t * 1.3 + i * 1.7));
    ctx.strokeStyle = '#c8f2ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // bubbles
  ctx.strokeStyle = 'rgba(210,245,255,0.6)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i += 1) {
    const bx = 80 + ((i * 149) % 1120);
    const by = H - ((t * (14 + (i % 5) * 6) + i * 97) % 560);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, 2.4 + (i % 4), 0, Math.PI * 2);
    ctx.stroke();
  }
  // stairs up, lit from above
  ctx.fillStyle = '#123c50';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(24 + i * 4, 520 - i * 42, 108 - i * 8, 14);
  }
  glow(ctx, 80, 300, 110, 'rgba(255,220,160,0.5)', 0.45);
  ctx.fillStyle = '#241a12';
  rrect(ctx, 36, 318, 92, 104, 8);
  ctx.fill();
  const doorLight = ctx.createLinearGradient(44, 326, 120, 414);
  doorLight.addColorStop(0, '#f7c877');
  doorLight.addColorStop(1, '#c9842e');
  ctx.fillStyle = doorLight;
  rrect(ctx, 44, 326, 76, 88, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(60,40,20,0.65)';
  ctx.fillRect(78, 326, 5, 88);
  ctx.beginPath();
  ctx.moveTo(44, 414);
  ctx.lineTo(120, 414);
  ctx.lineTo(120, 392);
  ctx.lineTo(96, 392);
  ctx.lineTo(96, 374);
  ctx.lineTo(72, 374);
  ctx.lineTo(72, 356);
  ctx.lineTo(44, 356);
  ctx.closePath();
  ctx.fill();
  // kelp curtain (a strand taken still leaves the curtain hanging)
  if (true) {
    for (let i = 0; i < 7; i += 1) {
      const kx = 168 + i * 17;
      ctx.strokeStyle = i % 2 ? '#2e8a5e' : '#3fae74';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(kx, 296);
      ctx.quadraticCurveTo(kx + Math.sin(t * 0.8 + i) * 10, 410, kx + Math.sin(t * 0.6 + i * 2) * 14, 522);
      ctx.stroke();
    }
    glow(ctx, 215, 420, 80, 'rgba(120,255,180,0.5)', 0.35);
  }
  // a glowing anemone cluster and a baby clam at the kelp's feet
  for (let i = 0; i < 6; i += 1) {
    const ax = 258 + i * 9;
    ctx.strokeStyle = i % 2 ? '#e88ab0' : '#c86ab0';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ax, 528);
    ctx.quadraticCurveTo(ax + Math.sin(t * 1.4 + i) * 5, 508, ax + Math.sin(t * 1.1 + i * 2) * 8, 494 - (i % 3) * 4);
    ctx.stroke();
  }
  glow(ctx, 280, 508, 40, 'rgba(240,150,200,0.45)', 0.35);
  ctx.save();
  ctx.translate(336, 532);
  ctx.fillStyle = '#8a6a9e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#a87fa8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 14, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  // a starfish pressed to the glass floor, watching the corridor go by
  ctx.save();
  ctx.translate(452, 534);
  ctx.fillStyle = 'rgba(217,127,92,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 5, 8.4, 3.6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // the great clam
  ctx.save();
  ctx.translate(610, 502);
  const open = state.flags.gotLens ? 0.5 : 0.1 + 0.02 * Math.sin(t * 1.1);
  ctx.fillStyle = '#7a5a7e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 96, 40, 0, 0, Math.PI);
  ctx.fill();
  ctx.save();
  ctx.rotate(-open);
  const shell = ctx.createLinearGradient(0, -70, 0, 0);
  shell.addColorStop(0, '#a87fa8');
  shell.addColorStop(1, '#6e4a72');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 96, 62, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,48,0.55)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(i * 22, -38, i * 27, -56 + Math.abs(i) * 5);
    ctx.stroke();
  }
  ctx.restore();
  if (!state.flags.gotLens) {
    glow(ctx, 0, -8, 60, 'rgba(160,235,255,0.8)', 0.65);
    paintItemIcon(ctx, 'lens', 0, -6, 30);
  }
  ctx.restore();
  // the brass valve on its pipe, bubbles rising when it stands open
  ctx.fillStyle = '#6e5a26';
  ctx.fillRect(752, 300, 13, 224);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(752, 300, 5, 224);
  ctx.fillStyle = '#5d4420';
  ctx.fillRect(746, 336, 25, 10);
  ctx.fillRect(746, 452, 25, 10);
  ctx.save();
  ctx.translate(758, 392);
  ctx.rotate(state.flags.valveTurned ? 0.7 : 0.15);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4.4;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 27, Math.sin(a) * 27);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.flags.valveTurned) {
    ctx.strokeStyle = 'rgba(210,245,255,0.75)';
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 10; i += 1) {
      const bx = 758 + Math.sin(i * 2.7) * 16;
      const by = 380 - ((t * 34 + i * 53) % 190);
      ctx.beginPath();
      ctx.arc(bx + Math.sin(t * 2.4 + i) * 3, by, 2 + (i % 4) * 0.9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // the sunken chest, lid swollen loose, a brave crab in residence
  ctx.save();
  ctx.translate(1005, 506);
  ctx.fillStyle = 'rgba(20,40,50,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 66, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d4a3a';
  ctx.fillRect(-54, -6, 108, 32);
  ctx.strokeStyle = '#22301f';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-54, -6, 108, 32);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-54, 6, 108, 5);
  ctx.fillRect(-8, -6, 16, 32);
  if (state.flags.gotCompass) {
    ctx.save();
    ctx.translate(-54, -6);
    ctx.rotate(-0.85);
    ctx.fillStyle = '#46543f';
    ctx.beginPath();
    ctx.ellipse(54, 0, 54, 16, 0, Math.PI, 0);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#141f2a';
    ctx.fillRect(-48, -8, 96, 6);
  } else {
    ctx.fillStyle = '#46543f';
    ctx.beginPath();
    ctx.ellipse(0, -6, 54, 17, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(-8, -22, 16, 16);
    glow(ctx, 0, -14, 34, 'rgba(255,220,150,0.55)', 0.4);
  }
  ctx.fillStyle = '#e8c877';
  ctx.beginPath();
  ctx.arc(0, 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(930, 524);
  ctx.fillStyle = '#c86a4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-13, -5, 4.6, 0, Math.PI * 2);
  ctx.arc(13, -5, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a34d3a';
  ctx.lineWidth = 1.8;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 7 - 4, 4);
    ctx.lineTo(i * 7 - 9, 9);
    ctx.moveTo(i * 7 + 4, 4);
    ctx.lineTo(i * 7 + 9, 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#23203a';
  ctx.beginPath();
  ctx.arc(-3.4, -3.4, 1.3, 0, Math.PI * 2);
  ctx.arc(3.4, -3.4, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // brass plaque
  ctx.fillStyle = '#8a6a2e';
  rrect(ctx, 832, 332, 116, 76, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  rrect(ctx, 838, 338, 104, 64, 6);
  ctx.fill();
  ctx.strokeStyle = '#5d4420';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(850, 352 + i * 13);
    ctx.lineTo(930 - (i % 2) * 22, 352 + i * 13);
    ctx.stroke();
  }
  // porthole
  ctx.save();
  ctx.beginPath();
  ctx.arc(1110, 340, 78, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#0a2e42';
  ctx.fillRect(1032, 262, 156, 156);
  ctx.fillStyle = 'rgba(160,220,240,0.5)';
  fishPath(ctx, 1090 + Math.sin(t * 0.7) * 16, 330, 1.3, 1);
  fishPath(ctx, 1130 + Math.sin(t * 0.5 + 2) * 12, 368, 0.9, -1);
  ctx.restore();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(1110, 340, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2e';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(1110 + Math.cos(a) * 78, 340 + Math.sin(a) * 78, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  finishPaint(ctx, seed);
}

// --------------------------------------------------------------- ending
function paintEnding(ctx, state, t, seed) {
  const rng = seededRng(seed);
  ctx.fillStyle = vgrad(ctx, 0, 460, [[0, '#070b22'], [0.55, '#141b3d'], [0.85, '#2c2a4a'], [1, '#3d3358']]);
  ctx.fillRect(0, 0, W, 465);
  // milky way band
  ctx.save();
  ctx.translate(640, 180);
  ctx.rotate(-0.42);
  for (let i = 0; i < 44; i += 1) {
    const x = (rng() - 0.5) * 1100;
    const y = (rng() - 0.5) * 70;
    ctx.globalAlpha = 0.014 + rng() * 0.028;
    ellipse(ctx, x, y, 34 + rng() * 70, 7 + rng() * 10, '#dfe8ff');
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  // stars, some twinkling
  for (let i = 0; i < 320; i += 1) {
    const x = rng() * W;
    const y = rng() * 430;
    const tw = 0.55 + 0.45 * Math.sin(t * (1 + (i % 5) * 0.4) + i * 1.7);
    ctx.globalAlpha = (0.35 + rng() * 0.65) * tw;
    ctx.fillStyle = i % 9 === 0 ? '#ffe9a8' : '#eef2ff';
    const r = i % 23 === 0 ? 2.3 : 1.1 + rng() * 0.9;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // thin night clouds drifting under the stars
  for (let i = 0; i < 7; i += 1) {
    const cx = rng() * W + Math.sin(t * 0.06 + i * 2) * 16;
    const cy = 60 + rng() * 300;
    ctx.globalAlpha = 0.05 + rng() * 0.05;
    ellipse(ctx, cx, cy, 130 + rng() * 170, 8 + rng() * 9, '#aebfe0');
    ellipse(ctx, cx + 44, cy + 8, 80 + rng() * 110, 5 + rng() * 6, '#8fa5cc');
  }
  ctx.globalAlpha = 1;
  // night birds crossing the moonlight, wings slow and sure
  ctx.strokeStyle = 'rgba(10,14,34,0.9)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i += 1) {
    const bx = 860 + i * 86 + Math.sin(t * 0.3 + i * 2.4) * 9;
    const by = 96 + i * 34 + Math.cos(t * 0.4 + i) * 5;
    const flap = Math.sin(t * 2.6 + i * 1.9) * 4.4;
    ctx.beginPath();
    ctx.moveTo(bx - 15, by + flap);
    ctx.quadraticCurveTo(bx - 6, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 5, bx + 15, by + flap);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx, by + 1, 4.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10,14,34,0.9)';
    ctx.fill();
  }
  // one shooting star, on its long slow circuit
  const shootPhase = (t * 0.055 + 0.55) % 1;
  if (shootPhase < 0.3) {
    const sx = 240 + shootPhase * 2100;
    const sy = 52 + shootPhase * 330;
    const tail = ctx.createLinearGradient(sx, sy, sx - 90, sy - 34);
    tail.addColorStop(0, 'rgba(255,248,225,0.95)');
    tail.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.globalAlpha = Math.min(1, (0.3 - shootPhase) * 5);
    ctx.strokeStyle = tail;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 90, sy - 34);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // a second, fainter constellation keeping the first one company
  const cons2 = [[1010, 84], [1064, 118], [1122, 92], [1172, 128]];
  ctx.strokeStyle = 'rgba(220,232,255,0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  cons2.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  for (const [px, py] of cons2) {
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath();
    ctx.arc(px, py, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // a named constellation, joined the way Mira draws it
  const cons = [[300, 110], [370, 150], [430, 118], [500, 168], [560, 140]];
  ctx.strokeStyle = 'rgba(255,233,168,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  cons.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  for (const [px, py] of cons) {
    glow(ctx, px, py, 16, 'rgba(255,233,168,0.8)', 0.6);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(px, py, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // crescent moon
  glow(ctx, 150, 100, 90, 'rgba(220,230,255,0.5)', 0.4);
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.arc(150, 100, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0f28';
  ctx.beginPath();
  ctx.arc(164, 92, 26, 0, Math.PI * 2);
  ctx.fill();
  // night sea with star reflections
  ctx.fillStyle = vgrad(ctx, 455, 545, [[0, '#1c2447'], [1, '#101830']]);
  ctx.fillRect(0, 455, W, 90);
  for (let i = 0; i < 60; i += 1) {
    ctx.globalAlpha = 0.1 + rng() * 0.35;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(rng() * W, 462 + rng() * 72, 4 + rng() * 14, 1.3);
  }
  ctx.globalAlpha = 1;
  // terrace at night
  ctx.fillStyle = vgrad(ctx, 540, H, [[0, '#2c2438'], [1, '#171222']]);
  ctx.fillRect(0, 540, W, H - 540);
  // the dome, opened to the sky
  ctx.fillStyle = '#241d33';
  ctx.fillRect(1000, 430, 280, 130);
  ctx.strokeStyle = 'rgba(190,225,235,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1080, 432, 105, Math.PI * 1.02, Math.PI * 1.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1210, 432, 105, Math.PI * 1.38, Math.PI * 1.98);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI * (1.08 + i * 0.16);
    ctx.beginPath();
    ctx.moveTo(1080 + Math.cos(a) * 20, 432 + Math.sin(a) * 20);
    ctx.lineTo(1080 + Math.cos(a) * 105, 432 + Math.sin(a) * 105);
    ctx.stroke();
  }
  // the star bell, rung only for finished charts
  ctx.fillStyle = '#241d33';
  ctx.fillRect(131, 404, 13, 122);
  ctx.fillStyle = '#332a47';
  ctx.fillRect(106, 396, 64, 10);
  ctx.save();
  ctx.translate(138, 406);
  ctx.rotate(Math.sin(t * 0.9) * 0.025);
  const starBellG = ctx.createLinearGradient(-15, 0, 15, 0);
  starBellG.addColorStop(0, '#8a6a2e');
  starBellG.addColorStop(0.45, '#f2d488');
  starBellG.addColorStop(1, '#7a5a26');
  ctx.fillStyle = starBellG;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-14, 20, -16, 31);
  ctx.lineTo(16, 31);
  ctx.quadraticCurveTo(14, 20, 6, 4);
  ctx.quadraticCurveTo(0, -1, -6, 4);
  ctx.fill();
  ctx.fillStyle = '#5d4420';
  ctx.beginPath();
  ctx.arc(0, 35, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9a8256';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 37);
  ctx.quadraticCurveTo(2, 66, -1, 96);
  ctx.stroke();
  ctx.restore();
  glow(ctx, 138, 428, 40, 'rgba(255,220,150,0.4)', 0.3);
  // stone slabs and a rope coil, silhouettes in the starlight
  ctx.fillStyle = '#241d33';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(70 + i * 74, 540 + (i % 2) * 5, 32, 7.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3d3358';
  ctx.lineWidth = 3.4;
  for (const rr of [14, 9.4, 5]) {
    ctx.beginPath();
    ctx.ellipse(356, 538, rr, rr * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // telescope
  ctx.save();
  ctx.translate(250, 470);
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-34, 74);
  ctx.moveTo(0, 0);
  ctx.lineTo(30, 74);
  ctx.moveTo(0, 0);
  ctx.lineTo(2, 78);
  ctx.stroke();
  ctx.save();
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -12, 0, 12);
  tube.addColorStop(0, '#e8c877');
  tube.addColorStop(1, '#8a6a2e');
  ctx.fillStyle = tube;
  rrect(ctx, -16, -13, 118, 26, 10);
  ctx.fill();
  ctx.fillStyle = '#bfeaf5';
  ctx.beginPath();
  ctx.ellipse(102, 0, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // a lantern set down by the drawing board, still burning
  glow(ctx, 472, 518, 54, 'rgba(255,205,120,0.65)', 0.5);
  ctx.fillStyle = '#1c1626';
  rrect(ctx, 461, 500, 22, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  rrect(ctx, 466, 506, 12, 19, 3);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(472, 500, 7, Math.PI, 0);
  ctx.stroke();
  // drawing board with the finished chart
  ctx.save();
  ctx.translate(580, 478);
  ctx.strokeStyle = '#5d3a1e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-56, 62);
  ctx.lineTo(0, -58);
  ctx.lineTo(56, 62);
  ctx.moveTo(-40, 22);
  ctx.lineTo(40, 22);
  ctx.stroke();
  ctx.fillStyle = '#e9dcc0';
  rrect(ctx, -64, -52, 128, 86, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.4;
  rrect(ctx, -64, -52, 128, 86, 4);
  ctx.stroke();
  const pts = [[-40, 8], [-16, -14], [8, -2], [30, -22], [46, -8]];
  ctx.strokeStyle = '#31456e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  for (const [px, py] of pts) {
    ctx.fillStyle = '#31456e';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(49,69,110,0.5)';
  ctx.beginPath();
  ctx.arc(0, -6, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // the warden gull, flown up to inspect the finished work
  ctx.fillStyle = '#241d33';
  ctx.fillRect(1143, 392, 14, 64);
  ctx.fillStyle = '#332a47';
  ctx.fillRect(1134, 386, 32, 8);
  paintWardenGull(ctx, 1150, 388, t, 1.08, -1);
  // Nara beside the orrery, chart scroll waved at the sky: the
  // celebration is three friends together, not one figure alone
  paintNara(ctx, 810, 540, t, -1, state.finished ? 'celebrate' : 'talk');
  if (state.finished) {
    for (let i = 0; i < 14; i += 1) {
      const sx = 560 + ((i * 67) % 340);
      const sy = 250 + ((i * 41) % 130) + Math.sin(t * 1.6 + i * 1.9) * 5;
      sparkle(ctx, sx, sy, t, i * 1.31);
    }
  }
  // the orrery, turning under the real sky
  glow(ctx, 960, 420, 190, 'rgba(255,205,120,0.55)', 0.5);
  paintOrrery(ctx, 960, 428, 1.05, t, state, true);
  ctx.strokeStyle = 'rgba(170,235,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(960, 392);
  ctx.lineTo(560, 150);
  ctx.stroke();
  finishPaint(ctx, seed);
}

export function paintScene(ctx, state, t, seed) {
  if (state.scene === 'terrace') paintTerrace(ctx, state, t, seed);
  else if (state.scene === 'map') paintMapRoom(ctx, state, t, seed);
  else if (state.scene === 'corridor') paintCorridor(ctx, state, t, seed);
  else paintEnding(ctx, state, t, seed);
}

export const SCENE_FLOOR = { terrace: 540, map: 548, corridor: 548, ending: 540 };
export { rrect };
