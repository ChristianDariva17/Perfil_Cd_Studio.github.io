/* ==========================================================================
   CD STUDIO — Engine Interactivo Vanguardia Disruptiva
   Software Design & Development · Christian Dariva (Pucallpa, Perú)
   Architecture: 100% Vanilla Web Nativo (ES Modules / Web Standards)
   ========================================================================== */

/* --- Mobile Navigation Menu --- */
const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuButton && siteNav) {
  document.documentElement.classList.add("js");
}

function setMenu(open) {
  if (!menuButton || !siteNav) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  siteNav.classList.toggle("is-open", open);
}

menuButton?.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

siteNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton?.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false);
    menuButton.focus();
  }
});

const yearEl = document.querySelector("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* --- Device & Accessibility Capabilities --- */
const isReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

/* ==========================================================================
   1. Web Audio API — Haptic Synthesizer (Zero Audio File Bloat)
   ========================================================================== */
let audioCtx = null;
let isAudioEnabled = false;

function initAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtor();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playHaptic(
  freq = 880,
  type = "sine",
  duration = 0.035,
  gainVal = 0.04,
) {
  if (!isAudioEnabled) return;
  try {
    initAudioContext();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + duration,
    );

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio autoplay policy restrictions
  }
}

function toggleAudio() {
  isAudioEnabled = !isAudioEnabled;
  initAudioContext();
  const audioBtn = document.querySelector("#dock-audio-btn");
  const audioLabel = document.querySelector("#dock-audio-label");
  if (audioBtn) audioBtn.setAttribute("aria-pressed", String(isAudioEnabled));
  if (audioLabel) audioLabel.textContent = isAudioEnabled
      ? "Silenciar sonido"
      : "Activar sonido";
  if (isAudioEnabled) {
    playHaptic(1046, "triangle", 0.08, 0.06);
  }
}

document
  .querySelector("#dock-audio-btn")
  ?.addEventListener("click", toggleAudio);

/* ==========================================================================
   2. Theme Switcher Engine (Precision, Emerald, Solar, Monolith)
   ========================================================================== */
const VALID_THEMES = ["precision", "emerald", "solar", "monolith"];

function applyTheme(themeName, persist = true) {
  if (!VALID_THEMES.includes(themeName)) return;
  document.documentElement.setAttribute("data-theme", themeName);
  if (persist) {
    try {
      localStorage.setItem("cd_studio_theme", themeName);
    } catch {
      // Storage unavailable
    }
  }
  playHaptic(784, "sine", 0.05);
}

try {
  const savedTheme = localStorage.getItem("cd_studio_theme");
  if (savedTheme && VALID_THEMES.includes(savedTheme)) {
    applyTheme(savedTheme, false);
  }
} catch {
  // Storage unavailable
}

/* ==========================================================================
   9. Command Palette Modal (Cmd + K / Ctrl + K)
   ========================================================================== */
function navigateToSection(hash) {
  if (window.location.pathname.includes("/proyectos/")) {
    window.location.href = `../index.html${hash}`;
  } else {
    window.location.hash = hash;
  }
}

function navigateToProject(filename) {
  if (window.location.pathname.includes("/proyectos/")) {
    window.location.href = filename;
  } else {
    window.location.href = `proyectos/${filename}`;
  }
}

