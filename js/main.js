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
		audio.addEventListener("ended", function () { play(index + 1); });
		audio.addEventListener("error", function () { play(index + 1); });
		play(0);
		// para a música só quando o GMod fecha esta tela
		window.addEventListener("pagehide", stopMusic);
		window.addEventListener("unload", stopMusic);
	}
	function stopMusic() { if (audio) audio.pause(); }

	/* ---------- callbacks chamados pelo GMod ---------- */
	window.GameDetails = function (servername, serverurl, mapname) {
		var name = servername || CFG.fallbackServerName || "Cracker Games BR";
		document.title = name + " - Carregando";
		if (mapname) state.mapName = mapname;
	};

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

		// Fora do GMod (navegador comum) simula um download pra visualizar o design.
		if (!window.chrome || !window.chrome.webview) {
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
			window.GameDetails("Cracker Games BR | Sandbox #1", "", "gm_construct");
		}
	});
})();
