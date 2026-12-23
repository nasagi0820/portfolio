/* Nasagi Portfolio: small progressive enhancements. Pure CSS handles the base animations. */
(function () {
	'use strict';

	var finePointer = window.matchMedia('(pointer: fine)').matches;

	if (new URLSearchParams(window.location.search).get('key') === 'N8zA6kJ8') {
		[
			{ project: 'kaikatsu', url: 'https://vrc.kaikatsuevent.click/' },
			{ project: 'eclipse', url: 'https://throbbing-bird-a732.lvchisa26.workers.dev/' }
		].forEach(function (item) {
			var card = document.querySelector('[data-project="' + item.project + '"]');
			if (!card) {
				return;
			}
			var link = document.createElement('a');
			link.className = 'project-card__link';
			link.href = item.url;
			link.target = '_blank';
			link.rel = 'noopener noreferrer';
			link.appendChild(document.createTextNode('サイトを見る '));
			var arrow = document.createElement('span');
			arrow.setAttribute('aria-hidden', 'true');
			arrow.textContent = '→';
			link.appendChild(arrow);
			card.appendChild(link);
		});
	}

	// Split the hero name into characters for a staggered entrance.
	document.querySelectorAll('.split').forEach(function (el) {
		var text = el.textContent;
		el.textContent = '';
		Array.prototype.forEach.call(Array.from(text), function (ch, i) {
			var span = document.createElement('span');
			span.textContent = ch;
			span.style.setProperty('--i', i);
			el.appendChild(span);
		});
	});

	// Run a callback once the intro overlay (if any) has finished.
	function whenIntroDone(fn) {
		var root = document.documentElement;
		if (!root.classList.contains('pi-pending')) {
			fn();
			return;
		}
		var watcher = new MutationObserver(function () {
			if (!root.classList.contains('pi-pending')) {
				watcher.disconnect();
				fn();
			}
		});
		watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
	}
	window.nasagiWhenIntroDone = whenIntroDone;

	// Count up numbers.
	function countUp(el) {
		var target = parseInt(el.getAttribute('data-count'), 10) || 0;
		var start = null;
		var duration = 1600;
		function step(ts) {
			if (start === null) {
				start = ts;
			}
			var p = Math.min((ts - start) / duration, 1);
			var eased = 1 - Math.pow(1 - p, 3);
			el.textContent = Math.round(target * eased);
			if (p < 1) {
				requestAnimationFrame(step);
			}
		}
		requestAnimationFrame(step);
	}

	// Scroll reveal.
	var targets = document.querySelectorAll('[data-reveal]');
	if (!('IntersectionObserver' in window)) {
		targets.forEach(function (el) { el.classList.add('is-in'); });
		document.querySelectorAll('[data-count]').forEach(countUp);
	} else {
		var revealer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) {
					return;
				}
				var el = entry.target;
				el.classList.add('is-in');
				el.querySelectorAll('[data-count]').forEach(countUp);
				revealer.unobserve(el);
				// Once revealed, drop the stagger delay so hover effects respond immediately.
				var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
				setTimeout(function () { el.classList.add('is-settled'); }, (delay + 1.1) * 1000);
			});
		}, { threshold: 0.15 });
		whenIntroDone(function () {
			targets.forEach(function (el) { revealer.observe(el); });
		});
	}

	// Nav: glass background after scrolling, and active section highlight.
	var nav = document.getElementById('site-nav');
	var navLinks = document.querySelectorAll('.site-nav nav a');
	function onScroll() {
		nav.classList.toggle('is-scrolled', window.scrollY > 40);
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	var sections = document.querySelectorAll('main section[id]');
	var spy = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (!entry.isIntersecting) {
				return;
			}
			navLinks.forEach(function (link) {
				link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
			});
		});
	}, { rootMargin: '-45% 0px -50% 0px' });
	sections.forEach(function (s) { spy.observe(s); });

	// Gentle parallax for the background orbs.
	var orbs = document.querySelectorAll('.bg-orbs span');
	if (orbs.length) {
		var ticking = false;
		window.addEventListener('scroll', function () {
			if (ticking) {
				return;
			}
			ticking = true;
			requestAnimationFrame(function () {
				orbs.forEach(function (orb, i) {
					orb.style.translate = '0 ' + (window.scrollY * (0.05 + i * 0.03)) + 'px';
				});
				ticking = false;
			});
		}, { passive: true });
	}

	// Tilt effect on project cards.
	if (finePointer) {
		document.querySelectorAll('.tilt').forEach(function (card) {
			card.addEventListener('pointermove', function (e) {
				var r = card.getBoundingClientRect();
				var x = (e.clientX - r.left) / r.width - 0.5;
				var y = (e.clientY - r.top) / r.height - 0.5;
				card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
				card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
				card.style.setProperty('--mx', ((x + 0.5) * 100) + '%');
				card.style.setProperty('--my', ((y + 0.5) * 100) + '%');
			});
			card.addEventListener('pointerleave', function () {
				card.style.setProperty('--rx', '0deg');
				card.style.setProperty('--ry', '0deg');
			});
		});
	}

	// Cursor glow that follows the pointer with easing.
	var glow = document.querySelector('.cursor-glow');
	if (glow && finePointer) {
		var mx = window.innerWidth / 2;
		var my = window.innerHeight / 2;
		var gx = mx;
		var gy = my;
		window.addEventListener('pointermove', function (e) {
			mx = e.clientX;
			my = e.clientY;
		}, { passive: true });
		(function loop() {
			gx += (mx - gx) * 0.12;
			gy += (my - gy) * 0.12;
			glow.style.transform = 'translate3d(' + (gx - 210) + 'px,' + (gy - 210) + 'px,0)';
			requestAnimationFrame(loop);
		})();
	}
})();
