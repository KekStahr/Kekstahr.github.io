const projectMenuItem = document.querySelector(".nav-item--projects");
const projectMenuToggle = document.querySelector(".project-menu-toggle");
const projectMenu = document.querySelector(".project-menu");

// Case-study extras for the detail view. Numbers come straight from each app's code.
const CASE_STUDIES = {
  "reso-jeanne-darc": {
    icon: "Images/Apps/jeanne-icon.png",
    stats: [["5", "ping types"], ["3", "ranks"], ["8", "digit invite codes"], ["0", "plaintext on the server"]],
    gallery: [
      ["Images/Apps/jeanne-map.jpg", "The map, before you join a group", "phone"],
      ["Images/Apps/jeanne-chat.jpg", "Chats, encrypted on your devices", "phone"],
      ["Images/Apps/jeanne-group.jpg", "Create a group for a set duration", "phone"],
    ],
    arch: [
      ["Flutter app", "Android and web from one codebase, map on OpenStreetMap"],
      ["On the device", "X25519 key per member, HKDF-SHA256, AES-256-GCM"],
      ["Express 5 API", "JWT sessions, bcrypt, Helmet, rate limits"],
      ["PostgreSQL", "groups, ranks, pings; chat only as ciphertext"],
    ],
  },
  "reso-motivation": {
    icon: "Images/Apps/motivation-icon.png",
    stats: [["10", "days to a full flame"], ["5", "calendar views"], ["25:00", "default focus"], ["~360", "strings Gemini can translate"]],
    gallery: [
      ["Images/Motivation_Picture1.png", "Home: tasks, rings and flames", "phone"],
      ["Images/Motivation_Picture2.png", "Statistics for week and month", "phone"],
      ["Images/Motivation_Picture3.png", "Calendar with the day’s tasks and priorities", "phone"],
      ["Images/Motivation_Pictures4.png", "Focus timer", "phone"],
    ],
    arch: [
      ["Flutter", "five tabs, a glass bottom bar with a sliding accent"],
      ["fl_chart", "daily focus and finished-task charts"],
      ["On the device", "tasks, sessions, flames and colors stay local"],
      ["Gemini 2.5 Flash", "hourly lines, a coach that returns JSON, UI translation"],
    ],
  },
  "reso-agent-clicker": {
    icon: "Images/Apps/agent-icon.png",
    stats: [["0.80", "match threshold"], ["60", "mouse steps per second"], ["50", "images per setup"], ["1", ".exe, nothing to install"]],
    gallery: [["Images/Agent_Picture.png", "The control window with three image slots", "window"]],
    arch: [
      ["mss", "one screen grab per pass, shared by all images"],
      ["OpenCV", "grayscale TM_CCOEFF_NORMED, cached templates"],
      ["Mouse", "cubic Bézier, smoothstep easing, pydirectinput"],
      ["Tkinter + pynput", "the window, setups as JSON, global hotkeys F7 to F10"],
    ],
  },
};

const projectDetails = {
  "reso-jeanne-darc": {
    title: "Reşo Jeanne d’Arc",
    meta: "Mobile & web app · 2026",
    description: "A group app for when you’re out together: a shared map, pings and an encrypted chat, organised in ranks so a bigger group stays manageable. Location sharing is off until each person turns it on, and only the latest position is kept.",
    features: [
      "Invite codes, which the General can rotate at any time",
      "Ranks: General, Officers with their own squads, Soldiers",
      "A live map on OpenStreetMap, sharing only if you choose to",
      "Pings: Meetup, Help needed, Caution, Safe arrival, Regroup",
      "Send a ping to everyone, one Officer, all Officers or one squad",
      "Global, briefing and officers’ channels plus direct messages",
      "Messages encrypted on the device: X25519, HKDF, AES-256-GCM",
      "Random names that are unique within each group",
    ],
    webUrl: "https://rescho-o4ry.onrender.com/",
    downloadUrl: "https://github.com/KekStahr/Kekstahr.github.io/releases/download/v1.0.0/ResoJeanneDarc.apk",
    downloadLabel: "Download for Android",
  },
  "reso-motivation": {
    title: "Reşo Motivation",
    meta: "Android app · 2026 · Pre-release",
    description: "Tasks, focus and habits in one app, in orange and black. Everything stays on your phone. It’s a pre-release, so it keeps changing.",
    features: [
      "Tasks with priority 1 to 5, a due time, daily deadline and place",
      "Check off on the home screen, swipe left to delete",
      "A named focus timer with optional breaks and a daily goal",
      "Week and month charts for focus time and finished tasks",
      "Calendar: three month sizes, week and day view in 30, 60 or 120-minute steps",
      "Flames for habits that grow for ten days and reset when you skip",
      "Every color adjustable by HEX or color picker",
      "With your own Gemini key: hourly lines, a coach that can add tasks, and translation into any language",
    ],
    downloadUrl: "https://github.com/KekStahr/Kekstahr.github.io/releases/tag/version1.0",
    downloadLabel: "Download for Android",
  },
  "reso-agent-clicker": {
    title: "Reşo Agent Clicker",
    meta: "Windows desktop software · 2026",
    description: "A Windows tool that finds images on your screen and clicks them for you, with a mouse that moves like a hand instead of jumping. Ships as a single .exe, nothing to install.",
    features: [
      "Up to 50 images per setup, each with its own preview card",
      "Per image: Click – Single, Click – Double or Click – Multiple",
      "Wait for Image: re-checks every 80 ms until it shows up",
      "Mouse speed in seconds per move, click speed in s and ms",
      "Start [F7], Stop [F8], rebind any hotkey with one key press",
      "A separate AutoClicker at the cursor: Start [F9], Stop [F10]",
      "Setups saved as JSON, loaded again with one click",
      "One .exe built with PyInstaller, nothing to install",
    ],
    downloadUrl: "https://github.com/KekStahr/Kekstahr.github.io/releases/tag/ver1.0",
    downloadLabel: "Download for Windows",
  },
};

