(function () {
	// Conversations are emailed here via FormSubmit (https://formsubmit.co).
	var NOTIFY_EMAIL = 'smeyyaeser@gmail.com';

	var root = document.getElementById('bot');
	var toggle = document.getElementById('bot-toggle');
	var panel = document.getElementById('bot-panel');
	var hint = document.getElementById('bot-hint');
	var log = document.getElementById('bot-log');
	var chips = document.getElementById('bot-chips');
	var form = document.getElementById('bot-form');
	var input = document.getElementById('bot-input');

	var answers = {
		hello: [
			"Hi! 👋 I'm Bit, Sümeyya's tiny assistant. I live in the corner of this site and I know a few things about her. Pick a question below or type your own.",
			"Hello again! What would you like to know?"
		],
		who: [
			"Sümeyya Eser Arslan is a <strong>mobile developer</strong> with 5+ years of experience in React Native. She builds iOS & Android apps end to end, from the first prototype to the App Store and Play Store. She's currently at <a href=\"https://inspiringteachers.org/\" target=\"_blank\" rel=\"noopener\">Inspiring Teachers</a>, a nonprofit helping teachers in low-resource classrooms across Africa, where she builds offline-first apps that keep working even without a connection."
		],
		build: [
			"Lately a lot of the stuff <em>around</em> the app: she built the E2E test infrastructure, the OTA update pipeline and AWS backends at Inspiring Teachers, and led performance optimization on the main app. She also loves apps that talk to real devices, like health gadgets, BLE sensors and smart home appliances."
		],
		projects: [
			"Some favorites: <strong>Rafaltın</strong> (a digital gold marketplace), <strong>Çerkezköy Health</strong> (duty pharmacies & medication reminders) and the <strong>Beebird</strong> smart home apps. <a href=\"/#missions\" data-nav>See all mission files →</a>"
		],
		experience: [
			"She's worked at Inspiring Teachers, Beebird (React Native / IoT) and Actimi (React Native / Java), plus research internships at TU Graz and Emoty. <a href=\"/#route\" data-nav>See the route →</a>"
		],
		education: [
			"A Master's in Computer Science from Yildiz Technical University, a Bachelor's in Medical Engineering from Biruni University (with an Erasmus semester in Slovakia), and she's currently studying Management Information Systems at İstanbul University. Yes, she likes learning. <a href=\"/#route\" data-nav>Details →</a>"
		],
		stack: [
			"Daily drivers: React Native, Expo and TypeScript. Cloud: AWS (Lambda, RDS Proxy, Cognito, S3/CloudFront). Testing & delivery: Maestro E2E, Codemagic, GitHub Actions, Hot Updater for OTA updates. Data: WatermelonDB, PostgreSQL. Monitoring: Sentry and PostHog. Plus Objective-C/Java for native modules and Node.js, NestJS, Spring and Docker on the backend."
		],
		contact: [
			"The fastest way is email: <a href=\"mailto:smeyyaeser@gmail.com\">smeyyaeser@gmail.com</a>. She's also on <a href=\"https://www.linkedin.com/in/s%C3%BCmeyya-eser-\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>. Tell her I said hi."
		],
		hire: [
			"Oh, you have a project? 👀 She's open to mobile app work, especially React Native, IoT and health apps. Drop her an email at <a href=\"mailto:smeyyaeser@gmail.com\">smeyyaeser@gmail.com</a> with a few lines about the idea."
		],
		ai: [
			"Honestly? No. I'm a blob with a very small brain and a list of answers. But I'm a very enthusiastic blob.",
			"Not an AI, just a well-prepared blob. 🫧"
		],
		secret: [
			"Secret: before writing apps she studied medical engineering and did neuroscience internships. That's why she's a little obsessed with health devices. 🤫",
			"Another secret: I blink every five seconds. I'm not tired, it's just a feature.",
			"Okay, last one: if you press ⌘K (or Ctrl+K) on this site, something useful happens. And those black bars in her file? Hover them."
		],
		journal: [
			"She keeps a journal about code, life and travels. <a href=\"/blog/\" data-nav>Open the journal →</a> There's also a photo archive: <a href=\"/photos/\" data-nav>field captures →</a>"
		],
		thanks: [
			"Anytime! 💙",
			"You're welcome. I'll be here, floating."
		],
		fallback: [
			"Hmm, that one is outside my tiny brain. 🫧 Try one of the questions below, or ask Sümeyya directly at <a href=\"mailto:smeyyaeser@gmail.com\">smeyyaeser@gmail.com</a>.",
			"I didn't quite catch that. I'm better with questions about her work, projects or how to reach her."
		]
	};

	var keywords = [
		['journal', /blog|journal|post|write|writing|photo|picture|günlük|yazı|fotoğraf|blog/i],
		['hire', /hire|freelance|job|work with|project idea|collab|offer|iş|teklif|çalış|proje(m| fikri)/i],
		['contact', /contact|email|e-mail|mail|reach|linkedin|iletişim|ulaş/i],
		['projects', /project|app|portfolio|built|rafalt|beebird|korkmaz|çerkez|proje|uygulama/i],
		['experience', /experience|work(ed)?|job|company|career|deneyim|tecrübe|şirket/i],
		['education', /educat|school|universit|degree|master|bachelor|study|eğitim|okul|üniversite/i],
		['stack', /stack|tech|language|react|typescript|java|node|tool|teknoloji|dil/i],
		['build', /build|do|special|skill|ble|bluetooth|iot|ne yap/i],
		['ai', /\bai\b|robot|bot|real|human|gpt|claude|yapay/i],
		['secret', /secret|fun|joke|sır|şaka|eğlen/i],
		['thanks', /thank|thx|cool|nice|great|teşekkür|sağol|süper/i],
		['who', /who|about|she|her|sümeyya|sumeyya|kim|hakkında/i],
		['hello', /^(hi|hey|hello|yo|merhaba|selam)\b/i]
	];

	var quick = [
		['who', 'Who is Sümeyya?'],
		['projects', 'Show me projects'],
		['build', 'What does she build?'],
		['stack', 'Tech stack'],
		['hire', 'I have a project'],
		['contact', 'How can I reach her?'],
		['journal', 'Journal & photos'],
		['secret', 'Tell me a secret 🤫'],
		['ai', 'Are you an AI?']
	];

	var used = {};
	var started = false;
	var transcript = [];
	var sentUpTo = 0;
	var busy = false;

	function pick(topic) {
		var list = answers[topic];
		var i = used[topic] || 0;
		used[topic] = i + 1;
		return list[i % list.length];
	}

	function addMessage(who, content, isHtml) {
		var el = document.createElement('div');
		el.className = 'msg ' + who;
		if (isHtml) el.innerHTML = content;
		else el.textContent = content;
		log.appendChild(el);
		log.scrollTop = log.scrollHeight;
		return el;
	}

	function botSay(topic, done) {
		busy = true;
		var typing = document.createElement('div');
		typing.className = 'msg bot typing';
		typing.innerHTML = '<i></i><i></i><i></i>';
		log.appendChild(typing);
		log.scrollTop = log.scrollHeight;

		var html = pick(topic);
		setTimeout(function () {
			typing.remove();
			addMessage('bot', html, true);
			transcript.push('Bit: ' + html.replace(/<[^>]+>/g, ''));
			busy = false;
			if (done) done();
		}, 500 + Math.min(html.length * 6, 900));
	}

	function ask(text, topic) {
		if (busy) return;
		addMessage('me', text);
		transcript.push('Visitor: ' + text);
		botSay(topic || classify(text));
	}

	function classify(text) {
		for (var i = 0; i < keywords.length; i++) {
			if (keywords[i][1].test(text)) return keywords[i][0];
		}
		return 'fallback';
	}

	function renderChips() {
		chips.innerHTML = '';
		quick.forEach(function (q) {
			var b = document.createElement('button');
			b.type = 'button';
			b.textContent = q[1];
			b.addEventListener('click', function () { ask(q[1], q[0]); });
			chips.appendChild(b);
		});
	}

	function open() {
		panel.hidden = false;
		hint.hidden = true;
		root.classList.add('open');
		toggle.setAttribute('aria-expanded', 'true');
		try { sessionStorage.setItem('bit-seen', '1'); } catch (e) {}
		if (!started) {
			started = true;
			renderChips();
			botSay('hello');
		}
		setTimeout(function () { input.focus(); }, 50);
	}

	function close() {
		panel.hidden = true;
		root.classList.remove('open');
		toggle.setAttribute('aria-expanded', 'false');
		notify();
	}

	// Emails only the new part of the conversation, and only if the visitor actually said something.
	function notify() {
		var part = transcript.slice(sentUpTo);
		var visitorSpoke = part.some(function (line) { return line.indexOf('Visitor: ') === 0; });
		if (!visitorSpoke) return;
		sentUpTo = transcript.length;

		var data = new URLSearchParams();
		data.append('_subject', 'Portfolio bot: someone chatted with Bit');
		data.append('_template', 'table');
		data.append('_captcha', 'false');
		data.append('Conversation', part.join('\n\n'));
		data.append('Page', location.href);
		data.append('Time', new Date().toString());
		data.append('Browser language', navigator.language || '');

		try {
			fetch('https://formsubmit.co/ajax/' + NOTIFY_EMAIL, {
				method: 'POST',
				body: data,
				mode: 'no-cors',
				keepalive: true
			}).catch(function () {});
		} catch (e) {}
	}

	toggle.addEventListener('click', function () {
		panel.hidden ? open() : close();
	});
	hint.addEventListener('click', open);
	document.getElementById('bot-close').addEventListener('click', close);

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var text = input.value.trim();
		if (!text || busy) return;
		input.value = '';
		ask(text);
	});

	log.addEventListener('click', function (e) {
		var link = e.target.closest('a[data-nav]');
		if (link && window.innerWidth < 860) close();
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !panel.hidden) close();
	});

	document.addEventListener('visibilitychange', function () {
		if (document.visibilityState === 'hidden') notify();
	});
	window.addEventListener('pagehide', notify);

	// Pupils follow the cursor
	document.addEventListener('pointermove', function (e) {
		document.querySelectorAll('#bot .eyes i').forEach(function (eye) {
			var r = eye.getBoundingClientRect();
			var dx = e.clientX - (r.left + r.width / 2);
			var dy = e.clientY - (r.top + r.height / 2);
			var d = Math.max(Math.hypot(dx, dy), 1);
			var max = r.width > 10 ? 3 : 1.5;
			eye.style.setProperty('--px', (dx / d) * max + 'px');
			eye.style.setProperty('--py', (dy / d) * max + 'px');
		});
	});

	// Say hi once per session
	var seen = false;
	try { seen = sessionStorage.getItem('bit-seen') === '1'; } catch (e) {}
	if (!seen) {
		setTimeout(function () {
			if (panel.hidden) hint.hidden = false;
		}, 3500);
		setTimeout(function () { hint.hidden = true; }, 13000);
	}
})();