const PALETTE_COMMANDS = [
  {
    id: "nav-inicio",
    label: "Ir a Inicio",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#inicio"),
  },
  {
    id: "nav-proyectos",
    label: "Ir a Productos",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#proyectos"),
  },
  {
    id: "nav-servicios",
    label: "Ir a Software a medida",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#servicios"),
  },
  {
    id: "nav-como",
    label: "Ir a Cómo trabajo",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#como-trabajo"),
  },
  {
    id: "nav-sobre",
    label: "Ir a Quién está detrás",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#sobre-mi"),
  },
  {
    id: "nav-contacto",
    label: "Ir a Contacto",
    meta: "Navegación",
    badge: "NAV",
    action: () => navigateToSection("#contacto"),
  },

  {
    id: "proj-castillo",
    label: "Hotel Core (Castillo Yarinacocha)",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("castillo-yarinacocha.html"),
  },
  {
    id: "proj-canales",
    label: "Canales Abiertos",
    meta: "Sistemas",
    badge: "PROYECTO",
    action: () => navigateToProject("canales-abiertos.html"),
  },
  {
    id: "proj-pulso",
    label: "Pulso",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("pulso.html"),
  },
  {
    id: "proj-decide",
    label: "Ucayali Decide 2026",
    meta: "Sistemas",
    badge: "PROYECTO",
    action: () => navigateToProject("ucayali-decide.html"),
  },
  {
    id: "proj-arma-tu-pedido",
    label: "Arma tu pedido",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("arma-tu-pedido.html"),
  },
  {
    id: "proj-wolfi",
    label: "Wolfi",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("wolfi.html"),
  },
  {
    id: "proj-tienda-3d",
    label: "Tienda 3D",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("tienda-3d.html"),
  },
  {
    id: "proj-sollertia",
    label: "Sollertia",
    meta: "Sistemas",
    badge: "PRODUCTO",
    action: () => navigateToProject("sollertia.html"),
  },
  {
    id: "proj-flores",
    label: "Laboratorio: Flores Amarillas (3D WebGL)",
    meta: "Laboratorio 3D",
    badge: "PROYECTO",
    action: () =>
      window.open(
        "https://flores-amarillas-omega-virid.vercel.app/",
        "_blank",
        "noopener noreferrer",
      ),
  },

  {
    id: "theme-precision",
    label: "Tema: Blanco y esmeralda (predeterminado)",
    meta: "Apariencia",
    badge: "TEMA",
    action: () => applyTheme("precision"),
  },
  {
    id: "theme-emerald",
    label: "Tema: Menta",
    meta: "Apariencia",
    badge: "TEMA",
    action: () => applyTheme("emerald"),
  },
  {
    id: "theme-solar",
    label: "Tema: Sol",
    meta: "Apariencia",
    badge: "TEMA",
    action: () => applyTheme("solar"),
  },
  {
    id: "theme-monolith",
    label: "Tema: Neutro",
    meta: "Apariencia",
    badge: "TEMA",
    action: () => applyTheme("monolith"),
  },

  {
    id: "tool-cli",
    label: "Abrir Terminal CLI Interactivo",
    meta: "Herramienta",
    badge: "CLI",
    action: () => openCliOverlay(),
  },
  {
    id: "tool-audio",
    label: "Alternar Audio Háptico ON/OFF",
    meta: "Herramienta",
    badge: "AUDIO",
    action: () => toggleAudio(),
  },
  {
    id: "tool-matrix",
    label: "Lanzar Lluvia Digital Matrix",
    meta: "Easter Egg",
    badge: "SYS",
    action: () => startMatrixRain(),
  },

  {
    id: "contact-whatsapp",
    label: "Contactar por WhatsApp (+51 947 648 334)",
    meta: "Contacto",
    badge: "CHAT",
    action: () =>
      window.open("https://wa.me/51947648334", "_blank", "noopener noreferrer"),
  },
  {
    id: "contact-email",
    label: "Enviar Correo (cristiandariva8@gmail.com)",
    meta: "Contacto",
    badge: "MAIL",
    action: () => (window.location.href = "mailto:cristiandariva8@gmail.com"),
  },
  {
    id: "contact-github",
    label: "Ver Perfil en GitHub",
    meta: "Social",
    badge: "LINK",
    action: () =>
      window.open(
        "https://github.com/ChristianDariva17",
        "_blank",
        "noopener noreferrer",
      ),
  },
  {
    id: "contact-linkedin",
    label: "Ver Perfil en LinkedIn",
    meta: "Social",
    badge: "LINK",
    action: () =>
      window.open(
        "https://www.linkedin.com/in/christiandarivasoria/",
        "_blank",
        "noopener noreferrer",
      ),
  },
];

let selectedPaletteIndex = 0;
let filteredPaletteCommands = [...PALETTE_COMMANDS];
let lastFocusedPaletteTrigger = null;

