(function () {
  var canvas = document.getElementById("confetti");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var ctx = canvas.getContext("2d");
  var colors = ["#d4a843", "#f0d27a", "#fdf8f0", "#e85d22", "#fff4cc"];
  var particles = [];
  var sparks = [];
  var running = true;
  var start = performance.now();

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst() {
    var width = window.innerWidth;
    var originX = width / 2;
    var originY = Math.min(180, window.innerHeight * 0.22);
    var count = width < 420 ? 90 : 120;

    for (var i = 0; i < count; i += 1) {
      var angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      var speed = 5 + Math.random() * 9;
      particles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 5 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[i % colors.length],
        life: 1
      });
    }

    for (var s = 0; s < 28; s += 1) {
      sparks.push({
        x: Math.random() * width,
        y: Math.random() * window.innerHeight * 0.7,
        r: 1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.04 + Math.random() * 0.05
      });
    }
  }

  function tick(now) {
    if (!running) return;
    var elapsed = now - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = particles.length - 1; i >= 0; i -= 1) {
      var p = particles[i];
      p.vy += 0.16;
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.008;
      if (p.life <= 0 || p.y > window.innerHeight + 20) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    for (var s = 0; s < sparks.length; s += 1) {
      var spark = sparks[s];
      spark.phase += spark.speed;
      var glow = 0.25 + Math.abs(Math.sin(spark.phase)) * 0.75;
      ctx.beginPath();
      ctx.fillStyle = "rgba(240, 210, 122," + glow + ")";
      ctx.arc(spark.x, spark.y, spark.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (elapsed < 5200 || particles.length) {
      requestAnimationFrame(tick);
    } else {
      running = false;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  resize();
  burst();
  requestAnimationFrame(tick);
  window.addEventListener("resize", resize);
})();