document.querySelectorAll(".project-card .project-info h3, .showcase-copy h3").forEach((heading) => {
  const title = heading.textContent.trim();
  const letterStagger = 42;
  const letterDuration = 320;
  heading.closest(".project-card, .showcase")?.style.setProperty(
    "--title-animation-time",
    `${(title.length - 1) * letterStagger + letterDuration}ms`,
  );
  const titleLayer = document.createElement("span");
  titleLayer.className = "project-title-layer";
  heading.setAttribute("aria-label", title);

  [...title].forEach((character, index) => {
    if (character === " ") { titleLayer.append(" "); return; } // real spaces, so long titles can still wrap
    const letter = document.createElement("span");
    letter.className = "project-letter";
    letter.style.setProperty("--enter-delay", `${index * letterStagger}ms`);
    letter.style.setProperty("--exit-delay", `${index * letterStagger}ms`);

    const normal = document.createElement("span");
    normal.className = "project-letter-normal";
    normal.textContent = character === " " ? "\u00a0" : character;

    const script = document.createElement("span");
    script.className = "project-letter-script";
    script.setAttribute("aria-hidden", "true");
    script.textContent = character === " " ? "\u00a0" : character;

    letter.append(normal, script);
    titleLayer.append(letter);
  });

  heading.replaceChildren(titleLayer);
});

const projectDialog = document.querySelector(".project-dialog");

if (projectDialog) {
  const dialogTitle = projectDialog.querySelector("#project-dialog-title");
  const dialogMeta = projectDialog.querySelector(".project-dialog-meta");
  const dialogDescription = projectDialog.querySelector(".project-dialog-description");
  const projectFeatures = projectDialog.querySelector(".project-dialog-features");
  const projectTerms = projectDialog.querySelector(".project-terms");
  const projectActions = projectDialog.querySelector(".project-dialog-actions");
  const projectWebLink = projectDialog.querySelector(".project-dialog-web-link");
  const projectDownload = projectDialog.querySelector(".project-download");
  const projectDownloadLabel = projectDialog.querySelector(".project-download-label");
  const preview = projectDialog.querySelector(".project-preview-art");
  const previewPanel = projectDialog.querySelector(".project-dialog-preview");
  const closeButton = projectDialog.querySelector(".project-dialog-close");
  let lastProjectCard = null;

  const openProject = (card) => {
    const details = projectDetails[card.dataset.project];
    const artwork = card.querySelector(".project-visual");
    if (!details) return;

    lastProjectCard = card;
    dialogTitle.textContent = details.title;
    dialogMeta.textContent = details.meta;
    dialogDescription.textContent = details.description;
    const features = details.features || [];
    projectFeatures.replaceChildren(...features.map((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      return item;
    }));
    projectFeatures.hidden = !features.length;
    const isJeanneDarcProject = card.dataset.project === "reso-jeanne-darc";
    projectTerms.hidden = !isJeanneDarcProject;
    projectTerms.open = false;
    projectActions.hidden = !details.downloadUrl;
    projectWebLink.hidden = !details.webUrl;
    if (details.webUrl) {
      projectWebLink.querySelector("a").href = details.webUrl;
    }
    if (details.downloadUrl) {
      projectDownload.href = details.downloadUrl;
      projectDownloadLabel.textContent = details.downloadLabel;
      if (details.downloadUrl.includes("/releases/")) {
        projectDownload.removeAttribute("download");
        projectDownload.target = "_blank";
        projectDownload.rel = "noopener noreferrer";
      } else {
        projectDownload.setAttribute("download", "reso-jeanne-darc.apk");
        projectDownload.removeAttribute("target");
        projectDownload.removeAttribute("rel");
      }
    }
    projectDialog.className = `project-dialog ${Array.from(card.classList).find((className) => className.startsWith("project-card--"))}`;
    const study = CASE_STUDIES[card.dataset.project] || {};
    projectDialog.dataset.theme = card.dataset.project;
    const icon = projectDialog.querySelector(".case-icon");
    icon.src = study.icon || "";
    icon.hidden = !study.icon;
    projectDialog.querySelector(".case-stats").innerHTML = (study.stats || [])
      .map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
    projectDialog.querySelector(".case-gallery").innerHTML = (study.gallery || [])
      .map(([src, alt, kind]) => `<figure class="case-shot is-${kind}"><img src="${src}" alt="${alt}" loading="lazy" /><figcaption>${alt}</figcaption></figure>`).join("");
    projectDialog.querySelector(".case-arch").innerHTML = (study.arch || [])
      .map(([name, detail]) => `<li><b>${name}</b><span>${detail}</span></li>`).join("");
    preview.replaceChildren();
    previewPanel.hidden = false;
    void artwork;
    projectDialog.showModal();
    closeButton.focus();
  };

  document.querySelectorAll(".project-card[data-project]").forEach((card) => {
    card.addEventListener("click", () => openProject(card));
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      openProject(card);
    });
  });

  document.querySelectorAll("[data-open-project]").forEach((button) => {
    button.addEventListener("click", () => openProject(button.closest("[data-project]")));
  });

  closeButton.addEventListener("click", () => projectDialog.close());
  previewPanel.addEventListener("wheel", (event) => {
    projectDialog.scrollTop += event.deltaY;
    event.preventDefault();
  }, { passive: false });

  projectDialog.addEventListener("click", (event) => {
    if (event.target !== projectDialog) return;

    const bounds = projectDialog.getBoundingClientRect();
    const clickedOutside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;

    if (clickedOutside) projectDialog.close();
  });
  projectDialog.addEventListener("close", () => lastProjectCard?.focus());
}

if (projectMenuItem && projectMenuToggle && projectMenu) {
  projectMenuToggle.addEventListener("click", () => {
    const isOpen = projectMenuToggle.getAttribute("aria-expanded") === "true";
    projectMenuToggle.setAttribute("aria-expanded", String(!isOpen));
    projectMenuItem.classList.toggle("is-open", !isOpen);
  });

  projectMenu.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;

    projectMenuToggle.setAttribute("aria-expanded", "false");
    projectMenuItem.classList.remove("is-open");
  });

  document.addEventListener("click", (event) => {
    if (projectMenuItem.contains(event.target)) return;

    projectMenuToggle.setAttribute("aria-expanded", "false");
    projectMenuItem.classList.remove("is-open");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    projectMenuToggle.setAttribute("aria-expanded", "false");
    projectMenuItem.classList.remove("is-open");
    projectMenuToggle.focus();
  });
}

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitButton = contactForm?.querySelector('button[type="submit"]');