function trapFocus(container, event) {
  if (event.key !== "Tab") return;

  const focusable = Array.from(
    container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (el) =>
      el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0,
  );

  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey) {
    if (document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
  } else {
    if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function openCommandPalette() {
  const palette = document.querySelector("#command-palette");
  const input = document.querySelector("#palette-search");
  if (!palette || !input) return;

  lastFocusedPaletteTrigger = document.activeElement;
  palette.classList.add("is-open");
  input.value = "";
  filterPaletteCommands("");
  input.focus();
  playHaptic(1046, "sine", 0.04);
}

function closeCommandPalette() {
  const palette = document.querySelector("#command-palette");
  if (!palette) return;
  palette.classList.remove("is-open");
  playHaptic(523, "sine", 0.03);
  if (
    lastFocusedPaletteTrigger &&
    typeof lastFocusedPaletteTrigger.focus === "function"
  ) {
    lastFocusedPaletteTrigger.focus();
    lastFocusedPaletteTrigger = null;
  }
}

function filterPaletteCommands(query) {
  const list = document.querySelector("#palette-results");
  if (!list) return;

  const normalized = query.trim().toLowerCase();
  filteredPaletteCommands = PALETTE_COMMANDS.filter((cmd) => {
    return (
      cmd.label.toLowerCase().includes(normalized) ||
      cmd.meta.toLowerCase().includes(normalized) ||
      cmd.badge.toLowerCase().includes(normalized)
    );
  });

  selectedPaletteIndex = 0;
  renderPaletteResults();
}

function renderPaletteResults() {
  const list = document.querySelector("#palette-results");
  if (!list) return;

  list.innerHTML = "";

  if (filteredPaletteCommands.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "palette-item";
    emptyLi.style.justifyContent = "center";
    emptyLi.style.color = "#a9c4ba";
    emptyLi.textContent = "No se encontraron comandos coincidentes";
    list.appendChild(emptyLi);
    return;
  }

  filteredPaletteCommands.forEach((cmd, idx) => {
    const li = document.createElement("li");
    li.className = `palette-item ${idx === selectedPaletteIndex ? "is-selected" : ""}`;
    li.id = `palette-opt-${cmd.id}`;

    const left = document.createElement("div");
    left.className = "palette-item-left";

    const badge = document.createElement("span");
    badge.className = "palette-item-badge";
    badge.textContent = cmd.badge;

    const text = document.createElement("span");
    text.textContent = cmd.label;

    left.appendChild(badge);
    left.appendChild(text);

    const meta = document.createElement("span");
    meta.style.fontSize = "11px";
    meta.style.color = "#a9c4ba";
    meta.textContent = cmd.meta;

    li.appendChild(left);
    li.appendChild(meta);

    li.addEventListener("click", () => {
      closeCommandPalette();
      cmd.action();
    });

    list.appendChild(li);
  });

  const activeItem = list.children[selectedPaletteIndex];
  activeItem?.scrollIntoView({ block: "nearest" });
}

function executeSelectedPaletteCommand() {
  const cmd = filteredPaletteCommands[selectedPaletteIndex];
  if (cmd) {
    closeCommandPalette();
    cmd.action();
  }
}

function initCommandPalette() {
  const palette = document.querySelector("#command-palette");
  const input = document.querySelector("#palette-search");
  if (!palette || !input) return;

  // Global Shortcut Cmd + K or Ctrl + K
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (palette.classList.contains("is-open")) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    } else if (e.key === "Escape" && palette.classList.contains("is-open")) {
      closeCommandPalette();
    }
  });

  // Buttons triggers
  document
    .querySelector("#open-palette-btn")
    ?.addEventListener("click", openCommandPalette);
  document
    .querySelector("#dock-palette-btn")
    ?.addEventListener("click", openCommandPalette);

  // Backdrop click
  palette.addEventListener("click", (e) => {
    if (e.target === palette) {
      closeCommandPalette();
    }
  });

  // Focus trap inside palette dialog
  palette.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      trapFocus(palette, e);
    }
  });

  // Input filter & Arrow navigation
  input.addEventListener("input", (e) => {
    filterPaletteCommands(e.target.value);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (selectedPaletteIndex < filteredPaletteCommands.length - 1) {
        selectedPaletteIndex++;
        renderPaletteResults();
        playHaptic(700, "sine", 0.02);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (selectedPaletteIndex > 0) {
        selectedPaletteIndex--;
        renderPaletteResults();
        playHaptic(700, "sine", 0.02);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeSelectedPaletteCommand();
    }
  });
}
initCommandPalette();

