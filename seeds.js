// Whirlybird (maple samara) seeds spiralling out from one point and drifting far and wide.
(function () {
  var canvas = document.getElementById('seeds');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One samara, drawn with the nut at the origin and the wing along +x (about 60 units long).
  var wing = new Path2D('M3,-4 C18,-11 42,-17 58,-13 C67,-10 67,1 59,5 C44,9 20,7 3,4 Z');
  var veins = new Path2D('M6,-1 L56,-11 M6,0 L59,-5 M6,1 L58,1');

  var W, H, dpr, seeds = [];
  var COUNT = 22;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }

  // Where the seeds leave the tree: upper right.
  function origin() { return { x: W * 0.78, y: H * 0.12 }; }

  function makeSeed(age) {
    return {
      age: age,                              // seconds since release
      life: 14 + Math.random() * 10,         // seconds until it lands and respawns
      theta: Math.random() * Math.PI * 2,    // position around the spiral
      orbit: 0.25 + Math.random() * 0.35,    // how fast it circles the spiral
      spread: 0.55 + Math.random() * 0.6,    // how far it travels
      drift: (Math.random() - 0.3) * 0.5,    // the wind, mostly carrying it left
      spin: 6 + Math.random() * 5,           // its own whirl, radians per second
      phase: Math.random() * Math.PI * 2,
      size: 0.45 + Math.random() * 0.55,
      tone: Math.random()
    };
  }

  function init() {
    seeds = [];
    for (var i = 0; i < COUNT; i++) {
      var s = makeSeed(0);
      s.age = Math.random() * s.life;
      seeds.push(s);
    }
  }

  function draw(s) {
    var o = origin();
    var t = s.age / s.life;                         // 0 at release, 1 at landing
    var ease = 1 - Math.pow(1 - t, 1.6);
    var reach = Math.max(W, H) * s.spread;
    var r = 10 + reach * ease;                      // the spiral widens as it falls
    var a = s.theta + s.age * s.orbit;
    var depth = (Math.sin(a) + 1) / 2;              // 0 far, 1 near

    var x = o.x + Math.cos(a) * r + s.drift * reach * ease * -1.2;
    var y = o.y + H * 0.95 * t + Math.sin(a) * r * 0.28;

    var scale = s.size * (0.55 + depth * 0.7) * Math.min(1, W / 900 + 0.35);
    var fade = Math.min(1, t * 6) * Math.min(1, (1 - t) * 5);
    var alpha = fade * (0.35 + depth * 0.55);

    var spinAngle = s.phase + s.age * s.spin;
    var tilt = 0.45 + 0.55 * Math.abs(Math.cos(s.phase + s.age * 1.3));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spinAngle);
    ctx.scale(scale, scale * tilt);
    ctx.globalAlpha = alpha;

    var light = 46 + s.tone * 14;
    ctx.fillStyle = 'hsl(30, 38%, ' + (light + 18) + '%)';
    ctx.fill(wing);
    ctx.strokeStyle = 'hsl(28, 35%, ' + (light - 6) + '%)';
    ctx.lineWidth = 0.8 / scale;
    ctx.stroke(wing);
    ctx.globalAlpha = alpha * 0.6;
    ctx.stroke(veins);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'hsl(26, 40%, ' + (light - 14) + '%)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  var last = 0;
  function frame(now) {
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < seeds.length; i++) {
      var s = seeds[i];
      s.age += dt;
      if (s.age >= s.life) { seeds[i] = s = makeSeed(0); }
      draw(s);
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