if (contactForm && formStatus && submitButton) {
  contactForm.addEventListener("invalid", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;

    if (field.validity.valueMissing) {
      field.setCustomValidity("Please fill in all required fields before sending your message.");
    } else if (field.validity.typeMismatch && field.type === "email") {
      field.setCustomValidity("Please enter a valid email address.");
    }
  }, true);

  contactForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      field.setCustomValidity("");
    }
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (contactForm.action.includes("YOUR_FORM_ID")) {
      formStatus.textContent = "Der Versand ist noch nicht eingerichtet. Bitte trage zuerst deinen Formspree-Link ein.";
      formStatus.classList.add("is-error");
      formStatus.classList.remove("is-success");
      return;
    }

    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = "Sending…";
    formStatus.textContent = "";
    formStatus.classList.remove("is-error", "is-success");

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Form submission failed with status ${response.status}`);
      }

      contactForm.reset();
      formStatus.textContent = "The E-Mail was sent.";
      formStatus.classList.add("is-success");
    } catch (error) {
      console.error("Unable to send the contact form.", error);
      formStatus.textContent = "Die Nachricht konnte nicht gesendet werden. Bitte versuche es erneut.";
      formStatus.classList.add("is-error");
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");
      submitButton.textContent = "Send message";
    }
  });
}

const contactCatStage = document.querySelector(".contact-cat-stage");

if (contactCatStage) {
  const catHead = contactCatStage.querySelector(".cat-head");
  const catHearts = contactCatStage.querySelector(".cat-hearts");
  let lastHeartAt = Number.NEGATIVE_INFINITY;

  const showHeart = (clientX, clientY) => {
    const bounds = contactCatStage.getBoundingClientRect();
    if (
      !bounds.width ||
      !bounds.height ||
      clientX < bounds.left ||
      clientX > bounds.right ||
      clientY < bounds.top ||
      clientY > bounds.bottom
    ) return;

    const now = performance.now();
    if (now - lastHeartAt < 180) return;
    lastHeartAt = now;

    const heart = document.createElement("span");
    heart.className = "cat-heart";
    heart.textContent = "♥";
    heart.style.left = `${clientX - bounds.left}px`;
    heart.style.top = `${clientY - bounds.top}px`;
    heart.style.setProperty("--heart-drift", `${Math.round(Math.random() * 28 - 14)}px`);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
    catHearts.append(heart);
    window.setTimeout(() => heart.remove(), 1100);
  };

  const updateCatGaze = (clientX, clientY) => {
    const bounds = contactCatStage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height * 0.43;
    const offsetX = (clientX - centerX) / (bounds.width / 2);
    const offsetY = (clientY - centerY) / (bounds.height / 2);
    const distance = Math.hypot(clientX - centerX, clientY - centerY);
    const isNear = distance < 240;

    contactCatStage.classList.toggle("is-curious", isNear);
    catHead.style.transform = `rotate(${(Math.max(-1, Math.min(1, offsetX)) * 11).toFixed(1)}deg)`;
    contactCatStage.style.setProperty("--pupil-x", `${(Math.max(-1, Math.min(1, offsetX)) * 2.5).toFixed(1)}px`);
    contactCatStage.style.setProperty("--pupil-y", `${(Math.max(-1, Math.min(1, offsetY)) * 1.5).toFixed(1)}px`);
  };

  document.addEventListener("pointerdown", (event) => {
    updateCatGaze(event.clientX, event.clientY);
    if (event.pointerType === "touch") {
      showHeart(event.clientX, event.clientY);
    }
  }, { passive: true });

  document.addEventListener("pointermove", (event) => {
    updateCatGaze(event.clientX, event.clientY);

    if (event.pointerType !== "touch") {
      showHeart(event.clientX, event.clientY);
    }
  }, { passive: true });
}

/* ---------- Client work: flip this on the day the site goes live ---------- */
const CLIENT_SITE = { url: "https://scholz-hausgeraeteservice.de/", live: true };

const clientLink = document.querySelector("[data-client-link]");
if (clientLink && CLIENT_SITE.live) {
  clientLink.href = CLIENT_SITE.url;
  clientLink.target = "_blank";
  clientLink.rel = "noopener noreferrer";
  clientLink.setAttribute("aria-disabled", "false");
  clientLink.removeAttribute("tabindex");
  const status = document.querySelector(".client-status");
  status?.classList.add("is-live");
  if (status) status.lastChild.textContent = " Live · new version rolling out";
}

/* ---------- Life recordings: only play while on screen ---------- */
const lifeStage = document.querySelector(".life-stage");

if (lifeStage) {
  const videos = [...lifeStage.querySelectorAll(".life-window video")]; // the phone follows this one
  const toggle = lifeStage.querySelector(".life-play");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let wanted = !calm;
  let visible = false;

  // the full tour is ~20 MB: on phones and data saver it only plays when someone picks a chapter
  const lite = window.matchMedia("(max-width: 760px)").matches || navigator.connection?.saveData;
  const sync = () => {
    videos.forEach((video) => {
      const auto = !(lite && video.closest(".life-window")) || !video.paused;
      if (wanted && visible && auto) video.play().catch(() => {});
      else video.pause();
    });
    toggle.setAttribute("aria-pressed", String(wanted));
    toggle.textContent = wanted ? "Pause recordings" : "Play recordings";
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.25 }).observe(lifeStage);

  toggle.addEventListener("click", () => {
    wanted = !wanted;
    sync();
  });
}

/* ---------- Footer: real numbers, measured on your visit ---------- */
const footerBuild = document.querySelector("#footer-build");

if (footerBuild) {
  window.addEventListener("load", () => {
    setTimeout(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const ms = nav ? Math.round(nav.loadEventStart) : Math.round(performance.now());
      const kb = Math.round(performance.getEntriesByType("resource")
        .concat(nav || [])
        .filter((entry) => !/\.(mp4|webm)$/.test(entry.name))
        .reduce((sum, entry) => sum + (entry.encodedBodySize || entry.transferSize || 0), 0) / 1024);
      footerBuild.textContent = kb
        ? `Hand-written, no framework. Loaded in ${ms} ms, ${kb} KB without the videos.`
        : `Hand-written, no framework. Loaded in ${ms} ms.`;
    }, 0);
  });
}

/* ---------- Hello, fellow developer ---------- */
console.log(
  "%cHey, you opened the console.%c\nI like you already. Press D for dev view, ` for a terminal, or type hire() right here.",
  "font: 600 16px Georgia, serif; color: #c96d4f;",
  "font: 12px system-ui; color: #73776d;",
);
window.hire = () => {
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => document.querySelector("#first-name")?.focus({ preventScroll: true }), 700);
  return "Taking you to the contact form. Looking forward to it.";
};

/* ---------- Konami code: blossom season ---------- */
const petalRain = document.querySelector(".petal-rain");