/* ==========================================================================
   10. Dual-Mode: Terminal CLI Overlay
   ========================================================================== */
let cliHistory = [];
let cliHistoryIndex = -1;
let lastFocusedCliTrigger = null;

function openCliOverlay() {
  const overlay = document.querySelector("#cli-overlay");
  const input = document.querySelector("#cli-input");
  if (!overlay || !input) return;

  lastFocusedCliTrigger = document.activeElement;
  overlay.classList.add("is-open");
  input.focus();
  playHaptic(987, "sine", 0.05);

  const output = document.querySelector("#cli-output");
  if (output && output.children.length === 0) {
    printCliBanner();
  }
}

function closeCliOverlay() {
  const overlay = document.querySelector("#cli-overlay");
  if (!overlay) return;
  overlay.classList.remove("is-open");
  playHaptic(440, "sine", 0.04);
  if (
    lastFocusedCliTrigger &&
    typeof lastFocusedCliTrigger.focus === "function"
  ) {
    lastFocusedCliTrigger.focus();
    lastFocusedCliTrigger = null;
  }
}

function printCliLine(text, className = "cli-line", color = null) {
  const output = document.querySelector("#cli-output");
  const scrollBody = document.querySelector("#cli-scroll-body");
  if (!output) return;

  const div = document.createElement("div");
  div.className = className;
  if (color) div.style.color = color;
  div.innerHTML = text;
  output.appendChild(div);

  if (scrollBody) {
    scrollBody.scrollTop = scrollBody.scrollHeight;
  }
}

function printCliUserCommand(cmd) {
  const output = document.querySelector("#cli-output");
  const scrollBody = document.querySelector("#cli-scroll-body");
  if (!output) return;

  const div = document.createElement("div");
  div.className = "cli-line";
  div.style.color = "#ffffff";

  const prefix = document.createElement("span");
  prefix.style.color = "#7fe0b0";
  prefix.textContent = "cd-studio:~ guest$ ";

  const cmdSpan = document.createElement("span");
  cmdSpan.textContent = cmd;

  div.appendChild(prefix);
  div.appendChild(cmdSpan);
  output.appendChild(div);

  if (scrollBody) {
    scrollBody.scrollTop = scrollBody.scrollHeight;
  }
}

function printCliUnknownCommandError(cmd) {
  const output = document.querySelector("#cli-output");
  const scrollBody = document.querySelector("#cli-scroll-body");
  if (!output) return;

  const div = document.createElement("div");
  div.className = "cli-line";
  div.style.color = "#ef4444";

  const preText = document.createTextNode("Comando no reconocido: '");
  const strongCmd = document.createElement("strong");
  strongCmd.textContent = cmd;

  const midText = document.createTextNode("'. Escribe '");
  const strongHelp = document.createElement("strong");
  strongHelp.textContent = "help";

  const postText = document.createTextNode("' para ayuda.");

  div.appendChild(preText);
  div.appendChild(strongCmd);
  div.appendChild(midText);
  div.appendChild(strongHelp);
  div.appendChild(postText);
  output.appendChild(div);

  if (scrollBody) {
    scrollBody.scrollTop = scrollBody.scrollHeight;
  }
}

function printCliBanner() {
  printCliLine(
    "╔══════════════════════════════════════════════════════════════╗",
    "cli-line",
    "#7fe0b0",
  );
  printCliLine(
    "║  CD STUDIO CLI · INTERFACE DE CONTROL DE SISTEMAS v2.4.0      ║",
    "cli-line",
    "#93c5fd",
  );
  printCliLine(
    "║  Software Design & Development · Christian Dariva            ║",
    "cli-line",
    "#cbd5e1",
  );
  printCliLine(
    "╚══════════════════════════════════════════════════════════════╝",
    "cli-line",
    "#7fe0b0",
  );
  printCliLine(
    "Escribe <strong style='color:#7fe0b0'>help</strong> para ver la lista de comandos disponibles, o <strong style='color:#7fe0b0'>gui</strong> para volver al sitio.",
    "cli-line",
  );
}

