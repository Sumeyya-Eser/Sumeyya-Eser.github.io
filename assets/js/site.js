(function () {
	var views = ['about', 'projects', 'experience', 'education', 'contact'];
	var body = document.body;

	function show(name) {
		if (views.indexOf(name) < 0) name = 'about';
		views.forEach(function (v) {
			document.getElementById('view-' + v).classList.toggle('active', v === name);
		});
		document.querySelectorAll('#nav a').forEach(function (a) {
			var on = a.dataset.view === name;
			a.classList.toggle('active', on);
			if (on && a.scrollIntoView && window.innerWidth <= 860) {
				a.scrollIntoView({ block: 'nearest', inline: 'center' });
			}
		});
		window.scrollTo({ top: 0, behavior: 'instant' });
	}

	function route() {
		show(location.hash.replace('#', ''));
	}

	window.addEventListener('hashchange', route);
	route();

	// Marquee: duplicate content for a seamless loop
	var track = document.getElementById('marquee-track');
	if (track) track.innerHTML += track.innerHTML;

	// Sidebar collapse
	document.getElementById('sidebar-toggle').addEventListener('click', function () {
		body.classList.toggle('collapsed');
	});

	// Cursor glow on cards
	document.addEventListener('pointermove', function (e) {
		var card = e.target.closest && e.target.closest('.card');
		if (!card) return;
		var r = card.getBoundingClientRect();
		card.style.setProperty('--mx', e.clientX - r.left + 'px');
		card.style.setProperty('--my', e.clientY - r.top + 'px');
	});

	// Quick navigate palette
	var isMac = /Mac|iPhone|iPad/.test(navigator.platform);
	document.getElementById('quick-kbd').textContent = isMac ? '⌘K' : 'Ctrl K';

	var palette = document.getElementById('palette');
	var input = document.getElementById('palette-search');
	var list = document.getElementById('palette-list');

	var items = [
		{ label: 'About', hint: 'Page', href: '#about' },
		{ label: 'Projects', hint: 'Page', href: '#projects' },
		{ label: 'Experience', hint: 'Page', href: '#experience' },
		{ label: 'Education', hint: 'Page', href: '#education' },
		{ label: 'Contact', hint: 'Page', href: '#contact' },
		{ label: 'GitHub', hint: 'Link', href: 'https://github.com/Sumeyya-Eser', ext: true },
		{ label: 'LinkedIn', hint: 'Link', href: 'https://www.linkedin.com/in/s%C3%BCmeyya-eser-', ext: true },
		{ label: 'Medium', hint: 'Link', href: 'https://medium.com/@smeyyaeser', ext: true },
		{ label: 'Instagram', hint: 'Link', href: 'https://www.instagram.com/smyya.eser', ext: true },
		{ label: 'Email me', hint: 'Link', href: 'mailto:smeyyaeser@gmail.com', ext: true }
	];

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
			li.innerHTML = '<span></span><small>' + item.hint + '</small>';
			li.firstChild.textContent = item.label;
			li.addEventListener('click', function () { go(item); });
			li.addEventListener('mousemove', function () {
				if (sel !== idx) { sel = idx; render(); }
			});
			list.appendChild(li);
		});
	}

	function go(item) {
		close();
		if (item.ext) window.open(item.href, item.href.indexOf('mailto:') === 0 ? '_self' : '_blank', 'noopener');
		else location.hash = item.href;
	}

	function open() {
		palette.hidden = false;
		input.value = '';
		sel = 0;
		render();
		input.focus();
	}

	function close() {
		palette.hidden = true;
	}

	document.getElementById('quick-open').addEventListener('click', open);
	palette.addEventListener('click', function (e) { if (e.target === palette) close(); });
	input.addEventListener('input', function () { sel = 0; render(); });

	document.addEventListener('keydown', function (e) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			palette.hidden ? open() : close();
			return;
		}
		if (palette.hidden) return;
		if (e.key === 'Escape') close();
		else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
		else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
		else if (e.key === 'Enter' && shown[sel]) go(shown[sel]);
	});
})();