const blossom = () => {
  document.body.classList.add("is-blossom");
  if (!petalRain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 70; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.animationDelay = `${Math.random() * 2.5}s`;
    petal.style.setProperty("--size", `${8 + Math.random() * 12}px`);
    petal.style.setProperty("--fall", `${4 + Math.random() * 4}s`);
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 240 - 80)}px`);
    petal.style.setProperty("--spin", `${Math.round(Math.random() * 720 - 360)}deg`);
    petal.addEventListener("animationend", () => petal.remove(), { once: true });
    petalRain.append(petal);
  }
  clearTimeout(blossom.timer);
  blossom.timer = setTimeout(() => document.body.classList.remove("is-blossom"), 12000);
};

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiStep = 0;
document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  konamiStep = key === KONAMI[konamiStep] ? konamiStep + 1 : key === KONAMI[0] ? 1 : 0;
  if (konamiStep === KONAMI.length) {
    konamiStep = 0;
    blossom();
  }
});

/* ---------- Terminal ---------- */
const terminal = document.querySelector(".terminal");

if (terminal) {
  const output = terminal.querySelector(".terminal-output");
  const form = terminal.querySelector(".terminal-line");
  const input = terminal.querySelector("#terminal-input");
  const body = terminal.querySelector(".terminal-body");
  const history = [];
  let historyIndex = 0;
  let greeted = false;

  const print = (text, className = "") => {
    const line = document.createElement("p");
    if (className) line.className = className;
    line.textContent = text;
    output.append(line);
    body.scrollTop = body.scrollHeight;
    return line;
  };

  const printLink = (label, href) => {
    const line = print("  ");
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    line.append(link);
  };

  const closeAnd = (fn) => {
    terminal.close();
    setTimeout(fn, 120);
  };

  const projects = {
    life: "#life",
    jeanne: "reso-jeanne-darc",
    motivation: "reso-motivation",
    clicker: "reso-agent-clicker",
    scholz: "#client-work",
  };

  const commands = {
    help: () => {
      print("Things you can type:", "t-dim");
      [
        ["whoami", "who's behind this page"],
        ["ls", "list projects"],
        ["open <name>", "open a project, e.g. open life"],
        ["stack", "what I build with"],
        ["download life", "get the latest Life release"],
        ["contact", "jump to the contact form"],
        ["theme", "swap the page into night mode"],
        ["dev", "toggle dev view (or press D)"],
        ["clear", "clean the screen"],
        ["exit", "close the terminal"],
      ].forEach(([cmd, what]) => print(`  ${cmd.padEnd(15)} ${what}`));
      print("A few commands aren't listed. Developers find them.", "t-dim");
    },
    whoami: () => {
      print("reso", "t-accent");
      print("I build software people actually want to open again: apps for Windows and Android,");
      print("tools that save time, and websites for real businesses.");
      print("Currently open to new roles and projects.", "t-ok");
    },
    ls: () => {
      print("life/        Windows & Android   recovery companion        (new)", "t-ok");
      print("jeanne/      Android & web       stay close as a group");
      print("motivation/  Android             tasks, focus, habits");
      print("clicker/     Windows             image-based screen automation");
      print("scholz/      Website             client work, launching soon");
    },
    open: (args) => {
      const name = (args[0] || "").replace(/\/$/, "").toLowerCase();
      const target = projects[name];
      if (!target) return print(`open: no project called "${args[0] || ""}". Try ls.`, "t-accent");
      closeAnd(() => {
        if (target.startsWith("#")) {
          document.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          const card = document.querySelector(`[data-project="${target}"]`);
          card?.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => card?.click(), 450);
        }
      });
    },
    stack: () => {
      [
        ["Languages", "JavaScript, Python, PHP, HTML & CSS"],
        ["Desktop", "Electron, native Node modules, Windows tooling"],
        ["Mobile", "Capacitor for Android"],
        ["Backend", "FastAPI, PostgreSQL on Render, plain PHP"],
        ["Habits", "tests before releases, no framework where none is needed"],
      ].forEach(([key, value]) => print(`  ${key.padEnd(11)} ${value}`));
    },
    download: (args) => {
      if ((args[0] || "life").toLowerCase() !== "life") return print("download: only life is packaged right now.", "t-accent");
      print("Opening the latest release on GitHub…", "t-ok");
      printLink("github.com/KekStahr/Life/releases/latest", "https://github.com/KekStahr/Life/releases/latest");
      window.open("https://github.com/KekStahr/Life/releases/latest", "_blank", "noopener");
    },
    contact: () => closeAnd(() => window.hire()),
    dev: () => closeAnd(() => window.toggleDevView?.()),
    theme: () => {
      const night = document.documentElement.classList.toggle("is-night");
      print(night ? "Lights off. Type theme again to switch back." : "Lights back on.", "t-ok");
    },
    sudo: (args) => {
      if (args.join(" ").toLowerCase().startsWith("hire")) {
        print("[sudo] password for guest: ********", "t-dim");
        print("Permission granted. Good choice.", "t-ok");
        setTimeout(() => closeAnd(() => window.hire()), 900);
      } else {
        print("guest is not in the sudoers file. This incident will be reported. (Just kidding.)", "t-accent");
      }
    },
    rm: (args) => print(args.includes("-rf") ? "Nice try. This page is hand-written, I'd have to type it all again." : "rm: missing operand", "t-accent"),
    coffee: () => print("418 I'm a teapot. Ask me in person, I'll get you a real one."),
    konami: () => print("↑ ↑ ↓ ↓ ← → ← → B A, anywhere on the page. Watch the tree.", "t-dim"),
    secrets: () => print("Try sudo hire reso, rm -rf /, coffee or konami. Or open DevTools.", "t-dim"),
    date: () => print(new Date().toString()),
    echo: (args) => print(args.join(" ")),
    pwd: () => print("/home/guest/portfolio"),
    clear: () => output.replaceChildren(),
    exit: () => terminal.close(),
  };
  commands.projects = commands.ls;
  commands.about = commands.whoami;
  commands.hire = () => commands.sudo(["hire"]);

  const run = (raw) => {
    const line = raw.trim();
    print(`guest@reso:~$ ${line}`, "t-cmd");
    if (!line) return;
    history.push(line);
    historyIndex = history.length;
    const [name, ...args] = line.split(/\s+/);
    const command = commands[name.toLowerCase()];
    if (command) command(args);
    else print(`${name}: command not found. Type help to see what works.`, "t-accent");
  };

  const openTerminal = () => {
    if (terminal.open) return;
    terminal.showModal();
    if (!greeted) {
      greeted = true;
      print("Welcome. You found the terminal.", "t-ok");
      print("Type help to look around.", "t-dim");
    }
    input.focus();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === "ArrowDown" && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || "";
    } else if (event.key === "Tab") {
      event.preventDefault();
      const match = Object.keys(commands).find((name) => name.startsWith(input.value.trim().toLowerCase()));
      if (match && input.value.trim()) input.value = `${match} `;
    }
  });

  terminal.addEventListener("click", (event) => {
    if (event.target === terminal) terminal.close();
    else if (!window.getSelection()?.toString()) input.focus();
  });
  terminal.querySelector(".terminal-close").addEventListener("click", () => terminal.close());
  document.querySelectorAll("[data-open-terminal]").forEach((button) => button.addEventListener("click", openTerminal));

  document.addEventListener("keydown", (event) => {
    const typing = event.target.closest?.("input, textarea, [contenteditable]");
    const shortcut = event.key === "`" || event.code === "Backquote" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k");
    if (shortcut && !typing && !terminal.open) {
      event.preventDefault();
      openTerminal();
    }
  });
}