function executeCliCommand(rawCmd) {
  const cmd = rawCmd.trim();
  if (!cmd) return;

  cliHistory.push(cmd);
  cliHistoryIndex = cliHistory.length;

  printCliUserCommand(cmd);
  playHaptic(1100, "sine", 0.03);

  const parts = cmd.split(" ");
  const mainCmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  switch (mainCmd) {
    case "help":
    case "?":
      printCliLine(
        "Comandos disponibles en CD STUDIO CLI:",
        "cli-line",
        "#7fe0b0",
      );
      printCliLine(
        "  <strong>projects</strong>               Lista los proyectos desarrollados en producción.",
        "cli-line",
      );
      printCliLine(
        "  <strong>castillo</strong>               Muestra telemetría y estado de Castillo Yarinacocha.",
        "cli-line",
      );
      printCliLine(
        "  <strong>skills</strong> | <strong>stack</strong>         Muestra el stack tecnológico y capacidades.",
        "cli-line",
      );
      printCliLine(
        "  <strong>theme &lt;nombre&gt;</strong>         Cambia el tema: precision | emerald | solar | monolith.",
        "cli-line",
      );
      printCliLine(
        "  <strong>audio &lt;on|off&gt;</strong>        Activa o desactiva la síntesis háptica de audio.",
        "cli-line",
      );
      printCliLine(
        "  <strong>matrix</strong>                 Ejecuta la lluvia digital Matrix en pantalla completa.",
        "cli-line",
      );
      printCliLine(
        "  <strong>contact</strong>                Muestra los canales de contacto directo.",
        "cli-line",
      );
      printCliLine(
        "  <strong>whoami</strong>                 Muestra la sesión actual del sistema.",
        "cli-line",
      );
      printCliLine(
        "  <strong>date</strong>                   Muestra la fecha y hora del sistema.",
        "cli-line",
      );
      printCliLine(
        "  <strong>clear</strong>                  Limpia la pantalla de la terminal.",
        "cli-line",
      );
      printCliLine(
        "  <strong>gui</strong> | <strong>exit</strong>             Cierra la terminal y vuelve a la vista normal.",
        "cli-line",
      );
      break;

    case "projects":
    case "proyectos":
    case "ls":
      printCliLine("Sistemas de Software & Ingeniería:", "cli-line", "#7fe0b0");
      printCliLine(
        "  [01] <strong>Castillo Yarinacocha</strong> — PMS, KDS, Redis TLS, WebSockets (Pucallpa, PE)",
        "cli-line",
      );
      printCliLine(
        "  [02] <strong>Canales Abiertos</strong> — Streaming multimedia HLS y catálogo legal de cine",
        "cli-line",
      );
      printCliLine(
        "  [03] <strong>Landing Pulso</strong> — Landing de producto y microinteracciones",
        "cli-line",
      );
      printCliLine(
        "  [04] <strong>Ucayali Decide 2026</strong> — Plataforma cívica con datos abiertos del JNE",
        "cli-line",
      );
      printCliLine(
        "  [05] <strong>Arma tu pedido</strong> — Pedidos en línea y panel para negocios de comida",
        "cli-line",
      );
      printCliLine(
        "  [06] <strong>Wolfi</strong> — Tarjeta de sellos digital para negocios",
        "cli-line",
      );
      printCliLine(
        "  [07] <strong>Tienda 3D</strong> — Tienda de ropa para recorrer en el navegador",
        "cli-line",
      );
      printCliLine(
        "  [08] <strong>Sollertia</strong> — Admisión, notas y pensiones para colegios",
        "cli-line",
      );
      printCliLine(
        "Laboratorio Creativo & Gráficos 3D:",
        "cli-line",
        "#facc15",
      );
      printCliLine(
        "  [Lab 01] <strong>Flores Amarillas</strong> — Escena interactiva 3D WebGL / Three.js",
        "cli-line",
      );
      break;

    case "castillo":
      printCliLine(
        "Demostración Operativa · Castillo Yarinacocha (Simulación):",
        "cli-line",
        "#7fe0b0",
      );
      printCliLine(
        "  • Arquitectura: Cluster Node.js + Redis TLS + Postgres (Demostración)",
        "cli-line",
        "#4ade80",
      );
      printCliLine(
        "  • Áreas operativas: Front Desk, KDS Cocina, Caja Z 80mm, Torniquetes ZK",
        "cli-line",
      );
      printCliLine(
        "  • Latencia interactiva: 12ms (Muestra simulada en cliente)",
        "cli-line",
      );
      printCliLine(
        "  • Portal público: <a href='https://admin.grupodariva.cloud/' target='_blank' rel='noopener noreferrer' style='color:#7fe0b0;text-decoration:underline;'>admin.grupodariva.cloud ↗</a>",
        "cli-line",
      );
      break;

    case "skills":
    case "stack":
      printCliLine(
        "Stack Tecnológico · Christian Dariva:",
        "cli-line",
        "#7fe0b0",
      );
      printCliLine(
        "  • <strong>Backend &amp; Sistemas:</strong> Node.js, TypeScript, PostgreSQL, Redis TLS, Docker, Linux",
        "cli-line",
      );
      printCliLine(
        "  • <strong>Frontend &amp; Interacción:</strong> Vanilla Web Nativo, CSS3 Grid/Variables, WebGL, Three.js",
        "cli-line",
      );
      printCliLine(
        "  • <strong>Hardware &amp; IoT:</strong> Torniquetes ZKteco, Lectores QR, Impresoras Térmicas 80mm",
        "cli-line",
      );
      printCliLine(
        "  • <strong>Metodología:</strong> Arquitectura limpia, pruebas automatizadas, cero bloat.",
        "cli-line",
      );
      break;

    case "theme":
      if (args[0] && VALID_THEMES.includes(args[0].toLowerCase())) {
        const selected = args[0].toLowerCase();
        applyTheme(selected);
        printCliLine(
          `Tema cambiado exitosamente a: <strong>${selected}</strong>`,
          "cli-line",
          "#4ade80",
        );
      } else {
        printCliLine(
          `Uso: theme &lt;nombre&gt;. Opciones válidas: ${VALID_THEMES.join(" | ")}`,
          "cli-line",
          "#facc15",
        );
      }
      break;

    case "audio":
      if (args[0] === "on") {
        if (!isAudioEnabled) toggleAudio();
        printCliLine("Audio háptico: ACTIVADO 🔊", "cli-line", "#4ade80");
      } else if (args[0] === "off") {
        if (isAudioEnabled) toggleAudio();
        printCliLine("Audio háptico: DESACTIVADO 🔇", "cli-line", "#facc15");
      } else {
        printCliLine("Uso: audio on | audio off", "cli-line", "#facc15");
      }
      break;

    case "matrix":
      closeCliOverlay();
      startMatrixRain();
      break;

    case "contact":
    case "contacto":
      printCliLine("Canales de Contacto Directo:", "cli-line", "#7fe0b0");
      printCliLine(
        "  • WhatsApp: <a href='https://wa.me/51947648334' target='_blank' rel='noopener noreferrer' style='color:#4ade80;'>+51 947 648 334 ↗</a>",
        "cli-line",
      );
      printCliLine(
        "  • Email: <a href='mailto:cristiandariva8@gmail.com' style='color:#7fe0b0;'>cristiandariva8@gmail.com ↗</a>",
        "cli-line",
      );
      printCliLine(
        "  • LinkedIn: <a href='https://www.linkedin.com/in/christiandarivasoria/' target='_blank' rel='noopener noreferrer' style='color:#93c5fd;'>linkedin.com/in/christiandarivasoria/ ↗</a>",
        "cli-line",
      );
      printCliLine(
        "  • GitHub: <a href='https://github.com/ChristianDariva17' target='_blank' rel='noopener noreferrer' style='color:#93c5fd;'>github.com/ChristianDariva17 ↗</a>",
        "cli-line",
      );
      break;

    case "whoami":
      printCliLine(
        "guest@cd-studio (Pucallpa, PE) · Privilegios de observador",
        "cli-line",
      );
      break;

    case "date":
      printCliLine(new Date().toString(), "cli-line");
      break;

    case "clear":
      const output = document.querySelector("#cli-output");
      if (output) output.innerHTML = "";
      break;

    case "gui":
    case "exit":
    case "quit":
      closeCliOverlay();
      break;

    default:
      printCliUnknownCommandError(cmd);
      playHaptic(300, "sawtooth", 0.06);
      break;
  }
}

