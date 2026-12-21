/* SBBeam: a scroll-following light beam. Plain JS, no dependencies. One canvas draws it; it lies on the page, a little taller than the window, so
   scrolling moves the light with the page and never against it. hop nodes are DOM lenses,
   layout is read only in measure(). */
(() => {
	'use strict';
	var W = window, D = document, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
	var sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
	var rgba = (c, a) => 'rgba(' + c + ',' + a + ')';

	function mount(root, opt) {
		var headAt = opt && opt.headAt || .6;
		var hops = [].slice.call(root.querySelectorAll('[data-bm-hop]')), endEl = root.querySelector('[data-bm-end]'), motion = W.matchMedia('(prefers-reduced-motion: reduce)');
		var cv = D.createElement('canvas'), ctx = cv.getContext('2d'), layer = D.createElement('div'), nodes = [], videos = [], sp = [];
		var X, Y, tops = [], seen = 0, n = 0, Y0 = 0, Y1 = 0, ny = [], rl = 0, rt = 0, vw = 0, vh = 0, maxS = 0, cA, cW, trackA, blend;
		var sy = W.scrollY, oy = 0, ch = 0, M = 260, hy = 0, hv = 0, lenS = 90, dirS = 1, tail = 0, speed = 0, lit = 0, tm = 0, spawn = 0, last = 0, raf = 0, rq = 0;
		var entry = null, paused = false, dead = false, still = null, shown = false, ready = false, hidden = D.hidden, i;

		root.classList.add('bm-root', 'bm-on');
		layer.className = 'bm-layer';
		for (i = 0; i <= hops.length; i++) { var nd = D.createElement('i'); nd.className = 'bm-node' + (i === hops.length ? ' bm-end' : ''); layer.appendChild(nd); nodes.push(nd); }
		root.appendChild(layer);
		cv.className = 'bm-cv'; D.body.appendChild(cv);
		[].push.apply(videos, root.querySelectorAll('[data-bm-media] video'));

		function anchorY(el) {   // layout offsets, not rects: hop content is transformed until it arrives
			var a = el.querySelector('[data-bm-anchor]'), y = 0, e = a || el;
			for (; e; e = e.offsetParent) y += e.offsetTop;
			return y + (a ? Math.min(a.offsetHeight, 28) / 2 : 16);
		}

		function measure() {
			if (dead) return;
			var r = root.getBoundingClientRect(), cs = getComputedStyle(root), v = p => cs.getPropertyValue(p).trim();
			var pad = parseFloat(cs.paddingLeft) || 0, dpr = Math.min(2, W.devicePixelRatio || 1);
			cv.style.transform = 'none';
			sy = W.scrollY; rl = r.left + W.scrollX; rt = r.top + sy;
			vw = D.documentElement.clientWidth; vh = W.innerHeight; maxS = Math.max(0, D.documentElement.scrollHeight - vh);
			cA = v('--bm-a'); cW = v('--bm-w'); trackA = +v('--bm-k'); blend = v('--bm-b');
			tops = hops.map(h => { for (var y = 0, e = h; e; e = e.offsetParent) y += e.offsetTop; return y; });
			ny = hops.map(anchorY); ny.push(endEl ? anchorY(endEl) : rt + r.height - 24);
			for (i = 1; i < ny.length; i++) ny[i] = Math.max(ny[i], ny[i - 1] + 40);
			var L = ny.length - 1, cx = rl + Math.max(11, pad * .3), j = Math.min(9, pad * .1), xs = [], ys = [], y, q, N, u;
			var lx = ny.map((_, m) => cx + (m % 2 ? j : -j));
			for (y = rt; y < ny[L]; y += 5) {   // vertical, one gentle diagonal jog between hops
				for (q = 0; q < L - 1 && y > ny[q + 1]; q++);
				u = ny[q + 1] - ny[q];
				xs.push(y < ny[0] ? lx[0] : lx[q] + (lx[q + 1] - lx[q]) * sm((y - ny[q] - u * .28) / (u * .44))); ys.push(y);
			}
			xs.push(lx[L]); ys.push(ny[L]);
			if (entry && entry.y < rt - 30) {   // the hero's light: an S curve with vertical ends, so y stays monotonic
				var to = rt + (entry.into || 0), d = to - entry.y, ex = [], ey = [];
				for (q = 0, N = Math.ceil(d / 5); q < N; q++) { ex.push(entry.x + (lx[0] - entry.x) * sm(q / N)); ey.push(entry.y + d * q / N); }
				for (q = 0; q < ys.length && ys[q] < to; q++);
				xs = ex.concat(xs.slice(q)); ys = ey.concat(ys.slice(q));
			}
			X = xs; Y = ys; n = X.length; Y0 = Y[0]; Y1 = Y[n - 1];
			ch = Math.min(vh + 2 * M, D.documentElement.scrollHeight); cv.style.width = vw + 'px'; cv.style.height = ch + 'px';
			cv.width = vw * dpr; cv.height = ch * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			nodes.forEach((e, m) => { e.style.left = (lx[m] - rl) + 'px'; e.style.top = (ny[m] - rt) + 'px'; });
			if (!ready) { hy = target(); hv = 0; ready = true; }
			hy = clamp(hy, Y0, Y1);
			if (!still) { apply(count(), true); arrive(); }
		}

		// lower at the page bottom, to reach the end
		function target() { return clamp(sy + vh * (headAt + (.95 - headAt) * sm((sy - maxS + vh * .8) / (vh * .8))), Y0, Y1); }
		function arrive() { while (seen < hops.length && tops[seen] < sy + vh * .86) hops[seen++].classList.add('bm-in'); }
		function count() { var c = 0; while (c < ny.length && ny[c] <= hy + 2) c++; return c; }

		function apply(c, quiet) {
			nodes.forEach((e, q) => {
				var on = q < c;
				if (on === !!e.l) return;
				e.l = on; e.classList.toggle('bm-lit', on); e.classList.remove('bm-f');
				if (on && !quiet) { void e.offsetWidth; e.classList.add('bm-f'); }
			});
			lit = c;
		}

		function lb(y) { var a = 0, b = n, m; while (a < b) { m = (a + b) >> 1; if (Y[m] < y) a = m + 1; else b = m; } return a; }
		function xAt(y) {
			var q = lb(y);
			return q <= 0 ? X[0] : q >= n ? X[n - 1] : X[q - 1] + (X[q] - X[q - 1]) * (y - Y[q - 1]) / (Y[q] - Y[q - 1] || 1);
		}
		function line(a, b, w, g0, g1, c, st) {   // stroke the path from page y a to b, gradient g0..g1, stops [pos, alpha]
			if (b - a < 1 || Math.abs(g1 - g0) < 2) return;
			var g = ctx.createLinearGradient(0, g0 - oy, 0, g1 - oy), q, e;
			st.forEach(s => g.addColorStop(s[0], rgba(c, s[1])));
			ctx.beginPath(); ctx.moveTo(xAt(a), a - oy);
			for (q = lb(a), e = lb(b); q < e; q++) ctx.lineTo(X[q], Y[q] - oy);
			ctx.lineTo(xAt(b), b - oy); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.stroke();
		}
		function glow(x, y, r, c, al) {
			var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, al)); g.addColorStop(.4, rgba(c, al * .35)); g.addColorStop(1, rgba(c, 0));
			ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
		}

		function draw(dt) {
			oy = clamp(Math.round(sy - M), 0, Math.max(0, maxS + vh - ch)); cv.style.transform = 'translateY(' + oy + 'px)';
			ctx.clearRect(0, 0, vw, ch);
			var a = Math.max(Y0, oy - 30), b = Math.min(Y1, oy + ch + 30), e = Math.min(.45, 120 / Math.max(1, Y1 - Y0)), span = hy - Y0, ta = still ? .5 : trackA, q;
			ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'source-over';
			line(a, b, still ? 2 : 1.4, Y0, Y1, cA, [[0, 0], [e, ta], [1 - e, ta], [1, 0]]);
			if (still) return;
			line(a, Math.min(hy, b), 1.6, Y0, hy, cA, [[0, 0], [Math.min(.5, 160 / span), .2], [1, .3]]);
			ctx.globalCompositeOperation = blend;
			if (span > 260) for (q = 0; q < 3; q++) {   // slow pulses on the passed part
				var p = (tm * 46 + q * span / 3) % span, py = Y0 + p;
				line(Math.max(a, py - 120), Math.min(py, b), 2.2, py - 120, py, cA, [[0, 0], [1, .55 * Math.sin(Math.PI * p / span)]]);
			}
			var s0 = Math.min(hy, tail), s1 = Math.max(hy, tail), seg = (w, c, st) => line(Math.max(s0, a), Math.min(s1, b), w, tail, hy, c, st);
			seg(11, cA, [[0, 0], [1, .2]]); seg(3.4, cA, [[0, 0], [.55, .5], [1, .92]]); seg(1.5, cW, [[0, 0], [.5, .25], [1, .98]]);
			if (hy > sy - 200 && hy < sy + vh + 200) {
				var hx = xAt(hy), hyv = hy - oy, boost = 1 + Math.min(.7, speed / 2200);
				glow(hx, hyv, 170, cA, .085 * boost); glow(hx, hyv, 36, cA, .65 * boost); glow(hx, hyv, 8, cW, 1);
				if (speed > 800) spawn += dt * Math.min(90, (speed - 800) * .06);
				for (; spawn >= 1 && sp.length < 40; spawn--) sp.push({ x: hx + Math.random() * 4 - 2, y: hy, vx: (Math.random() - .5) * 110, vy: -(hv > 0 ? 1 : -1) * (30 + Math.random() * 170), l: .3 + Math.random() * .4 });
			}
			ctx.fillStyle = rgba(cW, 1);
			for (q = sp.length - 1; q >= 0; q--) {
				var s = sp[q]; s.l -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
				if (s.l <= 0) { sp.splice(q, 1); continue; }
				ctx.globalAlpha = clamp(s.l * 2.2, 0, 1); ctx.beginPath(); ctx.arc(s.x, s.y - oy, 1.4, 0, 6.3); ctx.fill();
			}
			ctx.globalAlpha = 1;
		}

		function frame(t) {
			raf = 0;
			if (!want()) return kick();
			if (still) return draw(0);
			var dt = clamp((t - last) / 1000 || .016, .001, .05), c; last = t; tm += dt;
			var tg = target();   // spring, at most 170px behind the scroll
			hv += (420 * (tg - hy) - 32.8 * hv) * dt; hy = clamp(hy + hv * dt, Math.max(Y0, tg - 170), Math.min(Y1, tg + 170));
			speed = Math.abs(hv);
			var lt = 90 + Math.min(330, speed * .13);   // the segment grows with speed, settles short
			lenS += (lt - lenS) * (1 - Math.exp(-dt * (lt > lenS ? 14 : 3.2)));
			dirS += ((hv < -120 ? -1 : 1) - dirS) * (1 - Math.exp(-dt * 6));
			tail = clamp(hy - lenS * dirS, Y0, Y1);
			if ((c = count()) !== lit) apply(c, false);
			arrive();
			draw(dt); raf = requestAnimationFrame(frame);
		}

		function want() { return !dead && !hidden && sy + vh > Y0 - 140 && sy < Y1 + 140; }
		function kick() {
			var w = want();
			if (w !== shown) { shown = w; cv.style.display = w ? 'block' : 'none'; if (w) { hy = target(); hv = 0; tail = hy - 90; lenS = 90; } else ctx.clearRect(0, 0, vw, ch); }
			if (w && !raf) { last = 0; raf = requestAnimationFrame(frame); }
			if (!w && raf) { cancelAnimationFrame(raf); raf = 0; }
			videos.forEach(v => {
				var go = v.bmIn && !still && !hidden && !dead;
				if (go && v.paused) v.play().catch(() => {}); else if (!go && !v.paused) v.pause();
			});
		}

		function setMode() {   // reduced motion or pause(): track softly lit, content visible, no motion
			var s = paused || motion.matches;
			if (s === still) return;
			still = s;
			root.classList.toggle('bm-still', s); root.classList.toggle('bm-anim', !s);
			if (s) { apply(nodes.length, true); hops.forEach(h => h.classList.add('bm-in')); seen = hops.length; }
			else { hy = target(); nodes.forEach(e => e.l = null); apply(count(), true); arrive(); }
			kick();
		}

		function sched() { if (!rq && !dead) rq = requestAnimationFrame(() => { rq = 0; measure(); kick(); }); }
		var io = new IntersectionObserver(es => { es.forEach(en => en.target.bmIn = en.isIntersecting); kick(); }, { threshold: .2 });
		videos.forEach(v => io.observe(v));
		var ro = new ResizeObserver(sched), mo = new MutationObserver(sched), ac = new AbortController();
		ro.observe(root); mo.observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		var on = (t, ev, f, c) => { t.addEventListener(ev, f, { signal: ac.signal, capture: !!c, passive: ev === 'scroll' }); };
		on(W, 'scroll', () => { sy = W.scrollY; kick(); }); on(W, 'resize', sched); on(W, 'load', sched); on(motion, 'change', setMode);
		on(D, 'visibilitychange', () => { hidden = D.hidden; kick(); }); on(root, 'load', sched, 1);
		if (D.fonts) D.fonts.ready.then(sched);
		measure(); setMode(); kick();

		return {
			pause: () => { paused = true; setMode(); },
			resume: () => { paused = false; setMode(); },
			refresh: () => { measure(); kick(); },
			// the hero's light: page coordinates of the point it flows out of; entry(null) removes it
			entry: (x, y, into) => { entry = x == null ? null : { x: x, y: y, into: into }; ready = false; measure(); kick(); },
			path: () => Array.prototype.map.call(X, (v, q) => [v, Y[q]]),
			state: () => { return { head: hy, length: Math.abs(hy - tail), speed: speed, lit: lit, still: still }; },
			destroy: () => {
				dead = true; kick(); cancelAnimationFrame(rq); io.disconnect(); ro.disconnect(); mo.disconnect(); ac.abort();
				cv.remove(); layer.remove(); root.classList.remove('bm-on', 'bm-still', 'bm-anim');
				hops.forEach(h => h.classList.remove('bm-in'));
			}
		};
	}

	W.SBBeam = { mount: mount };
})();