/* ---------- Inside Life: the risk model, with the weights and formulas from Life's ai.js ---------- */
const modelLab = document.querySelector(".model-lab");

if (modelLab) {
  const PRIOR = {
    bias: -3.2, slot: 2.6, withdrawal: 1.4, session: 1.1, screen: 0.7, lastHour: 0.5, riskyApps: 0.9, unlocks: 0.4,
    sleep: 0.6, night: 0.7, mood: 1.0, moodHistory: 1.2, craving: 1.8, recent: 1.6, lockBreaks: 0.8, ignored: 0.6,
    protect: -1.0, soloGame: 0.9, voiceChat: -0.8, tamper: 1.3,
  };
  const LABELS = {
    slot: "Hard hours for this person", withdrawal: "Stage of the journey", session: "Long time at the screen",
    night: "Late at night", mood: "Low mood", craving: "Craving", protect: "What protects you", voiceChat: "Talking to friends",
  };
  // Beta success counts per suggestion, as a person might have built them up
  const SUGGESTIONS = [
    ["walk", "10 minutes outside", 18, 3], ["focus", "Start a focus session", 15, 4], ["community", "Write to the community", 9, 2],
    ["water", "A big glass of water", 6, 4], ["breath", "2 minutes of breathing", 5, 4], ["screen", "Screen off for 15 minutes", 4, 4],
    ["call", "Call someone good for you", 3, 2], ["sport", "20 push-ups or squats", 3, 3], ["write", "Write down what's going on", 2, 2],
  ];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  // ai.js: log-normal withdrawal curve, hardest around day 3
  const withdrawalCurve = (days) => Math.exp(-(Math.log((days + 0.5) / 3) ** 2) / (2 * 0.9 * 0.9));
  // a learned weekday × hour profile for a demo person: Friday and Saturday nights are hard
  const slotLevel = (weekday, hour) => {
    const peaks = [[4, 22, 1], [5, 22.5, 0.95], [6, 20.5, 0.6], [2, 21.5, 0.3], [0, 21, 0.25]];
    return clamp(Math.max(...peaks.map(([d, h, s]) => {
      let diff = Math.abs((weekday * 24 + hour) - (d * 24 + h));
      diff = Math.min(diff, 168 - diff);
      return s * Math.exp(-(diff ** 2) / (2 * 1.6 ** 2));
    })));
  };

  const value = (name) => modelLab.querySelector(`[data-in="${name}"]`);
  const out = (name) => modelLab.querySelector(`[data-out="${name}"]`);
  const gauge = modelLab.querySelector(".lab-gauge");

  const ucb = () => {
    const total = SUGGESTIONS.reduce((sum, [, , a, b]) => sum + (a + b - 2), 0) + 1;
    return SUGGESTIONS.map(([id, text, a, b]) => ({ id, text, tries: a + b - 2, helped: Math.round((a / (a + b)) * 100), score: a / (a + b) + Math.sqrt((2 * Math.log(total + 1)) / (a + b)) }))
      .sort((x, y) => y.score - x.score).slice(0, 3);
  };
  out("suggest").innerHTML = ucb().map((s) => `<li><span>${s.text}</span><span>${s.tries < 6 ? `testing · ${s.tries} tries` : `helped ${s.helped}% of ${s.tries}`}</span></li>`).join("");

  const update = () => {
    const slotIndex = Number(value("hour").value);
    const weekday = Math.floor(slotIndex / 24);
    const hour = slotIndex % 24;
    const days = Number(value("days").value);
    const craving = Number(value("craving").value);
    const mood = Number(value("mood").value);
    const session = Number(value("session").value);
    const voice = value("voice").checked;

    const x = {
      slot: slotLevel(weekday, hour),
      withdrawal: withdrawalCurve(days),
      session: clamp(session / 180, 0, 1.5) / 1.5,
      night: hour >= 23 || hour < 5 ? 1 : 0,
      mood: (5 - mood) / 4,
      craving: craving / 5,
      voiceChat: voice ? 1 : 0,
      protect: value("protect").checked ? 0.7 : 0,
    };
    const terms = Object.entries(x).map(([key, v]) => ({ key, w: PRIOR[key], v, impact: PRIOR[key] * v }));
    const p = sigmoid(PRIOR.bias + terms.reduce((sum, t) => sum + t.impact, 0));

    out("hour").textContent = `${DAYS[weekday]} ${String(hour).padStart(2, "0")}:00`;
    out("days").textContent = String(days);
    out("craving").textContent = `${craving} of 5`;
    out("mood").textContent = `${mood} of 5`;
    out("session").textContent = `${session} min`;

    const percent = Math.round(p * 100);
    out("p").textContent = `${percent}%`;
    gauge.style.setProperty("--p", Math.max(1, percent));
    gauge.style.setProperty("--gauge", p < 0.2 ? "#a9c27c" : p < 0.5 ? "#f0c36b" : "#ff8a6b");

    const shown = terms.filter((t) => Math.abs(t.impact) > 0.005).sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact)).slice(0, 4);
    const fmt = (n) => (n < 0 ? "−" : "") + Math.abs(n).toFixed(2);
    out("formula").innerHTML = `P = σ(${fmt(PRIOR.bias)} ${shown.map((t) => `${t.w < 0 ? "−" : "+"} ${Math.abs(t.w).toFixed(1)}·${t.v.toFixed(2)}`).join(" ")}${terms.length > shown.length ? " + …" : ""}) = <b>${percent}%</b>`;

    const why = terms.filter((t) => t.impact > 0.15).sort((a, b) => b.impact - a.impact).slice(0, 3);
    const max = Math.max(...why.map((t) => t.impact), 0.01);
    out("why").innerHTML = why.length
      ? why.map((t) => `<li><span>${LABELS[t.key]}</span><i style="--w:${Math.round((t.impact / max) * 100)}%"></i><em>+${t.impact.toFixed(2)}</em></li>`).join("")
      : '<li><span class="lab-empty">Nothing stands out. Life stays quiet.</span></li>';
  };

  modelLab.addEventListener("input", update);
  update();
}

