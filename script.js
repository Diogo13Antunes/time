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
	const alarmToggleBtn = document.getElementById("alarm-toggle-btn");
	const alarmIcon = document.getElementById("alarm-icon");
	const alarmStatus = document.getElementById("alarm-status");
	const alarmTestBtn = document.getElementById("alarm-test-btn");
	const alarmTimeDisplay = document.getElementById("alarm-time-display");

	/* ---------- Timer ---------- */
	const tabTimerBtn = document.getElementById("tab-timer-btn");
	const timerDisplay = document.getElementById("timer-display");
	const timerStartBtn = document.getElementById("timer-start-btn");
	const timerPauseBtn = document.getElementById("timer-pause-btn");
	const timerResetBtn = document.getElementById("timer-reset-btn");
	const timerStatus = document.getElementById("timer-status");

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
			tabTimer: "Timer",
			alarmLabel: "Set alarm",
			alarmOff: "Off",
			alarmOn: "On",
			alarmToggleLabel: "Toggle alarm",
			alarmTestLabel: "Test sound",
			timerStart: "Start",
			timerPause: "Pause",
			timerReset: "Reset",
			timerReady: "Ready",
			timerRunning: "Running",
			timerPaused: "Paused",
			timerFinished: "Finished",
		},
		"pt-PT": {
			fullscreenError: "Ecrã cheio indisponível",
			tabClock: "Relógio",
			tabAlarm: "Alarme",
			tabTimer: "Temporizador",
			alarmLabel: "Definir alarme",
			alarmOff: "Desligado",
			alarmOn: "Ligado",
			alarmToggleLabel: "Ativar/desativar alarme",
			alarmTestLabel: "Testar som",
			timerStart: "Iniciar",
			timerPause: "Pausar",
			timerReset: "Reiniciar",
			timerReady: "Pronto",
			timerRunning: "A correr",
			timerPaused: "Pausado",
			timerFinished: "Terminado",
		},
		"pt-BR": {
			fullscreenError: "Tela cheia indisponível",
			tabClock: "Relógio",
			tabAlarm: "Alarme",
			tabTimer: "Temporizador",
			alarmLabel: "Definir alarme",
			alarmOff: "Desligado",
			alarmOn: "Ligado",
			alarmToggleLabel: "Ativar/desativar alarme",
			alarmTestLabel: "Testar som",
			timerStart: "Iniciar",
			timerPause: "Pausar",
			timerReset: "Reiniciar",
			timerReady: "Pronto",
			timerRunning: "Rodando",
			timerPaused: "Pausado",
			timerFinished: "Finalizado",
		},
		"es-ES": {
			fullscreenError: "Pantalla completa no disponible",
			tabClock: "Reloj",
			tabAlarm: "Alarma",
			tabTimer: "Temporizador",
			alarmLabel: "Configurar alarma",
			alarmOff: "Apagado",
			alarmOn: "Encendido",
			alarmToggleLabel: "Activar/desactivar alarma",
			alarmTestLabel: "Probar sonido",
			timerStart: "Iniciar",
			timerPause: "Pausar",
			timerReset: "Reiniciar",
			timerReady: "Listo",
			timerRunning: "Ejecutándose",
			timerPaused: "Pausado",
			timerFinished: "Finalizado",
		},
		"fr-FR": {
			fullscreenError: "Plein écran indisponible",
			tabClock: "Horloge",
			tabAlarm: "Alarme",
			tabTimer: "Minuteur",
			alarmLabel: "Régler l'alarme",
			alarmOff: "Éteint",
			alarmOn: "Allumé",
			alarmToggleLabel: "Activer/désactiver l'alarme",
			alarmTestLabel: "Tester le son",
			timerStart: "Démarrer",
			timerPause: "Mettre en pause",
			timerReset: "Réinitialiser",
			timerReady: "Prêt",
			timerRunning: "En cours",
			timerPaused: "En pause",
			timerFinished: "Terminé",
		},
		"de-DE": {
			fullscreenError: "Vollbildmodus nicht verfügbar",
			tabClock: "Uhr",
			tabAlarm: "Wecker",
			tabTimer: "Timer",
			alarmLabel: "Wecker stellen",
			alarmOff: "Aus",
			alarmOn: "An",
			alarmToggleLabel: "Wecker ein/aus",
			alarmTestLabel: "Klang testen",
			timerStart: "Start",
			timerPause: "Pause",
			timerReset: "Zurücksetzen",
			timerReady: "Bereit",
			timerRunning: "Läuft",
			timerPaused: "Pausiert",
			timerFinished: "Fertig",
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
		if (tabTimerBtn) tabTimerBtn.textContent = `⏱️ ${s.tabTimer}`;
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

		if (timerStartBtn) timerStartBtn.textContent = s.timerStart;
		if (timerPauseBtn) timerPauseBtn.textContent = s.timerPause;
		if (timerResetBtn) timerResetBtn.textContent = s.timerReset;
		if (timerStatus) {
			if (timerRunning) setTimerStatus(s.timerRunning, "timer-running");
			else if (timerTime > 0 && !timerRunning) setTimerStatus(s.timerPaused, "timer-paused");
			else setTimerStatus(s.timerReady, "timer-ready");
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
		// Cancelar edição do timer e alarme ao mudar de aba
		if (timerEditing) {
			timerEditing = false;
			timerDisplay.classList.remove("timer-editing");
			timerDisplay._fieldEls = null;
			timerDisplay.textContent = formatTimer(timerTime);
		}
		if (alarmEditing) {
			alarmEditing = false;
			alarmTimeDisplay.classList.remove("timer-editing");
			alarmTimeDisplay._fieldEls = null;
			alarmTimeDisplay.textContent = formatAlarmDisplay(alarmTime);
			if (alarmToggleBtn) alarmToggleBtn.disabled = false;
			if (alarmTestBtn) alarmTestBtn.disabled = false;
		}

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
		const storedTime = loadStoredValue("alarmTime", null);
		const storedEnabled = loadStoredValue("alarmEnabled", "false") === "true";

		if (storedTime) {
			alarmTime = storedTime;
			alarmTimeDisplay.textContent = formatAlarmDisplay(storedTime);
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

	/* ---------- Timer state ---------- */

	let timerTime = 0;
	let timerInterval = null;
	let timerRunning = false;

	function formatTimer(seconds) {
		const h = Math.floor(seconds / 3600);
		const m = Math.floor((seconds % 3600) / 60);
		const s = seconds % 60;
		return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	}

	function updateTimerDisplay() {
		if (timerEditing) return;
		if (timerDisplay) timerDisplay.textContent = formatTimer(timerTime);
	}

	function setTimerStatus(text, className) {
		if (!timerStatus) return;
		timerStatus.textContent = text;
		timerStatus.className = `timer-status ${className}`;
	}

	function startTimer() {
		if (timerRunning || timerEditing) return;

		if (timerTime <= 0) {
			showToast("Define um tempo maior que zero");
			return;
		}

		timerRunning = true;
		if (timerStartBtn) timerStartBtn.disabled = true;
		if (timerPauseBtn) timerPauseBtn.disabled = false;
		setTimerStatus(t("timerRunning"), "timer-running");
		saveTimerState();

		timerInterval = setInterval(() => {
			timerTime--;
			updateTimerDisplay();
			saveTimerState();

			if (timerTime <= 0) {
				clearInterval(timerInterval);
				timerInterval = null;
				timerRunning = false;
				if (timerStartBtn) timerStartBtn.disabled = false;
				if (timerPauseBtn) timerPauseBtn.disabled = true;
				setTimerStatus(t("timerFinished"), "timer-finished");
				triggerTimerAlarm();
			}
		}, 1000);
	}

	function pauseTimer() {
		if (!timerRunning || timerEditing) return;

		clearInterval(timerInterval);
		timerInterval = null;
		timerRunning = false;
		if (timerStartBtn) timerStartBtn.disabled = false;
		if (timerPauseBtn) timerPauseBtn.disabled = true;
		setTimerStatus(t("timerPaused"), "timer-paused");
		saveTimerState();
	}

	function resetTimer() {
		if (timerEditing) return;

		clearInterval(timerInterval);
		timerInterval = null;
		timerRunning = false;
		timerTime = 0;
		updateTimerDisplay();
		if (timerStartBtn) timerStartBtn.disabled = false;
		if (timerPauseBtn) timerPauseBtn.disabled = true;
		setTimerStatus(t("timerReady"), "timer-ready");
		saveTimerState();
	}

	function saveTimerState() {
		saveValue("timerTime", timerTime);
		saveValue("timerRunning", timerRunning ? "true" : "false");
	}

	function loadTimerState() {
		const stored = loadStoredValue("timerTime", null);
		const storedRunning = loadStoredValue("timerRunning", "false") === "true";

		if (stored !== null) {
			timerTime = parseInt(stored, 10);
			updateTimerDisplay();
			if (storedRunning && timerTime > 0) {
				startTimer();
			}
		}
	}

	function triggerTimerAlarm() {
		showToast("⏱️ Timer finished!");
		playAlarmSound();

		document.body.classList.add("alarm-flash");
		setTimeout(() => document.body.classList.remove("alarm-flash"), 600);
	}

	/* ---------- Timer inline edit ---------- */

	let timerEditing = false;
	let timerEditField = 0; // 0 = hours, 1 = minutes, 2 = seconds

	function getTimerFields() {
		const h = Math.floor(timerTime / 3600) % 24;
		const m = Math.floor((timerTime % 3600) / 60);
		const s = timerTime % 60;
		return [h, m, s];
	}

	function setTimerFromFields(fields) {
		timerTime = fields[0] * 3600 + fields[1] * 60 + fields[2];
	}

	function clampField(value, max) {
		return ((value % max) + max) % max;
	}

	function enterTimerEdit() {
		if (timerEditing || timerRunning) return;
		timerEditing = true;
		timerEditField = 0;
		timerDisplay.classList.add("timer-editing");

		if (timerStartBtn) timerStartBtn.disabled = true;
		if (timerPauseBtn) timerPauseBtn.disabled = true;
		if (timerResetBtn) timerResetBtn.disabled = true;

		renderTimerEditFields();
	}

	function renderTimerEditFields() {
		const values = getTimerFields().map((v) => String(v).padStart(2, "0"));

		if (!timerDisplay._fieldEls) {
			timerDisplay.textContent = "";
			const fieldEls = [];
			values.forEach((val, idx) => {
				const span = document.createElement("span");
				span.className = `timer-edit-field${idx === timerEditField ? " active" : ""}`;
				span.dataset.field = String(idx);
				span.textContent = val;
				span.tabIndex = 0;
				timerDisplay.appendChild(span);
				if (idx < 2) {
					const sep = document.createElement("span");
					sep.className = "timer-edit-sep";
					sep.textContent = ":";
					timerDisplay.appendChild(sep);
				}
				fieldEls.push(span);
			});
			timerDisplay._fieldEls = fieldEls;
		} else {
			timerDisplay._fieldEls.forEach((el, idx) => {
				el.textContent = values[idx];
				el.classList.toggle("active", idx === timerEditField);
			});
		}

		if (timerDisplay._fieldEls[timerEditField]) {
			timerDisplay._fieldEls[timerEditField].focus();
		}
	}

	function handleTimerEditKeydown(e) {
		if (!timerEditing) return;

		if (e.key === "ArrowRight" || (e.key === "Tab" && !e.shiftKey)) {
			e.preventDefault();
			timerEditField = (timerEditField + 1) % 3;
			renderTimerEditFields();
		} else if (e.key === "ArrowLeft" || (e.key === "Tab" && e.shiftKey)) {
			e.preventDefault();
			timerEditField = (timerEditField - 1 + 3) % 3;
			renderTimerEditFields();
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			const fields = getTimerFields();
			const max = timerEditField === 0 ? 24 : 60;
			fields[timerEditField] = clampField(fields[timerEditField] + 1, max);
			setTimerFromFields(fields);
			renderTimerEditFields();
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			const fields = getTimerFields();
			const max = timerEditField === 0 ? 24 : 60;
			fields[timerEditField] = clampField(fields[timerEditField] - 1, max);
			setTimerFromFields(fields);
			renderTimerEditFields();
		} else if (e.key === "Enter") {
			e.preventDefault();
			exitTimerEdit(true);
		} else if (e.key === "Escape") {
			e.preventDefault();
			exitTimerEdit(false);
		}
	}

	function exitTimerEdit(confirm) {
		timerEditing = false;
		timerDisplay.classList.remove("timer-editing");
		timerDisplay._fieldEls = null;
		timerDisplay.textContent = formatTimer(timerTime);

		if (timerStartBtn) timerStartBtn.disabled = timerRunning;
		if (timerPauseBtn) timerPauseBtn.disabled = !timerRunning;
		if (timerResetBtn) timerResetBtn.disabled = false;

		if (confirm) {
			saveTimerState();
			showToast("Timer definido");
		}
	}

	/* ---------- Alarm inline edit ---------- */

	let alarmEditing = false;
	let alarmEditField = 0; // 0 = hours, 1 = minutes, 2 = period (12h only)

	function getAlarmFields() {
		if (!alarmTime) return is12hMode ? [12, 0, "AM"] : [0, 0];
		const parts = alarmTime.split(":");
		const h24 = parseInt(parts[0], 10);
		const m = parseInt(parts[1], 10);

		if (is12hMode) {
			let h12 = h24 % 12;
			if (h12 === 0) h12 = 12;
			const period = h24 < 12 ? "AM" : "PM";
			return [h12, m, period];
		}
		return [h24, m];
	}

	function formatAlarmDisplay(time24h) {
		if (!time24h) return "--:--";
		const parts = time24h.split(":");
		const h24 = parseInt(parts[0], 10);
		const m = parseInt(parts[1], 10);

		if (is12hMode) {
			let h12 = h24 % 12;
			if (h12 === 0) h12 = 12;
			const period = h24 < 12 ? "AM" : "PM";
			return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
		}
		return `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	}

	function setAlarmFromFields(fields) {
		if (is12hMode) {
			const h = fields[0];
			const m = fields[1];
			const period = fields[2];
			let h24 = h === 12 ? (period === "PM" ? 12 : 0) : (period === "PM" ? h + 12 : h);
			alarmTime = `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
		} else {
			alarmTime = `${String(fields[0]).padStart(2, "0")}:${String(fields[1]).padStart(2, "0")}`;
		}
	}

	function clampAlarmField(value, max) {
		return ((value % max) + max) % max;
	}

	function enterAlarmEdit() {
		if (alarmEditing) return;
		alarmEditing = true;
		alarmEditField = 0;
		alarmTimeDisplay.classList.add("timer-editing");

		if (alarmToggleBtn) alarmToggleBtn.disabled = true;
		if (alarmTestBtn) alarmTestBtn.disabled = true;

		renderAlarmEditFields();
	}

	function renderAlarmEditFields() {
		const values = getAlarmFields();
		const fieldCount = is12hMode ? 3 : 2;

		if (!alarmTimeDisplay._fieldEls || alarmTimeDisplay._fieldEls.length !== fieldCount) {
			alarmTimeDisplay.textContent = "";
			alarmTimeDisplay._fieldEls = [];
			values.forEach((val, idx) => {
				const span = document.createElement("span");
				span.className = `alarm-edit-field${idx === alarmEditField ? " active" : ""}`;
				span.dataset.field = String(idx);
				// Campos de horas (0) e minutos (1) sempre com dois dígitos
				span.textContent = idx < 2 ? String(val).padStart(2, "0") : val;
				span.tabIndex = 0;
				alarmTimeDisplay.appendChild(span);
				if (idx < fieldCount - 1) {
					const sep = document.createElement("span");
					sep.className = "alarm-edit-sep";
					sep.textContent = idx === 1 && is12hMode ? " " : ":";
					alarmTimeDisplay.appendChild(sep);
				}
				alarmTimeDisplay._fieldEls.push(span);
			});
		} else {
			alarmTimeDisplay._fieldEls.forEach((el, idx) => {
				el.textContent = idx < 2 ? String(values[idx]).padStart(2, "0") : values[idx];
				el.classList.toggle("active", idx === alarmEditField);
			});
		}

		if (alarmTimeDisplay._fieldEls[alarmEditField]) {
			alarmTimeDisplay._fieldEls[alarmEditField].focus();
		}
	}

	function handleAlarmEditKeydown(e) {
		if (!alarmEditing) return;

		const fieldCount = is12hMode ? 3 : 2;

		if (e.key === "ArrowRight" || (e.key === "Tab" && !e.shiftKey)) {
			e.preventDefault();
			alarmEditField = (alarmEditField + 1) % fieldCount;
			renderAlarmEditFields();
		} else if (e.key === "ArrowLeft" || (e.key === "Tab" && e.shiftKey)) {
			e.preventDefault();
			alarmEditField = (alarmEditField - 1 + fieldCount) % fieldCount;
			renderAlarmEditFields();
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			const fields = getAlarmFields();
			if (alarmEditField === 2) {
				// Toggle AM/PM
				fields[2] = fields[2] === "AM" ? "PM" : "AM";
			} else {
				const max = alarmEditField === 0 ? (is12hMode ? 12 : 24) : 60;
				fields[alarmEditField] = clampAlarmField(fields[alarmEditField] + 1, max);
			}
			setAlarmFromFields(fields);
			renderAlarmEditFields();
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			const fields = getAlarmFields();
			if (alarmEditField === 2) {
				fields[2] = fields[2] === "AM" ? "PM" : "AM";
			} else {
				const max = alarmEditField === 0 ? (is12hMode ? 12 : 24) : 60;
				fields[alarmEditField] = clampAlarmField(fields[alarmEditField] - 1, max);
			}
			setAlarmFromFields(fields);
			renderAlarmEditFields();
		} else if (e.key === "Enter") {
			e.preventDefault();
			exitAlarmEdit(true);
		} else if (e.key === "Escape") {
			e.preventDefault();
			exitAlarmEdit(false);
		}
	}

	function exitAlarmEdit(confirm) {
		alarmEditing = false;
		alarmTimeDisplay.classList.remove("timer-editing");
		alarmTimeDisplay._fieldEls = null;
		alarmTimeDisplay.textContent = formatAlarmDisplay(alarmTime);

		if (alarmToggleBtn) alarmToggleBtn.disabled = false;
		if (alarmTestBtn) alarmTestBtn.disabled = false;

		if (confirm) {
			const now = new Date();
			const nowHH = String(now.getHours()).padStart(2, "0");
			const nowMM = String(now.getMinutes()).padStart(2, "0");
			const nowTime = `${nowHH}:${nowMM}`;

			if (!alarmTime || alarmTime <= nowTime) {
				showToast("Escolha uma hora futura");
				alarmTime = null;
				alarmTimeDisplay.textContent = "--:--";
				return;
			}

			saveAlarm();
			renderAlarmUI();
			showToast("Alarme definido");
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
		alarmTimeDisplay.textContent = formatAlarmDisplay(alarmTime);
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

	loadTimerState();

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
	alarmToggleBtn.addEventListener("click", toggleAlarm);
	alarmTestBtn.addEventListener("click", playAlarmSound);

	// Timer controls
	timerDisplay.addEventListener("click", enterTimerEdit);
	timerDisplay.addEventListener("keydown", (e) => {
		if (timerEditing) {
			handleTimerEditKeydown(e);
		} else if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			enterTimerEdit();
		}
	});
	timerStartBtn.addEventListener("click", startTimer);
	timerPauseBtn.addEventListener("click", pauseTimer);
	timerResetBtn.addEventListener("click", resetTimer);

	// Alarm controls
	alarmTimeDisplay.addEventListener("click", enterAlarmEdit);
	alarmTimeDisplay.addEventListener("keydown", (e) => {
		if (alarmEditing) {
			handleAlarmEditKeydown(e);
		} else if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			enterAlarmEdit();
		}
	});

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
			updateClock();
			alarmTimeDisplay.textContent = formatAlarmDisplay(alarmTime);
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