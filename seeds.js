// Whirlybird (maple samara) seeds in a 3D scene: they spiral out from one point like a slow
// tornado, spread far and wide, and some drift right past the camera, large and out of focus.
(function () {
  var canvas = document.getElementById('seeds');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One samara, nut at the origin, wing along +x (about 60 units long).
  var wing = new Path2D('M3,-4 C18,-11 42,-17 58,-13 C67,-10 67,1 59,5 C44,9 20,7 3,4 Z');
  var veins = new Path2D('M6,-1 L56,-11 M6,0 L59,-5 M6,1 L58,1');
  var BG = [236, 231, 220];        // page background, used for distance haze
  var OFF = 20000;                 // offset used to draw blurred seeds as shadow only

  var W, H, dpr, f, seeds = [], flyers = [];
  var FOCUS = 1300;                // distance that is in sharp focus
  var NEAR = 70;                   // closer than this is behind the lens

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    f = Math.max(520, Math.min(W, H * 1.2) * 0.85);   // focal length in px
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  // Seeds in the spiral.
  function makeSeed() {
    return {
      kind: 'spiral',
      age: 0,
      life: rand(16, 28),
      theta: rand(0, Math.PI * 2),
      orbit: rand(0.18, 0.38) * (Math.random() < 0.8 ? 1 : -1),
      reach: rand(700, 2200),
      wind: rand(-900, -200),
      fall: rand(900, 1500),
      spin: rand(6, 11),
      phase: rand(0, Math.PI * 2),
      size: rand(0.7, 1.15),
      tone: Math.random()
    };
  }

  // Big seeds that float slowly past, close to the camera.
  function makeFlyer() {
    var fromLeft = Math.random() < 0.4;
    return {
      kind: 'flyer',
      age: 0,
      life: rand(14, 22),
      z0: rand(150, 320),
      x0: fromLeft ? rand(-0.9, -0.6) : rand(0.6, 0.9),
      dir: fromLeft ? 1 : -1,
      y0: rand(-0.55, -0.15),
      sway: rand(0.04, 0.1),
      spin: rand(3, 5),
      phase: rand(0, Math.PI * 2),
      size: rand(0.9, 1.3),
      tone: Math.random()
    };
  }

  function init() {
    seeds = [];
    var count = W < 640 ? 22 : 34;
    for (var i = 0; i < count; i++) {
      var s = makeSeed();
      s.age = Math.random() * s.life;
      seeds.push(s);
    }
    flyers = [];
    var fc = W < 640 ? 1 : 2;
    for (var j = 0; j < fc; j++) {
      var fl = makeFlyer();
      fl.age = (j / fc) * fl.life + rand(0, 3);
      flyers.push(fl);
    }
  }

  // World position of a seed at its current age.
  function place(s) {
    var t = s.age / s.life;
    if (s.kind === 'flyer') {
      // Screen-relative path converted into world units at its depth.
      var z = s.z0 - 60 * t;
      var k = z / f;
      var x = (s.x0 + s.dir * 1.6 * t) * (W / 2) * k;
      var y = (s.y0 + 0.75 * t + Math.sin(s.age * 0.9) * s.sway) * (H / 2) * k;
      return { x: x, y: y, z: z, t: t };
    }
    var ease = 1 - Math.pow(1 - t, 1.7);
    var r = 30 + s.reach * ease;                 // the spiral widens as it falls
    var a = s.theta + s.age * s.orbit;
    return {
      x: 520 + Math.cos(a) * r + s.wind * ease,  // released up and to the right
      y: -620 + s.fall * t,
      z: 1700 + Math.sin(a) * r - 500 * ease,    // and the whole swirl drifts toward us
      t: t
    };
  }

  function draw(s, p) {
    var scale = f / p.z;
    var sx = W / 2 + p.x * scale;
    var sy = H / 2 + p.y * scale;
    var px = s.size * scale;                     // final drawing scale of the 60-unit seed
    if (px * 70 < 2) return;
    if (sx < -px * 80 || sx > W + px * 80 || sy < -px * 80 || sy > H + px * 80) return;

    // Fade in on release, out on landing, and out as it nears the lens.
    var fade = Math.min(1, p.t * 6) * Math.min(1, (1 - p.t) * 5) * Math.min(1, (p.z - NEAR) / 60);
    if (fade <= 0) return;

    // Distance haze: far seeds sink into the background colour.
    var haze = Math.min(0.75, Math.max(0, (p.z - 900) / 2600));
    // Depth of field, in screen px.
    var blur = Math.min(40, Math.abs(scale - f / FOCUS) * 6);

    var light = 46 + s.tone * 14;
    var wingC = mix(hsl(30, 38, light + 18), haze);
    var edgeC = mix(hsl(28, 35, light - 6), haze);
    var nutC = mix(hsl(26, 40, light - 14), haze);

    var spinAngle = s.phase + s.age * s.spin;
    var tilt = 0.4 + 0.6 * Math.abs(Math.cos(s.phase + s.age * 1.3));

    ctx.save();
    ctx.globalAlpha = fade * (s.kind === 'flyer' ? 0.85 : 0.95);
    if (blur > 1.2) {
      // Draw off-canvas and let the shadow land in place: a blur that works in every browser.
      ctx.setTransform(dpr, 0, 0, dpr, (sx - OFF) * dpr, sy * dpr);
      ctx.shadowOffsetX = OFF * dpr;
      ctx.shadowOffsetY = 0;
      ctx.shadowBlur = blur * dpr;
      ctx.rotate(spinAngle);
      ctx.scale(px, px * tilt);
      ctx.shadowColor = wingC;
      ctx.fillStyle = '#000';
      ctx.fill(wing);
      ctx.shadowColor = nutC;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
      ctx.rotate(spinAngle);
      ctx.scale(px, px * tilt);
      ctx.fillStyle = wingC;
      ctx.fill(wing);
      ctx.strokeStyle = edgeC;
      ctx.lineWidth = 0.8 / px;
      ctx.stroke(wing);
      ctx.globalAlpha *= 0.6;
      ctx.stroke(veins);
      ctx.globalAlpha /= 0.6;
      ctx.fillStyle = nutC;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function hsl(h, s, l) {
    // HSL to RGB array.
    s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var c = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return [c(0) * 255, c(8) * 255, c(4) * 255];
  }
  function mix(rgb, amt) {
    var r = Math.round(rgb[0] + (BG[0] - rgb[0]) * amt);
    var g = Math.round(rgb[1] + (BG[1] - rgb[1]) * amt);
    var b = Math.round(rgb[2] + (BG[2] - rgb[2]) * amt);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  var last = 0;
  function frame(now) {
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var list = [], i, s;
    for (i = 0; i < seeds.length; i++) {
      s = seeds[i];
      s.age += dt;
      if (s.age >= s.life) { seeds[i] = s = makeSeed(); }
      list.push([s, place(s)]);
    }
    for (i = 0; i < flyers.length; i++) {
      s = flyers[i];
      s.age += dt;
      if (s.age >= s.life) { flyers[i] = s = makeFlyer(); }
      list.push([s, place(s)]);
    }
    // Far to near, so close seeds pass in front.
    list.sort(function (a, b) { return b[1].z - a[1].z; });
    for (i = 0; i < list.length; i++) {
      if (list[i][1].z > NEAR) draw(list[i][0], list[i][1]);
    }
    if (!still) requestAnimationFrame(frame);
  }

  resize();
  init();
  window.addEventListener('resize', function () {
    resize();
    if (still) { last = 0; frame(0); }
  });
  requestAnimationFrame(frame);
})();