/* ---------- Inside Life: the crisis request, step by step like the server does it ---------- */
const flow = document.querySelector(".flow");

if (flow) {
  const token = flow.querySelector(".flow-token");
  const log = flow.querySelector(".flow-log");
  const AT = { search: [72, 61], ask: [246, 61], talk: [352, 197], decide: [89, 197], end: [58, 276] };
  const STEPS = [
    ["search", null, "We’re looking for a trusted person for you …", "search"],
    ["ask", "search-ask", "A trusted person was asked. 45 seconds to answer.", "offer"],
    ["search", "ask-search", "No answer. We’re asking someone else.", "retry"],
    ["ask", "search-ask", "The next trusted person was asked.", "offer"],
    ["talk", "ask-talk", "A trusted person is here for you. 5 minutes, anonymous.", "accepted"],
    ["decide", "talk-decide", "Five minutes are up. Keep talking? Both have to agree.", "decide"],
    ["talk", "decide-talk", "You’re talking on. Another 5 minutes.", "accepted"],
    ["decide", "talk-decide", "Five minutes are up. Keep talking? Both have to agree.", "decide"],
    ["end", "decide-end", "The chat has ended. Take care of yourself. 💙", "end"],
  ];
  let step = 0;
  let timer = null;

  const show = ([node, edge, text, kind]) => {
    flow.querySelectorAll(".is-active").forEach((el) => el.classList.remove("is-active"));
    flow.querySelector(`[data-node="${node}"]`).classList.add("is-active");
    if (edge) flow.querySelector(`[data-edge="${edge}"]`).classList.add("is-active");
    token.setAttribute("cx", AT[node][0]);
    token.setAttribute("cy", AT[node][1]);
    token.style.cx = `${AT[node][0]}px`;
    token.style.cy = `${AT[node][1]}px`;
    log.innerHTML = `${text}<small>server event · ${kind}</small>`;
  };
  const tick = () => {
    show(STEPS[step]);
    step = (step + 1) % STEPS.length;
    timer = setTimeout(tick, step === 0 ? 3400 : 2300);
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) show(STEPS[4]);
  else {
    new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) tick();
    }, { threshold: 0.3 }).observe(flow);
  }
}

/* ---------- Life recording: chapters ---------- */
const chapterNav = document.querySelector(".life-chapters");
const tourVideo = document.querySelector(".life-window video");

if (chapterNav && tourVideo) {
  const CHAPTERS = [
    ["Overview", 0], ["Statistics", 5], ["AI", 15.1], ["Community", 24.8], ["Crisis chat", 32.6],
    ["Focus", 67.4], ["Faith", 74], ["Settings", 78.6], ["Help window", 83.1],
  ];
  chapterNav.innerHTML = CHAPTERS.map(([label, t]) => `<button type="button" data-t="${t}">${label}</button>`).join("");
  const buttons = [...chapterNav.querySelectorAll("button")];
  chapterNav.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const jump = () => {
      tourVideo.currentTime = Number(button.dataset.t);
      tourVideo.play().catch(() => {});
    };
    // with preload="none" (phones) a seek is ignored until the metadata is there
    if (tourVideo.readyState >= 1) jump();
    else {
      tourVideo.preload = "auto";
      tourVideo.addEventListener("loadedmetadata", jump, { once: true });
      tourVideo.load();
    }
    if (window.matchMedia("(max-width: 760px)").matches) tourVideo.closest(".life-window")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  tourVideo.addEventListener("timeupdate", () => {
    const now = tourVideo.currentTime;
    let current = 0;
    CHAPTERS.forEach(([, t], i) => { if (now >= t) current = i; });
    buttons.forEach((b, i) => b.classList.toggle("is-current", i === current));
  });

  // The phone recording follows the same tour with its own timing. Map desktop time to phone time
  // chapter by chapter, so both always show the same part of the app.
  const phoneVideo = document.querySelector(".life-phone video");
  const PHONE_STARTS = [0, 5.2, 10.6, 23.2, 31.4, 66.2, 72.8, 77.4, 81.8];
  const DESK_END = 96.4, PHONE_END = 95.2;
  if (phoneVideo) {
    phoneVideo.loop = false;
    const phoneTimeFor = (t) => {
      let i = 0;
      CHAPTERS.forEach(([, start], k) => { if (t >= start) i = k; });
      const d0 = CHAPTERS[i][1], d1 = CHAPTERS[i + 1]?.[1] ?? DESK_END;
      const p0 = PHONE_STARTS[i], p1 = PHONE_STARTS[i + 1] ?? PHONE_END;
      return { at: p0 + ((t - d0) / (d1 - d0)) * (p1 - p0), rate: (p1 - p0) / (d1 - d0) };
    };
    const follow = () => {
      if (phoneVideo.readyState < 1) return;
      const { at, rate } = phoneTimeFor(tourVideo.currentTime);
      phoneVideo.playbackRate = Math.min(4, Math.max(0.25, rate));
      if (Math.abs(phoneVideo.currentTime - at) > 0.35) phoneVideo.currentTime = at;
      if (tourVideo.paused !== phoneVideo.paused) (tourVideo.paused ? phoneVideo.pause() : phoneVideo.play().catch(() => {}));
    };
    ["timeupdate", "seeked", "play", "pause"].forEach((type) => tourVideo.addEventListener(type, follow));
    phoneVideo.addEventListener("loadedmetadata", follow);
  }
}

/* ---------- Dev view: the page explains itself ---------- */
const devToggle = document.querySelector(".dev-toggle");
const devHud = document.querySelector(".dev-hud");
const devLayer = document.querySelector(".dev-layer");
const devTip = document.querySelector(".dev-tip");
const devHint = document.querySelector(".dev-hint");

// Web vitals are observed from the start, so the numbers are real when someone switches dev view on.
const vitals = { lcp: null, cls: 0, inp: null };
try {
  new PerformanceObserver((list) => { vitals.lcp = list.getEntries().at(-1).startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) vitals.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.interactionId) vitals.inp = Math.max(vitals.inp || 0, e.duration); }).observe({ type: "event", durationThreshold: 16, buffered: true });
} catch { /* older browsers: the HUD shows dashes */ }