function initCliOverlay() {
  const overlay = document.querySelector("#cli-overlay");
  const cliWindow = document.querySelector(".cli-window");
  const form = document.querySelector("#cli-form");
  const input = document.querySelector("#cli-input");
  const closeBtn = document.querySelector("#cli-close-btn");
  const minBtn = document.querySelector("#cli-min-btn");
  const maxBtn = document.querySelector("#cli-max-btn");

  if (!overlay || !form || !input) return;

  document
    .querySelector("#open-cli-btn")
    ?.addEventListener("click", openCliOverlay);
  document
    .querySelector("#dock-cli-btn")
    ?.addEventListener("click", openCliOverlay);

  closeBtn?.addEventListener("click", closeCliOverlay);

  minBtn?.addEventListener("click", () => {
    closeCliOverlay();
    document.querySelector("#dock-cli-btn")?.focus();
  });

  maxBtn?.addEventListener("click", () => {
    if (!cliWindow) return;
    const isMax = cliWindow.classList.toggle("is-maximized");
    maxBtn.setAttribute(
      "aria-label",
      isMax ? "Restaurar tamaño terminal" : "Maximizar terminal",
    );
    playHaptic(880, "sine", 0.03);
  });

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeCliOverlay();
  });

  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeCliOverlay();
    } else if (e.key === "Tab") {
      if (e.target === input && !e.shiftKey) {
        // Dejar que autocompletado en input responda
      } else {
        trapFocus(overlay, e);
      }
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    executeCliCommand(val);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cliHistory.length > 0 && cliHistoryIndex > 0) {
        cliHistoryIndex--;
        input.value = cliHistory[cliHistoryIndex];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cliHistoryIndex < cliHistory.length - 1) {
        cliHistoryIndex++;
        input.value = cliHistory[cliHistoryIndex];
      } else {
        cliHistoryIndex = cliHistory.length;
        input.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const current = input.value.trim().toLowerCase();
      const candidates = [
        "help",
        "projects",
        "castillo",
        "skills",
        "theme",
        "audio",
        "matrix",
        "contact",
        "clear",
        "gui",
        "exit",
      ];
      const match = candidates.find((c) => c.startsWith(current));
      if (match) {
        input.value = match;
      }
    }
  });
}
initCliOverlay();

