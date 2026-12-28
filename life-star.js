/* 主页「三大系统」里会转的星球：「你的人生」写在球面上，三颗星绕着它，也各自自转。
   纯 2D 画布，不依赖外部库。脚本没运行时，页面显示静态图 images/life-star.webp。 */
(function () {
  var W = 400, R = 106, CX = 200, CY = 222, TILT = .6, D = Math.PI / 180, TAU = Math.PI * 2;
  var TURN = 24, SPIN = 8; // 星球转一圈、星星自转一圈的秒数
  var ct = Math.cos(TILT), st = Math.sin(TILT);
  var SERIF = '"HLOS Serif","Noto Serif SC","Songti SC",serif';
  var SANS = '"HLOS Sans","Noto Sans SC","PingFang SC",sans-serif';
  var STARS = [
    ['内在', '情绪与关系', '#B8566A', 60],
    ['路径', '工作与方向', '#C07A2C', 180],
    ['安全', '钱与底气', '#5E8A66', 300]
  ];
  // 球面上的浅色、深色圆斑：经度、纬度、半径（度）、是否深色
  var SPOTS = [[20,38,17,0],[62,20,8,1],[128,44,12,1],[170,24,15,0],[232,40,9,0],[262,22,14,1],[318,30,8,0],
    [40,-36,13,1],[105,-32,8,0],[160,-40,15,0],[222,-34,10,1],[290,-38,14,0],[345,-34,7,1]];
  var DUST = [[40,196,2],[72,64,1.6],[196,14,1.8],[352,214,2],[338,52,1.5],[58,318,2.2],[340,330,1.8],[262,366,1.6],[120,360,1.5]];

  function LifeStar(cv) {
    var c = cv.getContext('2d'), k = 1;

    function fit() {
      var d = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = cv.height = Math.round((cv.clientWidth || W) * d);
      k = cv.width / W;
    }
    // 经纬度转屏幕坐标；第三个值大于 0 表示在正面
    function pt(lo, la, r) {
      var x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
      return [CX + R * r * x, CY - R * r * (y * ct - z * st), y * st + z * ct];
    }
    function disc(x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }

    function spot(p, a) {
      var lo = p[0] * D + a, la = p[1] * D, r = p[2] * D;
      if (pt(lo, la, 1)[2] < -.35) return;
      c.beginPath();
      for (var i = 0; i <= 40; i++) {
        var t = i * Math.PI / 20, rr = r * (1 + .05 * Math.sin(3 * t + p[0]));
        var la2 = Math.asin(Math.sin(la) * Math.cos(rr) + Math.cos(la) * Math.sin(rr) * Math.cos(t));
        var lo2 = lo + Math.atan2(Math.sin(t) * Math.sin(rr) * Math.cos(la), Math.cos(rr) - Math.sin(la) * Math.sin(la2));
        var q = pt(lo2, la2, 1);
        if (q[2] < 0) { // 转到背面的点贴到球的边缘
          var dx = q[0] - CX, dy = q[1] - CY, l = Math.hypot(dx, dy) || 1;
          q[0] = CX + dx / l * (R + 1); q[1] = CY + dy / l * (R + 1);
        }
        c.lineTo(q[0], q[1]);
      }
      c.closePath();
      c.fillStyle = p[3] ? '#E3ACA6' : '#FBEAE3';
      c.fill();
    }

    function starPath(r) {
      var w = r * .72, q = r * .09;
      c.beginPath(); c.moveTo(0, -r);
      c.quadraticCurveTo(q, -q, w, 0); c.quadraticCurveTo(q, q, 0, r);
      c.quadraticCurveTo(-q, q, -w, 0); c.quadraticCurveTo(-q, -q, 0, -r);
      c.closePath();
    }

    // 立着自转的星：四个尖角绕竖轴转，像小陀螺；朝左的面亮，朝右的面深
    function mix(hex, to, n) {
      var out = 'rgb(';
      for (var i = 0; i < 3; i++) {
        var v = parseInt(hex.substr(1 + i * 2, 2), 16);
        out += Math.round(v + (to[i] - v) * n) + (i < 2 ? ',' : ')');
      }
      return out;
    }
    function spinStar(r, color, spin) {
      var arms = [0, 1, 2, 3].map(function (i) {
        var f = spin + i * Math.PI / 2;
        return { x: r * .76 * Math.sin(f), z: Math.cos(f), side: Math.sin(f) };
      }).sort(function (m, n) { return m.z - n.z; });
      function arm(m, dx, dy) {
        var q = r * .09 * m.side;
        c.moveTo(dx, dy - r);
        c.quadraticCurveTo(dx + q, dy - r * .09, dx + m.x, dy);
        c.quadraticCurveTo(dx + q, dy + r * .09, dx, dy + r);
        c.closePath();
      }
      arms.forEach(function (m) { // 从后往前画色块，比线稿错开一点
        c.beginPath(); arm(m, 2.5, 2);
        c.fillStyle = m.side < 0 ? mix(color, [255, 246, 238], -m.side * .34) : mix(color, [70, 35, 35], m.side * .16);
        c.fill();
      });
      // 线稿只描外轮廓：左右两边各取当时最宽的那个尖角
      var w = Math.max.apply(null, arms.map(function (m) { return m.x; })), q = w * .12;
      c.beginPath(); c.moveTo(0, -r);
      c.quadraticCurveTo(q, -r * .09, w, 0); c.quadraticCurveTo(q, r * .09, 0, r);
      c.quadraticCurveTo(-q, r * .09, -w, 0); c.quadraticCurveTo(-q, -r * .09, 0, -r);
      c.closePath(); c.strokeStyle = '#6B3F3C'; c.lineJoin = 'round'; c.lineWidth = 1.2; c.stroke();
    }

    // 一个字一个字贴在球面上，跟着球转
    function words(a) {
      var L = ['你', '的', '人', '生', ''], step = [0, 19, 38, 57, 88.5], la = -7 * D;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#6B3F3C';
      for (var n = 0; n < 3; n++) for (var i = 0; i < 5; i++) {
        var lo = (n * 120 + step[i] - 28.5) * D + a, m = pt(lo, la, 1);
        if (m[2] < .16) continue;
        var sl = Math.sin(lo), cl = Math.cos(lo), sa = Math.sin(la), ca = Math.cos(la);
        c.save();
        c.globalAlpha = Math.min(1, (m[2] - .16) * 5);
        c.transform(cl, -sl * st, sa * sl, ca * ct + sa * cl * st, m[0], m[1]);
        if (L[i]) { c.font = '600 30px ' + SERIF; c.fillText(L[i], 0, 0); }
        else { starPath(7); c.fill(); }
        c.restore();
      }
    }

    function label(s, x, y, font, color, space) {
      c.font = font; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      if ('letterSpacing' in c) c.letterSpacing = space + 'px';
      c.fillText(s, x + space / 2, y);
      if ('letterSpacing' in c) c.letterSpacing = '0px';
    }

    function stars(a, t, front) {
      STARS.map(function (s, i) { return { s: s, i: i, p: pt(s[3] * D + a, 32 * D, 1.35) }; })
        .sort(function (m, n) { return m.p[2] - n.p[2]; })
        .forEach(function (o) {
          var z = o.p[2];
          if ((z > .35) !== front) return;
          var x = o.p[0], y = o.p[1] + 1.5 * Math.sin(t * 1.1 + o.i * 2), r = 31 + 4 * z;
          var spin = t / SPIN * TAU + o.i * .5;
          c.save(); c.translate(x, y); spinStar(r, o.s[2], spin); c.restore();
          label(o.s[0], x, y - r - 27, '600 20px ' + SERIF, '#3A2B27', 1.5);
          label(o.s[1], x, y - r - 8, '14px ' + SANS, '#75655D', .3);
        });
    }

    function outline() {
      c.beginPath();
      for (var i = 0; i <= 120; i++) {
        var t = i * Math.PI / 60, q = R + .8 * (Math.sin(3 * t + .4) + .6 * Math.sin(2 * t + .8));
        c.lineTo(CX + q * Math.cos(t), CY + q * Math.sin(t));
      }
      c.closePath(); c.strokeStyle = '#7A4B45'; c.lineWidth = 1.5; c.stroke();
    }

    function draw(a, t) {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, W);
      DUST.forEach(function (d, i) { c.globalAlpha = .55 + .4 * Math.sin(t * .8 + i * 1.7); disc(d[0], d[1], d[2], '#CDB48C'); });
      c.globalAlpha = 1;
      stars(a, t, false);
      c.save();
      c.beginPath(); c.arc(CX + 7, CY + 6, R, 0, TAU); c.clip();
      c.fillStyle = '#E6B8B2'; c.fillRect(0, 0, W, W);
      disc(CX - 24, CY - 30, 112, '#F1CEC7'); disc(CX - 40, CY - 50, 66, '#F7DED6');
      c.globalAlpha = .5; SPOTS.forEach(function (p) { spot(p, a); });
      c.restore();
      outline();
      words(a);
      stars(a, t, true);
    }
    fit();
    return { draw: draw, fit: fit };
  }
  window.LifeStar = LifeStar;

  function start() {
    var img = document.getElementById('life-star');
    if (!img) return;
    var cv = document.createElement('canvas');
    if (!cv.getContext || !cv.getContext('2d') || !window.requestAnimationFrame) return;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', img.alt);
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function run() {
      img.parentNode.replaceChild(cv, img);
      var g = LifeStar(cv), angle = .3, t = 0, last = 0, raf = 0, seen = true, drag = null, push = 0;
      function paint() { g.draw(angle, t); }
      function tick(now) {
        raf = 0;
        var dt = last ? Math.min((now - last) / 1000, .05) : 0;
        last = now; t += dt;
        if (!drag) { angle += dt * TAU / TURN + push * dt; push *= Math.pow(.05, dt); }
        paint(); wake();
      }
      function wake() { if (!raf && seen && !still && !document.hidden) raf = requestAnimationFrame(tick); }
      function rest() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }

      // 左右拖动可以转星球；上下滑动仍然是滚动页面
      cv.addEventListener('pointerdown', function (e) {
        drag = { x: e.clientX, at: e.timeStamp }; push = 0;
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var turn = (e.clientX - drag.x) / (cv.clientWidth * R / W), dt = Math.max(e.timeStamp - drag.at, 8) / 1000;
        angle += turn; push = Math.max(-5, Math.min(5, turn / dt));
        drag = { x: e.clientX, at: e.timeStamp };
        if (!raf) paint();
      });
      ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });

      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
        seen = es[es.length - 1].isIntersecting; seen ? wake() : rest();
      }, { rootMargin: '80px' }).observe(cv);
      document.addEventListener('visibilitychange', function () { document.hidden ? rest() : wake(); });
      window.addEventListener('resize', function () { g.fit(); paint(); });
      paint(); wake();
    }

    // 等主页字体到了再画，字体迟迟不到也照样画
    var fonts = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load('600 20px "HLOS Serif"', '你的人生内在路径安全'),
      document.fonts.load('14px "HLOS Sans"', '情绪与关系工作方向钱底气')
    ]).catch(function () {}) : Promise.resolve();
    Promise.race([fonts, new Promise(function (ok) { setTimeout(ok, 4000); })]).then(run);
  }
  start();
})();