if (devToggle && devHud && devLayer && devTip) {
  let on = false;
  let raf = 0;
  let hovered = null;
  const fpsHistory = [];
  let frames = 0;
  let last = performance.now();

  const SECTIONS = [".glass-nav", "#home", "#about-me", "#projects .section-heading", "#life", ".life-inside", ".project-grid", "#client-work", "#contact", ".site-footer"];
  const describe = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : el.classList[0] ? `.${el.classList[0]}` : ""}`;

  const rate = (value, good, ok) => (value == null ? "" : value <= good ? "is-good" : value <= ok ? "is-ok" : "is-poor");
  const setHud = (key, text, cls = "") => {
    const el = devHud.querySelector(`[data-hud="${key}"]`);
    el.textContent = text;
    el.className = cls;
  };

  const updateHud = () => {
    const nav = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    setHud("lcp", vitals.lcp == null ? "–" : `${(vitals.lcp / 1000).toFixed(2)}s`, rate(vitals.lcp, 2500, 4000));
    setHud("cls", vitals.cls.toFixed(3), rate(vitals.cls, 0.1, 0.25));
    setHud("inp", vitals.inp == null ? "–" : `${Math.round(vitals.inp)}ms`, rate(vitals.inp, 200, 500));
    const ttfb = nav ? nav.responseStart : null;
    setHud("ttfb", ttfb == null ? "–" : `${Math.round(ttfb)}ms`, rate(ttfb, 800, 1800));
    setHud("dom", document.getElementsByTagName("*").length.toLocaleString("en"));
    setHud("req", String(resources.length + 1));
    const code = [nav, ...resources].filter((e) => e && (e.entryType === "navigation" || /\.(css|js)(\?|$)/.test(e.name)))
      .reduce((sum, e) => sum + (e.encodedBodySize || e.transferSize || 0), 0);
    setHud("code", code ? `${Math.round(code / 1024)} KB` : "–");
  };

  const drawBoxes = () => {
    const boxes = SECTIONS.map((selector) => document.querySelector(selector)).filter(Boolean).map((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return "";
      return `<div class="dev-box" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"><span>${describe(el)} · ${Math.round(r.width)}×${Math.round(r.height)}</span></div>`;
    });
    if (hovered) {
      const r = hovered.getBoundingClientRect();
      const s = getComputedStyle(hovered);
      boxes.push(`<div class="dev-box is-hover" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px">
        <i class="dev-pad" style="inset:0;border-width:${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}"></i></div>`);
    }
    devLayer.innerHTML = boxes.join("");
  };

  const loop = (now) => {
    frames += 1;
    if (now - last >= 500) {
      const fps = Math.round((frames * 1000) / (now - last));
      frames = 0;
      last = now;
      fpsHistory.push(fps);
      if (fpsHistory.length > 40) fpsHistory.shift();
      setHud("fps", String(fps), "");
      devHud.querySelector('[data-hud="spark"]').setAttribute("points", fpsHistory.map((v, i) => `${(i / 39) * 120},${26 - (Math.min(v, 70) / 70) * 24}`).join(" "));
      updateHud();
    }
    drawBoxes();
    raf = requestAnimationFrame(loop);
  };

  // WCAG contrast of an element's text against the first solid background behind it
  const parse = (c) => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const backgroundOf = (el) => {
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const s = getComputedStyle(node);
      if (s.backgroundImage !== "none" && node !== document.body) return { image: true };
      const c = parse(s.backgroundColor);
      if ((c[3] ?? 1) > 0.9) return { color: c };
    }
    return { color: [247, 246, 240] };
  };
  const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

  const inspect = (event) => {
    const el = event.target;
    if (!(el instanceof Element) || el.closest(".dev-hud, .dev-toggle, .terminal") || el === document.body || el === document.documentElement) {
      hovered = null;
      devTip.hidden = true;
      return;
    }
    hovered = el;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    let contrast = "";
    if (hasText) {
      const bg = backgroundOf(el);
      if (bg.image) contrast = '<span class="tip-dim">contrast: on an image or gradient</span>';
      else {
        const [a, b] = [lum(parse(s.color)), lum(bg.color)];
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
        const pass = ratio >= (large ? 3 : 4.5);
        contrast = `contrast <span class="${pass ? "tip-pass" : "tip-fail"}">${ratio.toFixed(2)}:1 ${pass ? "✓ AA" : "✕ AA"}</span>`;
      }
    }
    devTip.innerHTML = `<b>${describe(el)}</b> <span class="tip-dim">${Math.round(r.width)}×${Math.round(r.height)}</span><br>
      ${hasText ? `${s.fontFamily.split(",")[0].replace(/"/g, "")} ${parseFloat(s.fontSize)}px / ${s.fontWeight}<br>
      <span class="tip-swatch" style="background:${s.color}"></span>${hex(parse(s.color))} · ${contrast}` : `<span class="tip-dim">display: ${s.display}${s.display.includes("grid") ? ` · ${s.gridTemplateColumns.split(" ").length} columns` : ""}</span>`}`;
    devTip.hidden = false;
    const x = Math.min(event.clientX + 16, innerWidth - devTip.offsetWidth - 10);
    const y = event.clientY + 18 + devTip.offsetHeight > innerHeight ? event.clientY - devTip.offsetHeight - 12 : event.clientY + 18;
    devTip.style.left = `${x}px`;
    devTip.style.top = `${y}px`;
  };

  const setDev = (next) => {
    on = next;
    devToggle.setAttribute("aria-pressed", String(on));
    document.body.classList.toggle("dev-mode", on);
    devHud.hidden = !on;
    devHint?.classList.remove("is-shown");
    localStorage.setItem("dev-hint-seen", "1");
    if (on) {
      updateHud();
      raf = requestAnimationFrame(loop);
      document.addEventListener("pointermove", inspect, { passive: true });
    } else {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", inspect);
      hovered = null;
      devLayer.innerHTML = "";
      devTip.hidden = true;
    }
  };
  window.toggleDevView = () => setDev(!on);

  devToggle.addEventListener("click", () => setDev(!on));
  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "d" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest?.("input, textarea, [contenteditable]") && !document.querySelector("dialog[open]")) setDev(!on);
  });

  if (devHint && !localStorage.getItem("dev-hint-seen")) {
    setTimeout(() => devHint.classList.add("is-shown"), 2200);
    setTimeout(() => devHint.classList.remove("is-shown"), 11000);
  }
}

/* ---------- Hero: a sunflower of numbers (phyllotaxis, golden angle, digits of φ) ---------- */
const bloomCanvas = document.querySelector(".hero-bloom");