/* ==========================================================================
   11. Matrix Digital Rain Canvas & Konami Code Easter Egg
   ========================================================================== */
let matrixInterval = null;

function startMatrixRain() {
  const canvas = document.querySelector("#matrix-canvas");
  if (!canvas) return;

  canvas.classList.add("is-active");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const characters = "日ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ0123456789CDSTUDIO";
  const fontSize = 16;
  const columns = Math.floor(canvas.width / fontSize);
  const drops = Array(columns).fill(1);

  playHaptic(1200, "triangle", 0.1, 0.08);

  function draw() {
    ctx.fillStyle = "rgba(4, 7, 15, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#4ade80";
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
      const text = characters.charAt(
        Math.floor(Math.random() * characters.length),
      );
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  if (matrixInterval) clearInterval(matrixInterval);
  matrixInterval = setInterval(draw, 33);

  function stopMatrixRain() {
    if (matrixInterval) clearInterval(matrixInterval);
    canvas.classList.remove("is-active");
    window.removeEventListener("keydown", handleMatrixEsc);
    canvas.removeEventListener("click", stopMatrixRain);
  }

  function handleMatrixEsc(e) {
    if (e.key === "Escape") stopMatrixRain();
  }

  window.addEventListener("keydown", handleMatrixEsc);
  canvas.addEventListener("click", stopMatrixRain);
}

// Konami Code Listener (↑ ↑ ↓ ↓ ← → ← → B A)
const konamiCode = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
let konamiPosition = 0;

document.addEventListener("keydown", (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === konamiCode[konamiPosition]) {
    konamiPosition++;
    if (konamiPosition === konamiCode.length) {
      konamiPosition = 0;
      startMatrixRain();
    }
  } else {
    konamiPosition = 0;
  }
});

/* --- Open a collapsed answer when its link is followed --- */
function openLinkedAnswer() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener("hashchange", openLinkedAnswer);
openLinkedAnswer();

/* ==========================================================================
   Video Previews
   The video is only requested when a visitor shows interest in the card.
   ========================================================================== */
