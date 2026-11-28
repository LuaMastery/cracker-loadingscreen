/*
 * Tela de carregamento da Cracker Games BR — versão minimalista.
 * O GMod chama estas funções globais (não renomear!):
 *   GameDetails, SetStatusChanged, SetFilesTotal, SetFilesNeeded, DownloadingFile
 */
(function () {
	"use strict";

	var CFG = window.CRACKER_CONFIG || {};
	var state = { filesTotal: 0, filesNeeded: 0 };
	var el = {};
	var bgIndex = 0;

	function $(id) { return document.getElementById(id); }

	/* ---------- fundo ---------- */
	function setupBackgrounds() {
		var list = CFG.backgrounds || [];
		var holder = $("bg-layers");
		if (!list.length) return;
		list.forEach(function (src, i) {
			var div = document.createElement("div");
			div.className = "bg-layer" + (i === 0 ? " active" : "");
			div.style.backgroundImage = "url('" + src + "')";
			holder.appendChild(div);
		});
		// reforço: o mesmo fundo direto no <body>, caso a camada não renderize
		document.body.style.backgroundImage = "url('" + list[0] + "')";
		document.body.style.backgroundSize = "cover";
		document.body.style.backgroundPosition = "center";
		if (list.length > 1) {
			setInterval(function () {
				var layers = holder.children;
				layers[bgIndex].classList.remove("active");
				bgIndex = (bgIndex + 1) % layers.length;
				layers[bgIndex].classList.add("active");
			}, CFG.backgroundIntervalMs || 12000);
		}
	}

	/* ---------- música (uma faixa fixa, em loop) ---------- */
	var audio = null;
	function setupMusic() {
		var music = CFG.music || {};
		var tracks = music.tracks || [];
		if (!tracks.length) return;
		var index = 0;
		audio = new Audio();
		audio.volume = typeof music.volume === "number" ? music.volume : 0.15;
		function play(i) {
			index = i % tracks.length;
			audio.src = tracks[index].file;
			audio.play().catch(function () {});
		}
		var shuffle = music.shuffle !== false && tracks.length > 1;
		function next() {
			if (!shuffle) return play(index + 1);
			var n;
			do { n = Math.floor(Math.random() * tracks.length); } while (n === index);
			play(n);
		}
		audio.addEventListener("ended", next);
		audio.addEventListener("error", next);
		// aleatório: a faixa que abre a tela também é sorteada
		play(shuffle ? Math.floor(Math.random() * tracks.length) : 0);
		// para a música só quando o GMod fecha esta tela
		window.addEventListener("pagehide", stopMusic);
		window.addEventListener("unload", stopMusic);
	}
	function stopMusic() { if (audio) audio.pause(); }

	/* ---------- callbacks chamados pelo GMod ---------- */
	window.GameDetails = function (servername, serverurl, mapname, maxplayers, steamid, gamemode) {
		var name = servername || CFG.fallbackServerName || "Cracker Games BR";
		document.title = name + " - Carregando";
		state.maxPlayers = maxplayers || state.maxPlayers;
		state.gamemode = gamemode || state.gamemode;
		if (mapname) state.mapName = mapname;
		renderHub();
		renderOnlineCount();
	};

	/* ---------- hub do mapa ---------- */
	var MAP_PREFIX = { gm: "Sandbox", rp: "Roleplay", ttt: "TTT", zs: "Zombie Survival", dr: "Death Run", ph: "Prop Hunt", cs: "Counter-Strike", de: "Counter-Strike", mu: "Murder", jb: "Jailbreak" };

	function renderHub() {
		var map = state.mapName || "";
		if (!$("map-name")) return; // GameDetails chegou antes da página montar; o boot chama de novo
		$("map-name").textContent = map || "...";
		if (!map) return;
		// cor do cubo: sempre a mesma para o mesmo mapa (hash do nome)
		var h = 0;
		for (var i = 0; i < map.length; i++) h = (h * 31 + map.charCodeAt(i)) % 360;
		$("map-cube").style.setProperty("--hue", String(h));
		document.documentElement.style.setProperty("--hue", String(h));

		var parts = [];
		var kind = MAP_PREFIX[map.split("_")[0].toLowerCase()];
		if (kind) parts.push(kind);
		if (state.gamemode && (!kind || state.gamemode.toLowerCase() !== kind.toLowerCase())) parts.push(state.gamemode);
		if (state.maxPlayers) parts.push(state.maxPlayers + " vagas");
		$("map-meta").textContent = parts.join(" • ");
	}

	/* ---------- jogadores online + equipe ---------- */
	// O servidor (cracker_loading_roster.lua) anexa na URL: &j=<hex>-<hex> (jogadores)
	// e &e=<hex>.<c>-... (equipe; c = s/a/m). Sem esses parâmetros, mostra aviso.
	var RANK_NAMES = { s: "Super Admin", a: "Admin", m: "Moderador" };

	function unhex(hex) {
		try {
			return decodeURIComponent(hex.replace(/(..)/g, "%$1"));
		} catch (e) {
			return "?";
		}
	}
	function parseList(str) {
		return str ? str.split("-").filter(Boolean) : [];
	}
	function getParam(name) {
		var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search);
		return m ? m[1] : null;
	}

	function setupPeople(demo) {
		var jRaw = demo ? demo.j : getParam("j");
		var eRaw = demo ? demo.e : getParam("e");
		state.hasRoster = jRaw !== null || eRaw !== null;
		state.players = parseList(jRaw).map(unhex);
		state.staff = parseList(eRaw).map(function (item) {
			var parts = item.split(".");
			return { name: unhex(parts[0]), code: parts[1] || "m" };
		});
		var order = { s: 0, a: 1, m: 2 };
		state.staff.sort(function (a, b) { return (a.code in order ? order[a.code] : 9) - (b.code in order ? order[b.code] : 9); });

		renderOnlineCount();
		fillList($("online-list"), state.players.map(function (n) { return { name: n }; }),
			state.hasRoster ? "Ninguém além de você por enquanto." : "Lista indisponível agora.");
		fillList($("staff-list"), state.staff,
			state.hasRoster ? "Nenhum da equipe online." : "Lista indisponível agora.");
		$("staff-count").textContent = state.hasRoster ? "(" + state.staff.length + ")" : "";
	}

	function renderOnlineCount() {
		if (!$("online-count")) return;
		if (!state.hasRoster) { $("online-count").textContent = ""; return; }
		var total = (state.players ? state.players.length : 0) + (state.staff ? state.staff.length : 0);
		// o servidor manda o total real (&n=) mesmo quando a lista de nomes foi cortada por tamanho
		var n = parseInt(getParam("n"), 10);
		if (n > total) total = n;
		$("online-count").textContent = "(" + total + (state.maxPlayers ? "/" + state.maxPlayers : "") + ")";
	}

	// Preenche a lista e, se não couber, duplica os itens e liga a rolagem automática
	// (o mouse não funciona na tela de carregamento).
	function fillList(ul, items, emptyMsg) {
		ul.innerHTML = "";
		ul.classList.remove("is-scrolling");
		ul.style.removeProperty("--dur");
		function build() {
			items.forEach(function (it) {
				var li = document.createElement("li");
				var nm = document.createElement("span");
				nm.className = "nm";
				nm.textContent = it.name;
				li.appendChild(nm);
				if (it.code) {
					var tag = document.createElement("span");
					tag.className = "tag tag--" + it.code;
					tag.textContent = RANK_NAMES[it.code] || "Equipe";
					li.appendChild(tag);
				}
				ul.appendChild(li);
			});
		}
		if (!items.length) {
			var li = document.createElement("li");
			li.className = "empty";
			li.textContent = emptyMsg;
			ul.appendChild(li);
			return;
		}
		build();
		requestAnimationFrame(function () {
			var box = ul.parentNode;
			if (ul.scrollHeight <= box.clientHeight + 2) return;
			build(); // 2ª cópia pra rolagem sem emenda
			ul.style.setProperty("--dur", Math.max(8, items.length * 2) + "s");
			ul.classList.add("is-scrolling");
		});
	}

	/* ---------- curiosidades ---------- */
	function setupFacts() {
		var facts = CFG.curiosities || [];
		var textEl = $("fact-text");
		var dots = $("fact-dots");
		if (!facts.length) { textEl.textContent = ""; return; }
		var i = Math.floor(Math.random() * facts.length);
		dots.innerHTML = facts.map(function () { return "<i></i>"; }).join("");
		function show() {
			textEl.textContent = facts[i];
			textEl.style.animation = "none";
			void textEl.offsetWidth; // reinicia a animação de entrada
			textEl.style.animation = "";
			for (var d = 0; d < dots.children.length; d++) dots.children[d].className = d === i ? "on" : "";
			i = (i + 1) % facts.length;
		}
		show();
		setInterval(show, CFG.curiosityIntervalMs || 9000);
	}

	/* ---------- partículas subindo ---------- */
	function setupParticles() {
		var holder = $("particles");
		for (var n = 0; n < 26; n++) {
			var p = document.createElement("i");
			p.className = "p";
			var size = 4 + Math.random() * 8;
			p.style.width = size + "px";
			p.style.height = size + "px";
			p.style.left = Math.random() * 100 + "%";
			p.style.animationDuration = 9 + Math.random() * 12 + "s";
			p.style.animationDelay = -Math.random() * 20 + "s";
			p.style.setProperty("--dx", (Math.random() * 8 - 4) + "vw");
			holder.appendChild(p);
		}
	}

	window.SetStatusChanged = function (status) {
		el.status.textContent = status || "";
	};

	window.SetFilesTotal = function (total) {
		state.filesTotal = total || 0;
		updateProgress();
	};

	window.SetFilesNeeded = function (needed) {
		state.filesNeeded = needed || 0;
		updateProgress();
	};

	window.DownloadingFile = function (fileName) {
		el.status.textContent = fileName ? fileName + "/baixando:" : "";
	};

	function updateProgress() {
		if (!state.filesTotal) {
			el.bar.style.width = "0%";
			el.label.textContent = "";
			el.pct.textContent = "0%";
			return;
		}
		var done = Math.max(0, state.filesTotal - state.filesNeeded);
		var pct = Math.max(0, Math.min(100, (done / state.filesTotal) * 100));
		el.bar.style.width = pct.toFixed(1) + "%";
		el.label.textContent = done + " / " + state.filesTotal + " arquivos";
		el.pct.textContent = Math.round(pct) + "%";
		updateEta(pct);
	}

	/* ---------- tempo estimado (projeta a velocidade real dos downloads) ---------- */
	var samples = [];
	function updateEta(pct) {
		var now = Date.now();
		samples.push({ time: now, needed: state.filesNeeded });
		if (samples.length > 8) samples.shift();

		if (pct >= 100) {
			el.eta.textContent = "Quase lá — entrando no servidor...";
			return;
		}
		var first = samples[0];
		var elapsed = (now - first.time) / 1000;
		var got = first.needed - state.filesNeeded;
		if (samples.length < 2 || elapsed < 1 || got <= 0) {
			el.eta.textContent = "Calculando tempo estimado...";
			return;
		}
		var etaSec = Math.ceil(state.filesNeeded / (got / elapsed));
		el.eta.textContent = "Tempo estimado: ~" + formatEta(etaSec);
	}
	function formatEta(s) {
		if (s < 5) return "poucos segundos";
		if (s < 60) return s + "s";
		var m = Math.floor(s / 60), r = s % 60;
		return m + "min" + (r > 0 ? " " + r + "s" : "");
	}

	/* ---------- boot ---------- */
	document.addEventListener("DOMContentLoaded", function () {
		el.status = $("status-text");
		el.bar = $("progress-bar");
		el.label = $("progress-label");
		el.pct = $("progress-pct");
		el.eta = $("eta-text");

		var logo = $("brand-logo");
		if (CFG.logoFile) {
			logo.src = CFG.logoFile;
			logo.hidden = false;
		}

		setupBackgrounds();
		setupMusic();
		setupFacts();
		setupParticles();

		// Modo demonstração (nomes e downloads de exemplo) SÓ em localhost ou com
		// ?demo=1 na URL. Dentro do GMod nunca: lá só aparecem dados reais.
		var inBrowser = /^(localhost|127\.0\.0\.1|\[::1\])?$/.test(window.location.hostname) || getParam("demo") === "1";
		var demoRoster = null;
		if (inBrowser && getParam("j") === null && getParam("e") === null) {
			// igual ao Lua: bytes UTF-8 em hexadecimal
			var hx = function (s) {
				return encodeURIComponent(s).replace(/%([0-9A-F]{2})|(.)/gi, function (m, h, c) {
					return h ? h.toLowerCase() : c.charCodeAt(0).toString(16);
				});
			};
			demoRoster = {
				e: [hx("Muguet") + ".s", hx("Arthur") + ".a", hx("Nico") + ".m"].join("-"),
				j: ["Biscoito", "Zé_do_Physgun", "Lari", "Xandão", "Pedrinho", "Kaká", "Mari", "Dudu"].map(hx).join("-"),
			};
		}
		setupPeople(demoRoster);
		renderHub();

		// Fora do GMod (navegador comum) simula um download pra visualizar o design.
		if (inBrowser) {
			var files = [
				"Random_mod", "maps/gm_construct.bsp", "materials/props/metal_wall01.vtf",
				"models/player/group01.mdl", "sound/ambient/wind_loop1.wav",
			];
			var needed = 40;
			window.SetFilesTotal(40);
			window.SetStatusChanged("Conectando ao servidor...");
			var demo = setInterval(function () {
				needed -= 3;
				window.SetFilesNeeded(Math.max(0, needed));
				window.DownloadingFile(files[Math.floor(Math.random() * files.length)]);
				if (needed <= 0) {
					clearInterval(demo);
					window.SetStatusChanged("Entrando no servidor...");
				}
			}, 400);
			window.GameDetails("Cracker Games BR | Sandbox #1", "", "gm_construct", 32, "", "sandbox");
		}
	});
})();