if (bloomCanvas) {
  const ctx = bloomCanvas.getContext("2d");
  const PHI_DIGITS = "16180339887498948482045868343656381177203091798057628621354486227052604628189024497072072041893911374";
  const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // 137.508°
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#2f3a2a", "#5f6e4c", "#8a9a6c", "#b4b98f"];
  let seeds = [];
  let size = 0;
  let dpr = 1;
  let start = 0;
  let pointer = null;
  let running = false;
  let visible = true;
  let count = 1597; // a Fibonacci number, like the spirals it draws

  const layout = () => {
    const rect = bloomCanvas.getBoundingClientRect();
    size = rect.width;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    bloomCanvas.width = Math.round(size * dpr);
    bloomCanvas.height = Math.round(size * dpr);
    count = size < 520 ? 987 : 1597;
    const outer = size / 2 - 6;
    const inner = size * 0.33; // keep the portrait clear
    const c = outer / Math.sqrt(count);
    seeds = [];
    for (let n = 1; n <= count; n++) {
      const r = c * Math.sqrt(n);
      if (r < inner) continue;
      const a = n * GOLDEN;
      const t = (r - inner) / (outer - inner);
      seeds.push({
        n, r, a,
        x: size / 2 + r * Math.cos(a),
        y: size / 2 + r * Math.sin(a),
        dx: 0, dy: 0,
        digit: PHI_DIGITS[n % PHI_DIGITS.length],
        font: 6.5 + t * 6,
        color: n % 21 === 0 ? "#c96d4f" : COLORS[Math.min(3, Math.floor(t * 4))],
        alpha: 0.92 - t * 0.5,
        delay: t * 1100 + (n % 13) * 12,
      });
    }
  };

  const draw = (now) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let settling = false;
    for (const s of seeds) {
      const p = calm ? 1 : Math.min(1, Math.max(0, (now - start - s.delay) / 700));
      if (p <= 0) { settling = true; continue; }
      const ease = 1 - (1 - p) ** 3;
      if (p < 1) settling = true;
      // wind: seeds near the pointer lean away, then spring back
      let tx = 0, ty = 0;
      if (pointer) {
        const vx = s.x - pointer.x, vy = s.y - pointer.y;
        const d = Math.hypot(vx, vy);
        if (d < 110) {
          const push = (1 - d / 110) ** 2 * 26;
          tx = (vx / (d || 1)) * push;
          ty = (vy / (d || 1)) * push;
        }
      }
      s.dx += (tx - s.dx) * 0.16;
      s.dy += (ty - s.dy) * 0.16;
      if (Math.abs(s.dx) + Math.abs(s.dy) > 0.05) settling = true;
      const r = s.r * (0.82 + 0.18 * ease);
      const x = size / 2 + r * Math.cos(s.a) + s.dx;
      const y = size / 2 + r * Math.sin(s.a) + s.dy;
      ctx.globalAlpha = s.alpha * ease;
      ctx.fillStyle = s.color;
      ctx.font = `italic 500 ${s.font * (0.6 + 0.4 * ease)}px "Playfair Display", Georgia, serif`;
      ctx.fillText(s.digit, x, y);
    }
    ctx.globalAlpha = 1;
    return settling;
  };

  const loop = (now) => {
    const busy = draw(now);
    if ((busy || pointer) && visible) requestAnimationFrame(loop);
    else running = false;
  };
  const wake = () => {
    if (running || calm) return;
    running = true;
    requestAnimationFrame(loop);
  };
  const bloom = () => {
    start = performance.now();
    seeds.forEach((s) => { s.dx = 0; s.dy = 0; });
    calm ? draw(0) : wake();
  };

  const init = () => { layout(); bloom(); };
  (document.fonts?.ready || Promise.resolve()).then(init);
  new ResizeObserver(() => { layout(); calm ? draw(0) : wake(); }).observe(bloomCanvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(bloomCanvas);

  if (!calm) {
    window.addEventListener("pointermove", (event) => {
      const rect = bloomCanvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      pointer = x > -40 && y > -40 && x < rect.width + 40 && y < rect.height + 40 ? { x, y } : null;
      if (pointer) wake();
    }, { passive: true });
    document.querySelector(".hero-figure")?.addEventListener("click", bloom);
  }
}

/* ---------- Welcome back: the page remembers you (and your flame) ---------- */
(() => {
  const KEY = "reso-visits";
  let visits = { count: 0, last: 0 };
  try { visits = { ...visits, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* first visit */ }
  const now = Date.now();
  const returning = visits.count > 0 && now - visits.last > 30 * 60000; // a real return, not a reload
  localStorage.setItem(KEY, JSON.stringify({ count: visits.count + (now - visits.last > 30 * 60000 ? 1 : 0) || 1, last: now }));
  if (!returning) return;
  let flame = {};
  try { flame = JSON.parse(localStorage.getItem("reso-flame") || "{}"); } catch { /* none */ }
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const waiting = flame.days > 0 && flame.last !== today;
  const toast = document.createElement("div");
  toast.className = "welcome-back";
  toast.setAttribute("role", "status");
  toast.innerHTML = waiting
    ? `Welcome back. Your flame is at <b>${flame.days} ${flame.days === 1 ? "day" : "days"}</b> and waiting for today. <a href="#reso-motivation">Keep it burning</a>`
    : `Welcome back, visit number ${visits.count + 1}. Something new might be waiting in the projects.`;
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss");
  close.textContent = "×";
  close.addEventListener("click", () => toast.remove());
  toast.append(close);
  toast.querySelector("a")?.addEventListener("click", () => toast.remove());
  setTimeout(() => document.body.append(toast), 1800);
  setTimeout(() => toast.classList.add("is-leaving"), 14000);
  setTimeout(() => toast.remove(), 14600);
})();

/* ---------- Life stage: a soft light that follows the pointer ---------- */
const lifeLight = document.querySelector(".life-feature");
if (lifeLight && window.matchMedia("(hover: hover)").matches) {
  lifeLight.addEventListener("pointermove", (event) => {
    const rect = lifeLight.getBoundingClientRect();
    lifeLight.style.setProperty("--lx", `${event.clientX - rect.left}px`);
    lifeLight.style.setProperty("--ly", `${event.clientY - rect.top}px`);
  }, { passive: true });
}

/* touch screens have no hover: play the script-title moment once when a project scrolls into view */
if (!window.matchMedia("(hover: hover)").matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      entry.target.classList.add("is-scripted");
      setTimeout(() => entry.target.classList.remove("is-scripted"), 2600);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll(".showcase").forEach((el) => seen.observe(el));
}