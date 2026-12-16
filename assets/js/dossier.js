(function () {
	var doc = document.documentElement;
	var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var home = window.SEA_HOME || '/';
	var onHome = document.body.getAttribute('data-page') === 'home';

	function $(sel, root) { return (root || document).querySelector(sel); }
	function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

	/* Clock (Istanbul time) */
	var clock = $('#clock');
	function tick() {
		if (!clock) return;
		try {
			clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Istanbul', hour12: false });
		} catch (e) {
			clock.textContent = new Date().toTimeString().slice(0, 8);
		}
	}
	tick();
	setInterval(tick, 1000);

	/* Hero: name decrypt, stamp, counters */
	var GLYPHS = '#%&$@!?/=+*01ABCDEFXYZ';

	function scramble(el, duration, done) {
		var target = el.textContent;
		if (reduced) { if (done) done(); return; }
		var start = null;
		function frame(ts) {
			if (start === null) start = ts;
			var p = Math.min(1, (ts - start) / duration);
			var out = '';
			for (var i = 0; i < target.length; i++) {
				var c = target[i];
				out += (c === ' ' || i / target.length < p) ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
			}
			el.textContent = out;
			if (p < 1) requestAnimationFrame(frame);
			else { el.textContent = target; if (done) done(); }
		}
		requestAnimationFrame(frame);
	}

	function count(el) {
		var to = parseInt(el.getAttribute('data-count'), 10) || 0;
		if (reduced) { el.textContent = to; return; }
		var start = null;
		function frame(ts) {
			if (start === null) start = ts;
			var p = Math.min(1, (ts - start) / 1400);
			el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
			if (p < 1) requestAnimationFrame(frame);
		}
		el.textContent = '0';
		requestAnimationFrame(frame);
	}

	function startHero() {
		var parts = $$('[data-scramble]');
		var left = parts.length;
		var stamp = $('#stamp');
		parts.forEach(function (el, i) {
			setTimeout(function () {
				scramble(el, 1200 + i * 300, function () {
					left -= 1;
					if (left === 0 && stamp) stamp.classList.add('go');
				});
			}, i * 150);
		});
		if (!parts.length && stamp) stamp.classList.add('go');
	}

	var counters = $$('[data-count]');
	if (counters.length && 'IntersectionObserver' in window) {
		var cio = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); }
			});
		}, { threshold: 0.6 });
		counters.forEach(function (el) { cio.observe(el); });
	}

	/* Intro: once per session */
	var intro = $('#intro');
	var seen = false;
	try { seen = sessionStorage.getItem('sea-intro') === '1'; } catch (e) {}

	if (intro && !seen && !reduced) {
		intro.hidden = false;
		doc.style.overflow = 'hidden';
		var finished = false;
		var finish = function () {
			if (finished) return;
			finished = true;
			try { sessionStorage.setItem('sea-intro', '1'); } catch (e) {}
			intro.classList.add('done');
			doc.style.overflow = '';
			setTimeout(function () { intro.hidden = true; }, 500);
			startHero();
		};
		intro.addEventListener('click', finish);
		setTimeout(finish, 2500);
	} else if (onHome) {
		startHero();
	}

	/* Reveal on scroll */
	var rv = $$('.rv');
	if ('IntersectionObserver' in window && !reduced) {
		var rio = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
			});
		}, { rootMargin: '0px 0px -10% 0px' });
		rv.forEach(function (el) { rio.observe(el); });
	} else {
		rv.forEach(function (el) { el.classList.add('in'); });
	}

	/* Redaction bars: tap / Enter to reveal on touch and keyboard */
	$$('.red').forEach(function (el) {
		el.addEventListener('click', function () { el.classList.toggle('open'); });
		el.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.classList.toggle('open'); }
		});
	});

	/* Crosshair cursor */
	var xhair = $('#xhair');
	if (xhair && !reduced && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
		doc.classList.add('has-xhair');
		var xv = $('.xv', xhair), xh = $('.xh', xhair), xt = $('span', xhair);
		var mx = 0, my = 0, queued = false;
		var draw = function () {
			queued = false;
			xv.style.transform = 'translateX(' + mx + 'px)';
			xh.style.transform = 'translateY(' + my + 'px)';
			var tx = Math.min(mx + 14, window.innerWidth - 150);
			xt.style.transform = 'translate(' + tx + 'px,' + (my + 12) + 'px)';
			xt.textContent = 'X ' + String(Math.round(mx)).padStart(4, '0') + ' · Y ' + String(Math.round(my + window.scrollY)).padStart(4, '0');
		};
		document.addEventListener('pointermove', function (e) {
			mx = e.clientX; my = e.clientY;
			xhair.classList.add('on');
			if (!queued) { queued = true; requestAnimationFrame(draw); }
		});
		document.addEventListener('pointerleave', function () { xhair.classList.remove('on'); });
		doc.addEventListener('mouseleave', function () { xhair.classList.remove('on'); });
	}

	/* Quick navigate palette */
	var isMac = /Mac|iPhone|iPad/.test(navigator.platform);
	var kbd = $('#quick-kbd');
	if (kbd) kbd.textContent = isMac ? '⌘K' : 'Ctrl K';

	var palette = $('#palette');
	var input = $('#palette-search');
	var list = $('#palette-list');

	var items = [
		{ label: 'File: who she is', hint: 'Section', href: home + '#file' },
		{ label: 'Mission files: projects', hint: 'Section', href: home + '#missions' },
		{ label: 'Capabilities', hint: 'Section', href: home + '#capabilities' },
		{ label: 'Route: experience & education', hint: 'Section', href: home + '#route' },
		{ label: 'Journal', hint: 'Page', href: home + 'blog/' },
		{ label: 'Photos', hint: 'Page', href: home + 'photos/' },
		{ label: 'Contact', hint: 'Section', href: '#contact' }
	].concat((window.SEA_ENTRIES || []).map(function (p) {
		return { label: p.label, hint: 'Entry', href: p.href };
	})).concat([
		{ label: 'GitHub', hint: 'Link', href: 'https://github.com/Sumeyya-Eser', ext: true },
		{ label: 'LinkedIn', hint: 'Link', href: 'https://www.linkedin.com/in/s%C3%BCmeyya-eser-', ext: true },
		{ label: 'Medium', hint: 'Link', href: 'https://medium.com/@smeyyaeser', ext: true },
		{ label: 'Instagram', hint: 'Link', href: 'https://www.instagram.com/smyya.eser', ext: true },
		{ label: 'Email me', hint: 'Link', href: 'mailto:smeyyaeser@gmail.com', ext: true }
	]);

	var shown = [];
	var sel = 0;

	function render() {
		var q = input.value.trim().toLowerCase();
		shown = items.filter(function (i) { return i.label.toLowerCase().indexOf(q) >= 0; });
		sel = Math.min(sel, Math.max(shown.length - 1, 0));
		list.innerHTML = '';
		shown.forEach(function (item, idx) {
			var li = document.createElement('li');
			if (idx === sel) li.className = 'sel';
			var label = document.createElement('span');
			label.textContent = item.label;
			var hint = document.createElement('small');
			hint.textContent = item.hint;
			li.appendChild(label);
			li.appendChild(hint);
			li.addEventListener('click', function () { go(item); });
			li.addEventListener('mousemove', function () {
				if (sel !== idx) { sel = idx; render(); }
			});
			list.appendChild(li);
		});
	}

	function go(item) {
		closePalette();
		if (item.ext) window.open(item.href, item.href.indexOf('mailto:') === 0 ? '_self' : '_blank', 'noopener');
		else location.href = item.href;
	}

	function openPalette() {
		palette.hidden = false;
		input.value = '';
		sel = 0;
		render();
		input.focus();
	}

	function closePalette() { palette.hidden = true; }

	if (palette) {
		$('#quick-open').addEventListener('click', openPalette);
		palette.addEventListener('click', function (e) { if (e.target === palette) closePalette(); });
		input.addEventListener('input', function () { sel = 0; render(); });

		document.addEventListener('keydown', function (e) {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				palette.hidden ? openPalette() : closePalette();
				return;
			}
			if (palette.hidden) return;
			if (e.key === 'Escape') closePalette();
			else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
			else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
			else if (e.key === 'Enter' && shown[sel]) go(shown[sel]);
		});
	}

	/* Tickers: duplicate content for a seamless loop */
	$$('.ticker > div').forEach(function (track) {
		var clone = track.cloneNode(true);
		$$('a', clone).forEach(function (a) { a.setAttribute('tabindex', '-1'); });
		clone.setAttribute('aria-hidden', 'true');
		Array.prototype.slice.call(clone.childNodes).forEach(function (n) { track.appendChild(n); });
	});

	/* Blog: tag filter + search */
	var postList = $('#post-list');
	if (postList) {
		var rows = $$('.post-row', postList);
		var search = $('#post-search');
		var chips = $$('[data-tag]');
		var none = $('#post-none');
		var activeTag = 'all';
		var apply = function () {
			var q = (search && search.value || '').trim().toLowerCase();
			var visible = 0;
			rows.forEach(function (r) {
				var tags = (r.getAttribute('data-tags') || '').split(' ');
				var okTag = activeTag === 'all' || tags.indexOf(activeTag) >= 0;
				var okQ = !q || (r.getAttribute('data-search') || '').indexOf(q) >= 0;
				r.hidden = !(okTag && okQ);
				if (!r.hidden) visible += 1;
			});
			if (none) none.hidden = visible > 0;
		};
		chips.forEach(function (c) {
			c.addEventListener('click', function () {
				activeTag = c.getAttribute('data-tag');
				chips.forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
				apply();
			});
		});
		if (search) search.addEventListener('input', apply);
	}

	/* Photos: album filter + lightbox */
	var gallery = $('#gallery');
	if (gallery) {
		var figs = $$('.ph', gallery);
		var albums = $$('[data-album]');
		albums.forEach(function (c) {
			c.addEventListener('click', function () {
				var a = c.getAttribute('data-album');
				albums.forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
				figs.forEach(function (f) { f.hidden = !(a === 'all' || f.getAttribute('data-albums').split(' ').indexOf(a) >= 0); });
			});
		});

		var lb = $('#lightbox');
		var cur = 0;
		var visibleFigs = function () { return figs.filter(function (f) { return !f.hidden; }); };
		var show = function (fig) {
			var d = fig.dataset;
			$('#lb-img').src = d.full;
			$('#lb-img').alt = d.title || 'Photo';
			$('#lb-no').textContent = 'Capture ' + d.no;
			$('#lb-title').textContent = d.title || '';
			$('#lb-place').textContent = d.place || '—';
			$('#lb-date').textContent = d.date || '—';
			$('#lb-coords').textContent = d.coords || '—';
			var note = $('#lb-note');
			note.textContent = d.note || '';
			note.hidden = !d.note;
			var post = $('#lb-post');
			post.hidden = !d.post;
			if (d.post) post.href = d.post;
		};
		var openAt = function (fig) {
			var vis = visibleFigs();
			cur = vis.indexOf(fig);
			show(fig);
			lb.hidden = false;
			$('#lb-close').focus();
		};
		var step = function (n) {
			var vis = visibleFigs();
			if (!vis.length) return;
			cur = (cur + n + vis.length) % vis.length;
			show(vis[cur]);
		};
		var closeLb = function () { lb.hidden = true; };
		figs.forEach(function (f) {
			f.addEventListener('click', function () { openAt(f); });
			f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(f); } });
		});
		$('#lb-prev').addEventListener('click', function () { step(-1); });
		$('#lb-next').addEventListener('click', function () { step(1); });
		$('#lb-close').addEventListener('click', closeLb);
		lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
		document.addEventListener('keydown', function (e) {
			if (lb.hidden) return;
			if (e.key === 'Escape') closeLb();
			else if (e.key === 'ArrowLeft') step(-1);
			else if (e.key === 'ArrowRight') step(1);
		});
	}
})();
