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

	const LOCAL_OPTION_VALUE = "";
	const THEMES = ["ember", "cyan", "amber", "green"];
	const STRINGS = {
		"en-US": { fullscreenError: "Fullscreen unavailable" },
		"pt-PT": { fullscreenError: "Ecrã cheio indisponível" },
		"pt-BR": { fullscreenError: "Tela cheia indisponível" },
		"es-ES": { fullscreenError: "Pantalla completa no disponible" },
		"fr-FR": { fullscreenError: "Plein écran indisponible" },
		"de-DE": { fullscreenError: "Vollbildmodus nicht verfügbar" },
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
			// Align next tick to the next full second to avoid drift
			const now = new Date();
			const delay = 1000 - now.getMilliseconds();
			setTimeout(update, delay);
		}
		update();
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