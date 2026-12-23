/* Nasagi Portfolio: decorative motion. Depends on main.js. */
(function () {
	'use strict';

	var site = document.querySelector('.nasagi-site');
	if (!site) {
		return;
	}

	var finePointer = window.matchMedia('(pointer: fine)').matches;
	var whenIntroDone = window.nasagiWhenIntroDone || function (fn) { fn(); };

	// Split section titles into characters.
	document.querySelectorAll('.split-title').forEach(function (el) {
		var text = el.textContent;
		el.textContent = '';
		el.parentNode.setAttribute('aria-label', text);
		Array.from(text).forEach(function (ch, i) {
			var span = document.createElement('span');
			span.textContent = ch;
			span.setAttribute('aria-hidden', 'true');
			span.style.setProperty('--i', i);
			el.appendChild(span);
		});
	});

	document.querySelectorAll('[data-stagger]').forEach(function (list) {
		Array.prototype.forEach.call(list.children, function (child, i) {
			child.style.setProperty('--i', i);
		});
	});

	// Scroll progress, back-to-top button and watermark drift.
	var toTop = document.querySelector('.to-top');
	var marks = document.querySelectorAll('.section-watermark');
	var scrollQueued = false;
	function updateScroll() {
		scrollQueued = false;
		var max = document.documentElement.scrollHeight - window.innerHeight;
		var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
		site.style.setProperty('--p', p.toFixed(4));
		if (toTop) {
			toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
		}
		marks.forEach(function (mark) {
			var top = mark.parentNode.getBoundingClientRect().top;
			mark.style.setProperty('--shift', (top * 0.18).toFixed(1) + 'px');
		});
	}
	window.addEventListener('scroll', function () {
		if (!scrollQueued) {
			scrollQueued = true;
			requestAnimationFrame(updateScroll);
		}
	}, { passive: true });
	window.addEventListener('resize', updateScroll);
	updateScroll();

	// Typewriter for the role labels.
	var roleBox = document.querySelector('.hero__role');
	var typer = document.querySelector('.typer');
	var roles = Array.prototype.map.call(document.querySelectorAll('.role-item'), function (el) {
		return el.textContent;
	});
	if (roleBox && typer && roles.length) {
		roleBox.classList.add('is-typing');
		whenIntroDone(function () {
			var index = 0;
			var length = 0;
			var deleting = false;
			(function tick() {
				var word = roles[index];
				length += deleting ? -1 : 1;
				typer.textContent = word.slice(0, length);
				var wait = deleting ? 40 : 90;
				if (!deleting && length === word.length) {
					deleting = true;
					wait = 1600;
				} else if (deleting && length === 0) {
					deleting = false;
					index = (index + 1) % roles.length;
					wait = 300;
				}
				setTimeout(tick, wait);
			})();
		});
	}

	// Ripple on button click.
	document.querySelectorAll('.btn').forEach(function (btn) {
		btn.addEventListener('pointerdown', function (e) {
			var r = btn.getBoundingClientRect();
			var dot = document.createElement('span');
			dot.className = 'ripple';
			dot.style.left = (e.clientX - r.left) + 'px';
			dot.style.top = (e.clientY - r.top) + 'px';
			dot.addEventListener('animationend', function () { dot.remove(); });
			btn.appendChild(dot);
		});
	});

	if (finePointer) {
		// Magnetic buttons.
		document.querySelectorAll('.btn, .to-top').forEach(function (btn) {
			btn.addEventListener('pointermove', function (e) {
				var r = btn.getBoundingClientRect();
				var x = e.clientX - r.left - r.width / 2;
				var y = e.clientY - r.top - r.height / 2;
				btn.style.translate = (x * 0.2).toFixed(1) + 'px ' + (y * 0.3).toFixed(1) + 'px';
			});
			btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
		});

		// Spotlight that follows the pointer inside skill cards.
		document.querySelectorAll('.skill-card').forEach(function (card) {
			card.addEventListener('pointermove', function (e) {
				var r = card.getBoundingClientRect();
				card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
				card.style.setProperty('--my', (e.clientY - r.top) + 'px');
			});
		});
	}

	var hero = document.querySelector('.hero');
	var canvas = document.querySelector('.hero__canvas');
	if (!hero || !canvas || !canvas.getContext) {
		return;
	}

	// Interactive particle network behind the hero.
	var ctx = canvas.getContext('2d');
	var shapes = document.querySelector('.hero__shapes');
	var points = [];
	var width = 0;
	var height = 0;
	var pointer = null;
	var frame = 0;
	var heroVisible = true;
	var LINK = 130;
	var POINTER_LINK = 200;

	function resize() {
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		width = hero.clientWidth;
		height = hero.clientHeight;
		canvas.width = width * dpr;
		canvas.height = height * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		var count = Math.min(Math.round(width * height / 13000), 90);
		points = [];
		for (var i = 0; i < count; i++) {
			points.push({
				x: Math.random() * width,
				y: Math.random() * height,
				vx: (Math.random() - 0.5) * 0.6,
				vy: (Math.random() - 0.5) * 0.6,
				r: Math.random() * 1.8 + 0.8
			});
		}
	}

	function line(a, b, max, strength) {
		var d = Math.hypot(a.x - b.x, a.y - b.y);
		if (d >= max) {
			return;
		}
		ctx.strokeStyle = 'rgba(0,0,0,' + ((1 - d / max) * strength).toFixed(3) + ')';
		ctx.beginPath();
		ctx.moveTo(a.x, a.y);
		ctx.lineTo(b.x, b.y);
		ctx.stroke();
	}

	function draw() {
		ctx.clearRect(0, 0, width, height);
		ctx.fillStyle = 'rgba(0,0,0,0.35)';
		points.forEach(function (p, i) {
			p.x += p.vx;
			p.y += p.vy;
			if (p.x < 0 || p.x > width) { p.vx *= -1; }
			if (p.y < 0 || p.y > height) { p.vy *= -1; }
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
			ctx.fill();
			for (var j = i + 1; j < points.length; j++) {
				line(p, points[j], LINK, 0.18);
			}
			if (pointer) {
				line(p, pointer, POINTER_LINK, 0.45);
			}
		});
		frame = requestAnimationFrame(draw);
	}

	function sync() {
		var shouldRun = heroVisible && !document.hidden;
		if (shouldRun && !frame) {
			frame = requestAnimationFrame(draw);
		} else if (!shouldRun && frame) {
			cancelAnimationFrame(frame);
			frame = 0;
		}
	}

	hero.addEventListener('pointermove', function (e) {
		var r = hero.getBoundingClientRect();
		pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
		if (shapes && finePointer) {
			shapes.style.setProperty('--px', ((pointer.x / width - 0.5) * 2).toFixed(3));
			shapes.style.setProperty('--py', ((pointer.y / height - 0.5) * 2).toFixed(3));
		}
	}, { passive: true });
	hero.addEventListener('pointerleave', function () { pointer = null; });

	window.addEventListener('resize', resize);
	document.addEventListener('visibilitychange', sync);
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			heroVisible = entries[0].isIntersecting;
			sync();
		}).observe(hero);
	}
	resize();
	whenIntroDone(sync);
})();
