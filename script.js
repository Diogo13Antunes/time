document.addEventListener('DOMContentLoaded', () => {
	const countrySelect = document.getElementById("country-select");
	const clock = document.getElementById("clock");
	const date = document.getElementById("date");
	const ampm = document.getElementById("ampm");
	const tzOffset = document.getElementById("tz-offset");
	const ringFg = document.getElementById("seconds-ring-fg");
	const srTime = document.getElementById("sr-time");
	const languageSelect = document.getElementById("language-select");
	const formatToggle = document.getElementById("format-toggle");
	const fullscreenBtn = document.getElementById("fullscreen-btn");
	const fullscreenIcon = document.getElementById("fullscreen-icon");
	const controlsMenuBtn = document.getElementById("controls-menu-btn");
	const controlsPanel = document.getElementById("controls-panel");
	const controlsMenuIcon = document.getElementById("controls-menu-icon");
	const toast = document.getElementById("toast");
	const themeDots = document.querySelectorAll(".theme-dot[data-theme]");
	const themePicker = document.getElementById("theme-color-picker");
	const themePickerLabel = themePicker.closest(".theme-picker");

	/* ---------- Tabs ---------- */
	const tabBtns = document.querySelectorAll(".tab-btn");
	const tabPanels = document.querySelectorAll(".tab-panel");

	/* ---------- Alarm ---------- */
	const alarmTimeInput = document.getElementById("alarm-time-input");
	const alarmToggleBtn = document.getElementById("alarm-toggle-btn");
	const alarmIcon = document.getElementById("alarm-icon");
	const alarmStatus = document.getElementById("alarm-status");
	const alarmTestBtn = document.getElementById("alarm-test-btn");
	const alarmTimeDisplay = document.getElementById("alarm-time-display");

	/* ---------- Language UI ---------- */
	const tabClockBtn = document.getElementById("tab-clock-btn");
	const tabAlarmBtn = document.getElementById("tab-alarm-btn");
	const alarmLabel = document.getElementById("alarm-label");

	const LOCAL_OPTION_VALUE = "";
	const THEMES = ["ember", "cyan", "amber", "green"];
	const STRINGS = {
		"en-US": {
			fullscreenError: "Fullscreen unavailable",
			tabClock: "Clock",
			tabAlarm: "Alarm",
			alarmLabel: "Set alarm",
			alarmOff: "Off",
			alarmOn: "On",
			alarmToggleLabel: "Toggle alarm",
			alarmTestLabel: "Test sound",
		},
		"pt-PT": {
			fullscreenError: "Ecrã cheio indisponível",
			tabClock: "Relógio",
			tabAlarm: "Alarme",
			alarmLabel: "Definir alarme",
			alarmOff: "Desligado",
			alarmOn: "Ligado",
			alarmToggleLabel: "Ativar/desativar alarme",
			alarmTestLabel: "Testar som",
		},
		"pt-BR": {
			fullscreenError: "Tela cheia indisponível",
			tabClock: "Relógio",
			tabAlarm: "Alarme",
			alarmLabel: "Definir alarme",
			alarmOff: "Desligado",
			alarmOn: "Ligado",
			alarmToggleLabel: "Ativar/desativar alarme",
			alarmTestLabel: "Testar som",
		},
		"es-ES": {
			fullscreenError: "Pantalla completa no disponible",
			tabClock: "Reloj",
			tabAlarm: "Alarma",
			alarmLabel: "Configurar alarma",
			alarmOff: "Apagado",
			alarmOn: "Encendido",
			alarmToggleLabel: "Activar/desactivar alarma",
			alarmTestLabel: "Probar sonido",
		},
		"fr-FR": {
			fullscreenError: "Plein écran indisponible",
			tabClock: "Horloge",
			tabAlarm: "Alarme",
			alarmLabel: "Régler l'alarme",
			alarmOff: "Éteint",
			alarmOn: "Allumé",
			alarmToggleLabel: "Activer/désactiver l'alarme",
			alarmTestLabel: "Tester le son",
		},
		"de-DE": {
			fullscreenError: "Vollbildmodus nicht verfügbar",
			tabClock: "Uhr",
			tabAlarm: "Wecker",
			alarmLabel: "Wecker stellen",
			alarmOff: "Aus",
			alarmOn: "An",
			alarmToggleLabel: "Wecker ein/aus",
			alarmTestLabel: "Klang testen",
		},
	};

	let selectedTimezone = null;
	let selectedLanguage = "en-US";
	let is12hMode = false;
	let selectedTheme = "ember";
	let formatterCache = null;
	let formatterKey = "";
	let lastAnnouncedMinute = -1;
	let lastAnnouncedDay = "";
	let toastTimer = null;

	/* ---------- Alarm state ---------- */
	let alarmTime = null;
	let alarmEnabled = false;
	let alarmAudioCtx = null;

	/* ---------- storage helpers ---------- */

	function loadStoredValue(key, fallback) {
		try {
			const value = localStorage.getItem(key);
			return value === null ? fallback : value;
		} catch (e) {
			return fallback;
		}
	}

	function saveValue(key, value) {
		try {
			localStorage.setItem(key, String(value));
		} catch (e) {
			// storage unavailable — fail silently
		}
	}

	/* ---------- validation helpers ---------- */

	function isValidTimezone(tz) {
		if (!tz) return false;
		try {
			new Intl.DateTimeFormat("en-US", { timeZone: tz });
			return true;
		} catch (e) {
			return false;
		}
	}

	function isValidLocale(locale) {
		try {
			new Intl.DateTimeFormat(locale);
			return true;
		} catch (e) {
			return false;
		}
	}

	/* ---------- toast (non-blocking feedback) ---------- */

	function t(key) {
		const set = STRINGS[selectedLanguage] || STRINGS["en-US"];
		return set[key] || STRINGS["en-US"][key];
	}

	function showToast(message) {
		toast.textContent = message;
		toast.classList.add("show");
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
	}

	/* ---------- language UI ---------- */

	function updateLanguageUI() {
		const s = STRINGS[selectedLanguage] || STRINGS["en-US"];

		if (tabClockBtn) tabClockBtn.textContent = `🕐 ${s.tabClock}`;
		if (tabAlarmBtn) tabAlarmBtn.textContent = `⏰ ${s.tabAlarm}`;
		if (alarmLabel) alarmLabel.textContent = s.alarmLabel;

		const toggleBtn = document.getElementById("alarm-toggle-btn");
		const testBtn = document.getElementById("alarm-test-btn");
		const alarmStatus = document.getElementById("alarm-status");

		if (toggleBtn) {
			toggleBtn.setAttribute("aria-label", s.alarmToggleLabel);
			toggleBtn.setAttribute("title", alarmEnabled ? s.alarmOn : s.alarmOff);
		}
		if (testBtn) {
			testBtn.setAttribute("aria-label", s.alarmTestLabel);
			testBtn.setAttribute("title", s.alarmTestLabel);
		}
		if (alarmStatus) {
			alarmStatus.textContent = alarmEnabled ? s.alarmOn : s.alarmOff;
		}
	}

	/* ---------- populate selects ---------- */

	function populateSelect() {
		const localOption = document.createElement("option");
		localOption.value = LOCAL_OPTION_VALUE;
		localOption.textContent = "🌍 Local time";
		countrySelect.appendChild(localOption);

		timezones.forEach(({ country, timezone, flag }) => {
			const option = document.createElement("option");
			option.value = timezone;
			option.textContent = `${flag} ${country}`;
			countrySelect.appendChild(option);
		});
	}

	/* ---------- cached formatter (perf) ---------- */

	function getFormatter() {
		const key = `${selectedLanguage}|${selectedTimezone || "local"}|${is12hMode}`;
		if (formatterCache && formatterKey === key) {
			return formatterCache;
		}
		const options = {
			hour12: is12hMode,
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
			weekday: "long",
			year: "numeric",
			month: "long",
			day: "2-digit",
		};
		if (selectedTimezone) {
			options.timeZone = selectedTimezone;
		}
		formatterCache = new Intl.DateTimeFormat(selectedLanguage, options);
		formatterKey = key;
		return formatterCache;
	}

	/* ---------- UTC offset label ---------- */

	function getOffsetLabel() {
		try {
			const options = { timeZoneName: "shortOffset" };
			if (selectedTimezone) {
				options.timeZone = selectedTimezone;
			}
			const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(new Date());
			const tzName = parts.find((p) => p.type === "timeZoneName");
			return tzName ? tzName.value.replace("GMT", "UTC") : "";
		} catch (e) {
			return "";
		}
	}

	/* ---------- clock rendering ---------- */

	function updateClock() {
		const now = new Date();
		let parts;
		try {
			parts = getFormatter().formatToParts(now);
		} catch (e) {
			// Invalid stored timezone/locale — fall back to safe defaults
			selectedTimezone = LOCAL_OPTION_VALUE;
			selectedLanguage = "en-US";
			is12hMode = false;
			formatterCache = null;
			try {
				parts = getFormatter().formatToParts(now);
			} catch (e2) {
				return; // give up this tick; next tick retries
			}
		}

		const find = (type) => {
			const part = parts.find((p) => p.type === type);
			return part ? part.value : "";
		};

		const hour = find("hour");
		const minute = find("minute");
		const second = find("second");
		const dayPeriod = find("dayPeriod");
		const dayOfWeek = find("weekday");
		const day = find("day");
		const month = find("month");
		const year = find("year");

		const time = `${hour}:${minute}:${second}`;
		clock.textContent = time;
		date.textContent = `${dayOfWeek} ${day} ${month} ${year}`;

		// AM/PM chip only in 12h mode
		if (is12hMode && dayPeriod) {
			ampm.textContent = dayPeriod;
			ampm.hidden = false;
		} else {
			ampm.hidden = true;
		}

		// Timezone offset label
		tzOffset.textContent = getOffsetLabel();

		// Seconds progress ring
		if (ringFg) {
			const secs = now.getSeconds() + now.getMilliseconds() / 1000;
			ringFg.style.strokeDashoffset = String(100 - (secs / 60) * 100);
		}

		// Live tab title
		document.title = `${time}${is12hMode && dayPeriod ? " " + dayPeriod : ""} · Time`;

		// Screen-reader announcement (once per minute)
		const minuteKey = now.getHours() * 60 + now.getMinutes();
		if (minuteKey !== lastAnnouncedMinute) {
			lastAnnouncedMinute = minuteKey;
			srTime.textContent = `Time is ${hour} ${minute}`;
		}

		// Screen-reader announcement on day change
		const dayKey = `${now.getDate()}-${now.getMonth()}-${now.getFullYear()}`;
		if (dayKey !== lastAnnouncedDay) {
			lastAnnouncedDay = dayKey;
			srTime.textContent = `${dayOfWeek}, ${day} ${month} ${year}. Time is ${hour} ${minute}`;
		}
	}

	/* ---------- drift-free loop ---------- */

	function startClock() {
		function update() {
			updateClock();
			checkAlarm();
			// Align next tick to the next full second to avoid drift
			const now = new Date();
			const delay = 1000 - now.getMilliseconds();
			setTimeout(update, delay);
		}
		update();
	}

	/* ---------- Tab switching ---------- */

	function switchTab(tabId) {
		tabBtns.forEach((btn) => {
			const isActive = btn.dataset.tab === tabId;
			btn.classList.toggle("active", isActive);
			btn.setAttribute("aria-pressed", String(isActive));
		});
		tabPanels.forEach((panel) => {
			const isActive = panel.id === `tab-${tabId}`;
			panel.classList.toggle("active", isActive);
			panel.setAttribute("aria-hidden", String(!isActive));
		});
	}

	/* ---------- Alarm ---------- */

	function initAlarm() {
		const now = new Date();
		const nowHH = String(now.getHours()).padStart(2, "0");
		const nowMM = String(now.getMinutes()).padStart(2, "0");
		alarmTimeInput.min = `${nowHH}:${nowMM}`;

		const storedTime = loadStoredValue("alarmTime", null);
		const storedEnabled = loadStoredValue("alarmEnabled", "false") === "true";

		if (storedTime) {
			alarmTime = storedTime;
			alarmTimeInput.value = storedTime;
			alarmTimeDisplay.textContent = storedTime.substring(0, 5);
		}
		alarmEnabled = storedEnabled;
		renderAlarmUI();
	}

	function saveAlarm() {
		saveValue("alarmTime", alarmTime);
		saveValue("alarmEnabled", alarmEnabled ? "true" : "false");
	}

	function renderAlarmUI() {
		alarmToggleBtn.setAttribute("aria-pressed", String(alarmEnabled));
		alarmToggleBtn.setAttribute("title", alarmEnabled ? "Alarme ligado" : "Alarme desligado");
		alarmIcon.className = alarmEnabled ? "bi bi-alarm-fill" : "bi bi-alarm";
		alarmStatus.textContent = alarmEnabled ? "Ligado" : "Desligado";
		alarmStatus.className = `alarm-status ${alarmEnabled ? "alarm-active" : "alarm-inactive"}`;

		if (alarmEnabled && alarmTime) {
			alarmToggleBtn.style.background = `var(--accent-faint)`;
			alarmToggleBtn.style.borderColor = `var(--accent-soft)`;
			alarmToggleBtn.style.boxShadow = `0 0 1.2rem var(--accent-faint)`;
		} else {
			alarmToggleBtn.style.background = "";
			alarmToggleBtn.style.borderColor = "";
			alarmToggleBtn.style.boxShadow = "";
		}
	}

	function setAlarmTime() {
		const val = alarmTimeInput.value;
		if (!val) return;

		const now = new Date();
		const nowHH = String(now.getHours()).padStart(2, "0");
		const nowMM = String(now.getMinutes()).padStart(2, "0");
		const nowTime = `${nowHH}:${nowMM}`;

		if (val <= nowTime) {
			alarmTimeInput.value = "";
			showToast("Escolha uma hora futura");
			return;
		}

		alarmTime = val;
		alarmTimeDisplay.textContent = val.substring(0, 5);
		saveAlarm();
		renderAlarmUI();
		showToast("Alarme definido");
	}

	function toggleAlarm() {
		alarmEnabled = !alarmEnabled;
		if (!alarmEnabled) {
			stopAlarmSound();
		}
		saveAlarm();
		renderAlarmUI();
		showToast(alarmEnabled ? "Alarme ativado" : "Alarme desativado");
	}

	function checkAlarm() {
		if (!alarmEnabled || !alarmTime) return;

		const now = new Date();
		const nowHH = String(now.getHours()).padStart(2, "0");
		const nowMM = String(now.getMinutes()).padStart(2, "0");
		const nowTime = `${nowHH}:${nowMM}`;

		if (nowTime > alarmTime) {
			// Hora do alarme já passou — desativar
			alarmEnabled = false;
			saveAlarm();
			renderAlarmUI();
			return;
		}

		if (nowTime === alarmTime) {
			triggerAlarm();
			// Desativar após disparar para não tocar repetidamente no mesmo minuto
			alarmEnabled = false;
			saveAlarm();
			renderAlarmUI();
		}
	}

	function triggerAlarm() {
		showToast("⏰ Alarme!");
		playAlarmSound();

		// Visual flash on document
		document.body.classList.add("alarm-flash");
		setTimeout(() => document.body.classList.remove("alarm-flash"), 600);
	}

	function playAlarmSound() {
		try {
			alarmAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
			const now = alarmAudioCtx.currentTime;
			const beep = (freq, time, duration) => {
				const osc = alarmAudioCtx.createOscillator();
				const gain = alarmAudioCtx.createGain();
				osc.type = "square";
				osc.frequency.value = freq;
				gain.gain.setValueAtTime(0.1, time);
				gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
				osc.connect(gain);
				gain.connect(alarmAudioCtx.destination);
				osc.start(time);
				osc.stop(time + duration);
			};
			// Triple beep pattern
			beep(880, now, 0.2);
			beep(880, now + 0.3, 0.2);
			beep(1046, now + 0.6, 0.4);
		} catch (e) {
			// Audio context not allowed — silent fail
		}
	}

	function stopAlarmSound() {
		if (alarmAudioCtx) {
			try { alarmAudioCtx.close(); } catch (e) {}
			alarmAudioCtx = null;
		}
	}

	/* ---------- handlers ---------- */

	function handleTimezoneChange(timezone) {
		selectedTimezone = timezone;
		saveValue("selectedTimezone", timezone);
	}

	function handleLanguageChange(language) {
		selectedLanguage = language;
		saveValue("selectedLanguage", language);
		document.documentElement.lang = language;
		formatterCache = null;
		updateClock();
		updateLanguageUI();
	}

	function handleFormatToggle() {
		is12hMode = !is12hMode;
		formatToggle.textContent = is12hMode ? "12h" : "24h";
		formatterCache = null;
		updateClock();
		saveValue("use12h", is12hMode ? "true" : "false");
	}

	const CUSTOM_VARS = ["--accent", "--accent-soft", "--accent-faint", "--accent-glow-1", "--accent-glow-2", "--accent-glow-3", "--ember-bg"];

	function hexToRgb(hex) {
		const clean = hex.replace("#", "");
		const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
		return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
	}

	function isValidHex(hex) {
		return typeof hex === "string" && /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex);
	}

	/* ---------- contrast helper (a11y) ---------- */

	function getContrastColor(hex) {
		const [r, g, b] = hexToRgb(hex);
		const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
		return luminance > 0.5 ? "#050505" : "#f5f5f5";
	}

	function applyCustomColor(hex) {
		if (!isValidHex(hex)) return;
		const [r, g, b] = hexToRgb(hex);
		const root = document.documentElement;
		root.setAttribute("data-theme", "custom");
		root.style.setProperty("--accent", hex);
		root.style.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.5)`);
		root.style.setProperty("--accent-faint", `rgba(${r}, ${g}, ${b}, 0.16)`);
		root.style.setProperty("--accent-glow-1", `rgba(${r}, ${g}, ${b}, 0.5)`);
		root.style.setProperty("--accent-glow-2", `rgba(${r}, ${g}, ${b}, 0.35)`);
		root.style.setProperty("--accent-glow-3", `rgba(${r}, ${g}, ${b}, 0.25)`);
		root.style.setProperty("--ember-bg", `rgba(${r}, ${g}, ${b}, 0.28)`);
		root.style.setProperty("--accent-text", getContrastColor(hex));
		themeDots.forEach((dot) => dot.classList.remove("active"));
		themePickerLabel.classList.add("active");
		themePicker.value = hex;
		selectedTheme = "custom";
		saveValue("theme", "custom");
		saveValue("customColor", hex);
	}

	function applyTheme(theme) {
		const root = document.documentElement;
		if (theme !== "custom") {
			CUSTOM_VARS.forEach((v) => root.style.removeProperty(v));
			root.style.removeProperty("--accent-text");
			themePickerLabel.classList.remove("active");
		}
		selectedTheme = theme;
		root.setAttribute("data-theme", theme);
		themeDots.forEach((dot) => dot.classList.toggle("active", dot.dataset.theme === theme));
		saveValue("theme", theme);
	}

	function toggleFullscreen() {
		const docEl = document.documentElement;
		try {
			const isFullscreen = !!(document.fullscreenElement || document.webkitIsFullScreen);
			if (!isFullscreen) {
				if (docEl.requestFullscreen) {
					docEl.requestFullscreen().catch(() => showToast(t("fullscreenError")));
				} else if (docEl.webkitRequestFullscreen) {
					docEl.webkitRequestFullscreen();
				} else {
					showToast(t("fullscreenError"));
				}
			} else {
				if (document.exitFullscreen) {
					document.exitFullscreen().catch(() => {});
				} else if (document.webkitExitFullscreen) {
					document.webkitExitFullscreen();
				}
			}
		} catch (e) {
			showToast(t("fullscreenError"));
		}
	}

	function onFullscreenChange() {
		const isFullscreen = !!(document.fullscreenElement || document.webkitIsFullScreen);
		fullscreenIcon.className = isFullscreen ? "bi bi-fullscreen-exit" : "bi bi-fullscreen";
	}

	function closePanel() {
		controlsPanel.classList.remove("open");
		controlsMenuBtn.setAttribute("aria-expanded", "false");
		controlsMenuIcon.className = "bi bi-sliders";
	}

	/* ---------- init from storage (validated) ---------- */

	const storedTz = loadStoredValue("selectedTimezone", LOCAL_OPTION_VALUE);
	selectedTimezone = (storedTz === LOCAL_OPTION_VALUE || isValidTimezone(storedTz)) ? storedTz : LOCAL_OPTION_VALUE;

	const storedLang = loadStoredValue("selectedLanguage", "en-US");
	selectedLanguage = isValidLocale(storedLang) ? storedLang : "en-US";

	is12hMode = loadStoredValue("use12h", "false") === "true";

	const storedTheme = loadStoredValue("theme", "ember");
	const storedColor = loadStoredValue("customColor", "");

	populateSelect();
	countrySelect.value = selectedTimezone;
	languageSelect.value = selectedLanguage;
	formatToggle.textContent = is12hMode ? "12h" : "24h";
	document.documentElement.lang = selectedLanguage;
	if (storedTheme === "custom" && isValidHex(storedColor)) {
		applyCustomColor(storedColor);
	} else {
		applyTheme(THEMES.includes(storedTheme) ? storedTheme : "ember");
	}

	startClock();
	initAlarm();

	/* ---------- event listeners ---------- */

	countrySelect.addEventListener("change", (e) => {
		handleTimezoneChange(e.target.value);
		closePanel();
	});

	languageSelect.addEventListener("change", (e) => {
		handleLanguageChange(e.target.value);
		closePanel();
	});

	formatToggle.addEventListener("click", () => {
		handleFormatToggle();
		closePanel();
	});

	fullscreenBtn.addEventListener("click", toggleFullscreen);

	document.addEventListener("fullscreenchange", onFullscreenChange);
	document.addEventListener("webkitfullscreenchange", onFullscreenChange);

	controlsMenuBtn.addEventListener("click", () => {
		const open = controlsPanel.classList.toggle("open");
		controlsMenuBtn.setAttribute("aria-expanded", String(open));
		controlsMenuIcon.className = open ? "bi bi-x-lg" : "bi bi-sliders";
	});

	themeDots.forEach((dot) => {
		dot.addEventListener("click", () => applyTheme(dot.dataset.theme));
	});

	themePicker.addEventListener("input", (e) => applyCustomColor(e.target.value));

	// Tab switching
	tabBtns.forEach((btn) => {
		btn.addEventListener("click", () => switchTab(btn.dataset.tab));
	});

	// Alarm controls
	alarmTimeInput.addEventListener("change", setAlarmTime);
	alarmToggleBtn.addEventListener("click", toggleAlarm);
	alarmTestBtn.addEventListener("click", playAlarmSound);

	// Keyboard shortcuts: F = fullscreen, T = 12h/24h
	document.addEventListener("keydown", (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.target && e.target.closest && e.target.closest("input, select, textarea")) return;
		if (e.key === "f" || e.key === "F") {
			e.preventDefault();
			toggleFullscreen();
		} else if (e.key === "t" || e.key === "T") {
			e.preventDefault();
			handleFormatToggle();
		}
	});

	// Sync preferences across open tabs
	window.addEventListener("storage", (e) => {
		if (e.key === "selectedTimezone" && e.newValue !== null) {
			selectedTimezone = e.newValue;
			countrySelect.value = e.newValue;
		}
		if (e.key === "selectedLanguage" && e.newValue) {
			selectedLanguage = e.newValue;
			languageSelect.value = e.newValue;
			document.documentElement.lang = e.newValue;
			updateLanguageUI();
		}
		if (e.key === "use12h") {
			is12hMode = e.newValue === "true";
			formatToggle.textContent = is12hMode ? "12h" : "24h";
		}
		if (e.key === "theme" && e.newValue) {
			if (e.newValue === "custom") {
				const color = loadStoredValue("customColor", "");
				if (isValidHex(color)) {
					applyCustomColor(color);
				} else {
					applyTheme("ember");
				}
			} else {
				applyTheme(e.newValue);
			}
		}
		formatterCache = null;
		updateClock();
	});
});