function initCardPreviews() {
  if (isReducedMotion || navigator.connection?.saveData) return;

  function play(media) {
    let video = media.querySelector("video");
    if (!video) {
      video = document.createElement("video");
      video.src = media.dataset.preview;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.tabIndex = -1;
      video.setAttribute("aria-hidden", "true");
      video.addEventListener("playing", () => {
        media.classList.add("is-playing");
      });
      media.append(video);
    }
    video.play().catch(() => {
      // Playback was interrupted or blocked: the poster stays visible
    });
  }

  function stop(media) {
    const video = media.querySelector("video");
    if (!video) return;
    media.classList.remove("is-playing");
    video.pause();
    video.currentTime = 0;
  }

  const previews = document.querySelectorAll(".card-media[data-preview]");

  if (window.matchMedia("(hover: hover)").matches) {
    previews.forEach((media) => {
      const card = media.closest("article");
      card.addEventListener("mouseenter", () => play(media));
      card.addEventListener("mouseleave", () => stop(media));
      card.addEventListener("focusin", () => play(media));
      card.addEventListener("focusout", () => stop(media));
    });
  } else if ("IntersectionObserver" in window) {
    // Touch screens: play the card that is centered in the viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) play(entry.target);
          else stop(entry.target);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    previews.forEach((media) => observer.observe(media));
  }
}
initCardPreviews();

/* ==========================================================================
   Screen Viewer — Scroll-snap track with thumbnails
   ========================================================================== */
function initViewers() {
  document.querySelectorAll("[data-viewer]").forEach((viewer) => {
    const track = viewer.querySelector(".viewer-track");
    const slides = [...track.querySelectorAll(".viewer-slide")];
    const thumbs = [...viewer.querySelectorAll(".viewer-thumbs button, .notebook button")];

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => {
        track.scrollTo({
          left: slides[index].offsetLeft,
          behavior: isReducedMotion ? "auto" : "smooth",
        });
      });
    });

    let ticking = false;
    track.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const current = Math.round(track.scrollLeft / track.clientWidth);
          thumbs.forEach((thumb, index) => {
            thumb.setAttribute("aria-pressed", String(index === current));
          });
          slides.forEach((slide, index) => {
            if (index !== current) slide.querySelector("video")?.pause();
          });
          ticking = false;
        });
      },
      { passive: true },
    );
  });
}
initViewers();

/* ==========================================================================
   WhatsApp Bar (small screens)
   ========================================================================== */
function initWhatsAppBar() {
  const source =
    document.querySelector('.hero .actions a[href*="wa.me"], .case-actions a[href*="wa.me"]') ||
    document.querySelector(".nav-contact");
  const start = document.querySelector(".hero .actions, .case-actions");
  if (!source || !start) return;

  const bar = document.createElement("a");
  bar.className = "button button-primary wa-bar";
  bar.href = source.href;
  bar.target = "_blank";
  bar.rel = "noopener noreferrer";
  bar.textContent = "Escribir por WhatsApp";
  document.querySelector("main").after(bar);

  // Hidden while the page already shows its own contact buttons
  const ends = [...document.querySelectorAll("#contacto, .case-cta, .site-footer")];
  let ticking = false;
  const update = () => {
    ticking = false;
    const isPastStart = start.getBoundingClientRect().bottom < 0;
    const isEndVisible = ends.some((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return top < window.innerHeight && bottom > 0;
    });
    bar.classList.toggle("is-visible", isPastStart && !isEndVisible);
  };
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  update();
}
initWhatsAppBar();

/* ==========================================================================
   13. Developer Console Signature Banner
   ========================================================================== */
console.log(
  "%c CD STUDIO %c Software Design & Development %c Pucallpa, PE ",
  "background: #067a4b; color: #ffffff; font-weight: bold; padding: 4px 8px; border-radius: 4px 0 0 4px;",
  "background: #d3f2e1; color: #0c2b20; padding: 4px 8px;",
  "background: #0c2b20; color: #ffffff; padding: 4px 8px; border-radius: 0 4px 4px 0;",
);
console.log(
  "%cPresiona Ctrl+K para abrir la paleta de comandos, o escribe 'startMatrixRain()' en la consola.",
  "color: #94a3b8; font-size: 11px; margin-top: 4px;",
);
