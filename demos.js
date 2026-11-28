/* Live demos for the project showcases. No libraries: WebCrypto, canvas and a bit of math. */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion ? Math.min(ms, 60) : ms));
const hex = (bytes, n = 6) => [...new Uint8Array(bytes)].slice(0, n).map((b) => b.toString(16).padStart(2, "0")).join("");
const b64 = (bytes, n = 22) => btoa(String.fromCharCode(...new Uint8Array(bytes))).slice(0, n);

/* ================= Jeanne d'Arc: end-to-end encryption, the same scheme as the app =================
   per recipient: fresh ephemeral X25519 key → shared secret → HKDF-SHA256 (salt = ephemeral public key,
   info = "reso-chat-v1|group|sender|recipient") → AES-256-GCM with that context as authenticated data. */
const cryptoDemo = document.querySelector(".crypto-demo");

if (cryptoDemo && window.crypto?.subtle) {
  const subtle = crypto.subtle;
  const form = cryptoDemo.querySelector(".crypto-compose");
  const input = cryptoDemo.querySelector("#crypto-text");
  const sendButton = form.querySelector("button");
  const cipherView = cryptoDemo.querySelector("[data-cipher]");
  const tamperButton = cryptoDemo.querySelector(".crypto-tamper");
  const steps = cryptoDemo.querySelector(".crypto-steps");
  const members = ["mara", "tobi"];
  const GROUP = "squad-7";
  const enc = new TextEncoder();
  let curve = { name: "X25519" };
  const keys = {};
  let lastPayload = null;

  const step = (html, kind = "") => {
    const li = document.createElement("li");
    if (kind) li.className = kind;
    li.innerHTML = html;
    steps.append(li);
    return li;
  };
  const plainOf = (member) => cryptoDemo.querySelector(`[data-member="${member}"] [data-plain]`);
  const nodeOf = (member) => cryptoDemo.querySelector(`[data-member="${member}"]`);

  const newPair = () => subtle.generateKey(curve, true, ["deriveBits"]);
  const sharedKey = async (privateKey, publicKey, salt, info) => {
    const secret = await subtle.deriveBits({ name: curve.name, public: publicKey }, privateKey, 256);
    const ikm = await subtle.importKey("raw", secret, "HKDF", false, ["deriveKey"]);
    return subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info }, ikm, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  };
  const context = (member) => enc.encode(`reso-chat-v1|${GROUP}|you|${member}`);

  const ready = (async () => {
    try { await subtle.generateKey({ name: "X25519" }, true, ["deriveBits"]); }
    catch { curve = { name: "ECDH", namedCurve: "P-256" }; } // older browsers: same flow on P-256
    for (const member of members) keys[member] = await newPair();
  })();

  const decryptFor = async (member, envelope) => {
    const ephemeral = await subtle.importKey("raw", envelope.ephemeralKey, curve, false, []);
    const key = await sharedKey(keys[member].privateKey, ephemeral, envelope.ephemeralKey, context(member));
    const clear = await subtle.decrypt({ name: "AES-GCM", iv: envelope.nonce, additionalData: context(member) }, key, envelope.cipherText);
    return new TextDecoder().decode(clear);
  };

  const showServer = (payload) => {
    const lines = Object.entries(payload.recipients).map(([member, e]) =>
      `  "${member}": {\n    "ephemeralKey": "${b64(e.ephemeralKey)}…",\n    "nonce": "${b64(e.nonce, 16)}",\n    "cipherText": "${b64(e.cipherText, 26)}…"\n  }`);
    cipherView.textContent = `{ "version": 1, "recipients": {\n${lines.join(",\n")}\n} }`;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim() || "Meet at the fountain at 8";
    sendButton.disabled = true;
    tamperButton.disabled = true;
    steps.replaceChildren();
    cryptoDemo.classList.remove("is-delivered", "is-tampered");
    members.forEach((m) => { plainOf(m).textContent = "waiting …"; nodeOf(m).classList.remove("is-open", "is-rejected"); });
    cipherView.textContent = "…";
    await ready;
    if (curve.name !== "X25519") step("Your browser has no X25519 yet, so this run uses ECDH on P-256. Same flow.", "is-dim");

    cryptoDemo.classList.add("is-sending");
    const payload = { version: 1, recipients: {} };
    for (const member of members) {
      const ephemeral = await newPair();
      const ephemeralKey = await subtle.exportKey("raw", ephemeral.publicKey);
      const recipientKey = keys[member].publicKey;
      const key = await sharedKey(ephemeral.privateKey, recipientKey, ephemeralKey, context(member));
      const nonce = crypto.getRandomValues(new Uint8Array(12));
      const cipherText = await subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: context(member) }, key, enc.encode(text));
      payload.recipients[member] = { ephemeralKey, nonce, cipherText };
      step(`<b>${({ mara: "Viper", tobi: "Echo" })[member]}</b>: fresh one-time key <code>${hex(ephemeralKey)}…</code>, shared secret, HKDF, AES-256-GCM → <code>${cipherText.byteLength}</code> bytes incl. 16-byte tag`);
      await wait(520);
    }
    showServer(payload);
    lastPayload = payload;
    step("Sent. The server stores the envelopes, but has no key to open them.", "is-dim");
    await wait(700);
    cryptoDemo.classList.remove("is-sending");

    for (const member of members) {
      const clear = await decryptFor(member, payload.recipients[member]);
      plainOf(member).textContent = clear;
      nodeOf(member).classList.add("is-open");
      await wait(380);
    }
    step("Viper and Echo open their own envelope with their private key. Done.", "is-ok");
    cryptoDemo.classList.add("is-delivered");
    sendButton.disabled = false;
    tamperButton.disabled = false;
  });

  tamperButton.addEventListener("click", async () => {
    if (!lastPayload) return;
    tamperButton.disabled = true;
    const forged = new Uint8Array(lastPayload.recipients.tobi.cipherText.slice(0));
    forged[2] ^= 0x01; // flip one single bit
    lastPayload.recipients.tobi.cipherText = forged.buffer;
    showServer(lastPayload);
    cryptoDemo.classList.add("is-tampered");
    step("The server flips <b>one bit</b> in Echo’s ciphertext and passes it on …", "is-dim");
    await wait(600);
    try {
      plainOf("tobi").textContent = await decryptFor("tobi", lastPayload.recipients.tobi);
    } catch {
      plainOf("tobi").textContent = "✕ rejected";
      nodeOf("tobi").classList.remove("is-open");
      nodeOf("tobi").classList.add("is-rejected");
      step("Echo’s phone refuses it: the GCM tag doesn’t match. A forged message is never shown.", "is-bad");
    }
  });
}

/* ================= Reşo Motivation: your own flame, kept on this device ================= */
const flameCard = document.querySelector(".flame-card");

if (flameCard) {
  const KEY = "reso-flame";
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const yesterday = () => dayKey(new Date(Date.now() - 86400000));
  const button = flameCard.querySelector(".flame-checkin");
  const hint = flameCard.querySelector(".flame-hint");
  let state = { days: 0, last: "" };
  try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* fresh start */ }

  const render = (preview = null) => {
    const days = preview ?? state.days;
    const level = Math.min(days, 10);
    flameCard.style.setProperty("--flame", String(level));
    flameCard.classList.toggle("is-max", level >= 10);
    flameCard.querySelector("[data-flame-days]").textContent = String(days);
    flameCard.querySelector("[data-flame-label]").textContent = days === 1 ? "day in a row" : "days in a row";
    flameCard.querySelectorAll(".flame-dots li").forEach((dot, i) => dot.classList.toggle("is-lit", i < level));
    const done = state.last === dayKey();
    button.disabled = done && preview === null;
    button.textContent = done ? "Checked in today ✓" : "Check in for today";
  };

  if (state.last && state.last !== dayKey() && state.last !== yesterday() && state.days > 0) {
    state.days = 0;
    hint.textContent = "You missed a day, so it starts over. Just like in the app.";
  } else if (state.last === dayKey()) {
    hint.textContent = "See you tomorrow. Miss a day and it starts over.";
  }
  render();

  button.addEventListener("click", () => {
    if (state.last === dayKey()) return;
    state.days = state.last === yesterday() ? state.days + 1 : 1;
    state.last = dayKey();
    localStorage.setItem(KEY, JSON.stringify(state));
    flameCard.classList.remove("is-pop");
    void flameCard.offsetWidth;
    flameCard.classList.add("is-pop");
    hint.textContent = state.days >= 10 ? "Ten days. That’s the brightest it gets." : "Nice. Come back tomorrow and it grows.";
    render();
  });

  // let people see a full flame without waiting ten days
  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "flame-preview";
  preview.textContent = "Preview day 10";
  hint.after(preview);
  let previewing = null;
  preview.addEventListener("click", () => {
    clearInterval(previewing);
    let d = state.days;
    previewing = setInterval(() => {
      d += 1;
      render(Math.min(d, 10));
      if (d >= 10) {
        clearInterval(previewing);
        setTimeout(() => render(), 2600);
      }
    }, reducedMotion ? 10 : 180);
  });
}

/* ================= Reşo Agent Clicker: template matching, live =================
   Grayscale, normalized cross-correlation (OpenCV's TM_CCOEFF_NORMED), threshold 0.80,
   then a smoothstep mouse path with a slight curve, like the app. */
const cvDemo = document.querySelector(".cv-demo");

if (cvDemo) {
  const canvas = cvDemo.querySelector(".cv-canvas");
  const heat = cvDemo.querySelector(".cv-heat");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const hctx = heat.getContext("2d");
  const box = cvDemo.querySelector(".cv-box");
  const cursor = cvDemo.querySelector(".cv-cursor");
  const readout = cvDemo.querySelector(".cv-readout");
  const runButton = cvDemo.querySelector(".cv-run");
  const templatesEl = cvDemo.querySelector(".cv-templates");
  const W = canvas.width, H = canvas.height, TILE = 64, SCALE = 0.5, THRESHOLD = 0.8;

  // ---- icons, drawn with paths so the demo needs no image files ----
  const ICONS = {
    star: ["#f4b740", (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 21, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)); } c.closePath(); c.fill(); }],
    heart: ["#e2574c", (c) => { c.beginPath(); c.moveTo(32, 48); c.bezierCurveTo(8, 34, 14, 14, 32, 24); c.bezierCurveTo(50, 14, 56, 34, 32, 48); c.fill(); }],
    play: ["#3d7be0", (c) => { c.beginPath(); c.moveTo(24, 16); c.lineTo(48, 32); c.lineTo(24, 48); c.closePath(); c.fill(); }],
    check: ["#3aa36b", (c) => { c.lineWidth = 7; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(18, 33); c.lineTo(28, 43); c.lineTo(47, 21); c.stroke(); }],
    mail: ["#f08a3c", (c) => { c.fillRect(14, 20, 36, 25); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 21); c.lineTo(32, 35); c.lineTo(50, 21); c.stroke(); }],
    bolt: ["#8b5cf6", (c) => { c.beginPath(); c.moveTo(36, 10); c.lineTo(18, 36); c.lineTo(31, 36); c.lineTo(27, 54); c.lineTo(46, 27); c.lineTo(33, 27); c.closePath(); c.fill(); }],
    cloud: ["#4fb3d9", (c) => { c.beginPath(); c.arc(25, 36, 9, 0, 7); c.arc(34, 29, 12, 0, 7); c.arc(43, 37, 8, 0, 7); c.fill(); c.fillRect(25, 37, 18, 8); }],
    chat: ["#14a39a", (c) => { c.beginPath(); c.roundRect(14, 16, 36, 25, 8); c.fill(); c.beginPath(); c.moveTo(22, 40); c.lineTo(20, 50); c.lineTo(32, 40); c.fill(); }],
    gear: ["#6b7280", (c) => { c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 15 : 21, a = i * Math.PI / 8; c.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)); } c.closePath(); c.fill(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(32, 32, 6, 0, 7); c.fill(); c.globalCompositeOperation = "source-over"; }],
    music: ["#e05fa0", (c) => { c.beginPath(); c.arc(24, 44, 6, 0, 7); c.arc(42, 40, 6, 0, 7); c.fill(); c.fillRect(28, 16, 4, 28); c.fillRect(46, 12, 4, 28); c.fillRect(28, 14, 22, 6); }],
    leaf: ["#5c8a3a", (c) => { c.beginPath(); c.moveTo(16, 48); c.bezierCurveTo(16, 18, 40, 14, 50, 14); c.bezierCurveTo(50, 32, 40, 50, 16, 48); c.fill(); }],
    camera: ["#374151", (c) => { c.beginPath(); c.roundRect(12, 22, 40, 26, 6); c.fill(); c.fillRect(24, 17, 14, 7); c.fillStyle = "#cbd5e1"; c.beginPath(); c.arc(32, 35, 8, 0, 7); c.fill(); }],
  };
  const NAMES = Object.keys(ICONS);
  const glyphColor = "rgba(255,255,255,.95)";

  const drawIcon = (c, name, x, y) => {
    const [color, paint] = ICONS[name];
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.beginPath(); c.roundRect(2, 2, TILE - 4, TILE - 4, 14); c.fill();
    c.fillStyle = glyphColor; c.strokeStyle = glyphColor;
    paint(c);
    c.restore();
  };

  const slots = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) slots.push({ x: 38 + col * 96, y: 26 + row * 104 });
  let layout = [];
  let target = "mail";
  let cursorPos = { x: W * 0.82, y: H * 0.82 };
  let busy = false;

  const shuffle = () => {
    const free = slots.map((s, i) => i).sort(() => Math.random() - 0.5);
    const icons = [...NAMES].sort(() => Math.random() - 0.5).slice(0, 12);
    layout = icons.map((name, i) => {
      const s = slots[free[i]];
      return { name, x: s.x + Math.round(Math.random() * 12 - 6), y: s.y + Math.round(Math.random() * 10 - 5) };
    });
    if (!layout.some((t) => t.name === target)) layout[0].name = target;
  };

  const drawScene = () => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#e9efe9"); g.addColorStop(1, "#cfdcd4");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.15, 140, 0, 7); ctx.fill();
    for (const t of layout) {
      drawIcon(ctx, t.name, t.x, t.y);
      ctx.fillStyle = "#2f3a2a"; ctx.font = "500 11px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(t.name, t.x + TILE / 2, t.y + TILE + 13);
    }
    ctx.fillStyle = "rgba(28,33,25,.82)"; ctx.fillRect(0, H - 30, W, 30);
    ctx.fillStyle = "#e9efe9"; ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText("demo desktop", 14, H - 11);
    // a little sensor noise, so the match is never pixel-perfect
    const img = ctx.getImageData(0, 0, W, H);
    for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 18; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    ctx.putImageData(img, 0, 0);
  };

  // grayscale at half resolution, like a cheap screen grab
  const gray = (source, w, h) => {
    const off = new OffscreenCanvas(w, h);
    const o = off.getContext("2d", { willReadFrequently: true });
    o.drawImage(source, 0, 0, w, h);
    const d = o.getImageData(0, 0, w, h).data;
    const out = new Float32Array(w * h);
    for (let i = 0; i < out.length; i++) out[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    return out;
  };
  const templateGray = (name) => {
    const t = new OffscreenCanvas(TILE, TILE);
    const c = t.getContext("2d");
    c.fillStyle = "#dde6df"; c.fillRect(0, 0, TILE, TILE);
    drawIcon(c, name, 0, 0);
    return gray(t, TILE * SCALE, TILE * SCALE);
  };

  // TM_CCOEFF_NORMED: zero-mean cross-correlation divided by both standard deviations
  const match = (scene, sw, sh, tpl, tw, th) => {
    const n = tw * th;
    let tMean = 0; for (const v of tpl) tMean += v; tMean /= n;
    const t0 = new Float32Array(n); let tNorm = 0;
    for (let i = 0; i < n; i++) { t0[i] = tpl[i] - tMean; tNorm += t0[i] * t0[i]; }
    tNorm = Math.sqrt(tNorm);
    // integral images give each window's sum and sum of squares in O(1)
    const iw = sw + 1;
    const S = new Float64Array(iw * (sh + 1)), Q = new Float64Array(iw * (sh + 1));
    for (let y = 0; y < sh; y++) {
      let rs = 0, rq = 0;
      for (let x = 0; x < sw; x++) {
        const v = scene[y * sw + x]; rs += v; rq += v * v;
        S[(y + 1) * iw + x + 1] = S[y * iw + x + 1] + rs;
        Q[(y + 1) * iw + x + 1] = Q[y * iw + x + 1] + rq;
      }
    }
    const rw = sw - tw + 1, rh = sh - th + 1;
    const result = new Float32Array(rw * rh);
    for (let y = 0; y < rh; y++) {
      for (let x = 0; x < rw; x++) {
        const a = y * iw + x, b = a + tw, c = (y + th) * iw + x, d = c + tw;
        const sum = S[d] - S[b] - S[c] + S[a];
        const sq = Q[d] - Q[b] - Q[c] + Q[a];
        const varW = sq - (sum * sum) / n;
        if (varW < 1e-3) { result[y * rw + x] = 0; continue; }
        let cross = 0;
        for (let j = 0; j < th; j++) {
          const row = (y + j) * sw + x, trow = j * tw;
          for (let i = 0; i < tw; i++) cross += scene[row + i] * t0[trow + i];
        }
        result[y * rw + x] = cross / (Math.sqrt(varW) * tNorm);
      }
    }
    return { result, rw, rh };
  };

  const renderTemplates = () => {
    templatesEl.replaceChildren(...["mail", "bolt", "chat", "star", ...(["mail", "bolt", "chat", "star"].includes(target) ? [] : [target])].map((name) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `cv-template${name === target ? " is-active" : ""}`;
      b.setAttribute("aria-label", `Find ${name}`);
      b.setAttribute("aria-pressed", String(name === target));
      const c = document.createElement("canvas");
      c.width = TILE; c.height = TILE;
      drawIcon(c.getContext("2d"), name, 0, 0);
      b.append(c);
      b.addEventListener("click", () => { if (busy) return; target = name; renderTemplates(); run(); });
      return b;
    }));
  };

  const place = (el, x, y) => { el.style.left = `${(x / W) * 100}%`; el.style.top = `${(y / H) * 100}%`; };
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const glide = (to) => new Promise((resolve) => {
    const from = { ...cursorPos };
    const dx = to.x - from.x, dy = to.y - from.y, dist = Math.hypot(dx, dy) || 1;
    const bend = Math.min(60, dist * 0.18) * (Math.random() < 0.5 ? -1 : 1); // the app's slight curve, a bit exaggerated
    const nx = -dy / dist, ny = dx / dist;
    const duration = reducedMotion ? 1 : 520 + dist * 0.9;
    const t0 = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / duration), e = smoothstep(t), arc = Math.sin(Math.PI * e) * bend;
      cursorPos = { x: from.x + dx * e + nx * arc, y: from.y + dy * e + ny * arc };
      place(cursor, cursorPos.x, cursorPos.y);
      if (t < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });

  const drawHeat = async (res) => {
    const { result, rw, rh } = res;
    heat.width = rw; heat.height = rh;
    const img = hctx.createImageData(rw, rh);
    for (let i = 0; i < result.length; i++) {
      const s = Math.max(0, result[i]);
      img.data[i * 4] = 255; img.data[i * 4 + 1] = Math.round(90 + 140 * s); img.data[i * 4 + 2] = 40;
      img.data[i * 4 + 3] = Math.round(255 * s ** 2.2);
    }
    heat.style.width = `${(rw / (W * SCALE)) * 100}%`;
    heat.style.height = `${(rh / (H * SCALE)) * 100}%`;
    const rows = 14;
    for (let r = 1; r <= rows; r++) { // sweep it in, top to bottom
      hctx.putImageData(img, 0, 0, 0, 0, rw, Math.ceil((rh * r) / rows));
      cvDemo.style.setProperty("--scan", `${(r / rows) * 100}%`);
      await wait(45);
    }
  };

  const run = async () => {
    if (busy) return;
    busy = true;
    runButton.disabled = true;
    box.hidden = true;
    cvDemo.classList.remove("is-clicked");
    shuffle();
    drawScene();
    hctx.clearRect(0, 0, heat.width, heat.height);
    cvDemo.classList.add("is-scanning");
    readout.textContent = `Grabbing the screen and looking for “${target}” …`;
    await wait(250);

    const sw = W * SCALE, sh = H * SCALE, tw = TILE * SCALE;
    const t0 = performance.now();
    const res = match(gray(canvas, sw, sh), sw, sh, templateGray(target), tw, tw);
    const ms = performance.now() - t0;
    let best = -1, bestAt = 0;
    res.result.forEach((v, i) => { if (v > best) { best = v; bestAt = i; } });
    const bx = (bestAt % res.rw) / SCALE, by = Math.floor(bestAt / res.rw) / SCALE;
    // runner-up: the best score that isn't the same spot
    let second = -1;
    res.result.forEach((v, i) => {
      const x = (i % res.rw) / SCALE, y = Math.floor(i / res.rw) / SCALE;
      if (Math.abs(x - bx) > TILE * 0.6 || Math.abs(y - by) > TILE * 0.6) second = Math.max(second, v);
    });
    await drawHeat(res);
    cvDemo.classList.remove("is-scanning");

    if (best < THRESHOLD) {
      readout.textContent = `Best score ${best.toFixed(2)}, below the 0.80 line, so it doesn’t click.`;
    } else {
      place(box, bx, by);
      box.style.width = `${(TILE / W) * 100}%`;
      box.style.height = `${(TILE / H) * 100}%`;
      box.dataset.score = best.toFixed(2);
      box.hidden = false;
      await glide({ x: bx + TILE / 2, y: by + TILE / 2 });
      cvDemo.classList.add("is-clicked");
      readout.innerHTML = `Found <b>${target}</b> at (${Math.round(bx)}, ${Math.round(by)}) with confidence <b>${best.toFixed(2)}</b>. Runner-up ${second.toFixed(2)}. ${res.result.length.toLocaleString("en")} positions checked in ${Math.round(ms)} ms.`;
    }
    runButton.disabled = false;
    busy = false;
  };

  // teach it: click any icon on the screen, it learns that one and finds it again on a shuffled screen
  canvas.addEventListener("click", (event) => {
    if (busy) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W, y = ((event.clientY - rect.top) / rect.height) * H;
    const hit = layout.find((t) => x >= t.x && x <= t.x + TILE && y >= t.y && y <= t.y + TILE);
    if (!hit) return;
    target = hit.name;
    renderTemplates();
    readout.textContent = `Learned “${hit.name}”. Shuffling the screen and finding it again …`;
    setTimeout(run, 500);
  });
  runButton.addEventListener("click", run);

  shuffle();
  drawScene();
  renderTemplates();
  place(cursor, cursorPos.x, cursorPos.y);
  // run once when it first scrolls into view
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    setTimeout(run, 400);
  }, { threshold: 0.45 }).observe(cvDemo);
}

/* ================= Agent Clicker: robot cursor vs. the app's eased Bézier path =================
   From logic.py: control points at 30 % and 72 % of the way with a perpendicular bend (MOUSE_CURVE_PX,
   tiny in the app, ×40 here so it can be seen), time eased with smoothstep, 60 steps per second. */
const duel = document.querySelector(".motion-duel");

if (duel) {
  const canvas = duel.querySelector(".duel-canvas");
  const c = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height, GRAPH = 56;
  let raf = 0;

  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  };
  const smooth = (t) => t * t * (3 - 2 * t);

  const play = () => {
    cancelAnimationFrame(raf);
    const start = { x: 40, y: 40 + Math.random() * 60 };
    const end = { x: W - 70, y: 30 + Math.random() * 80 };
    const dx = end.x - start.x, dy = end.y - start.y, dist = Math.hypot(dx, dy);
    const nx = -dy / dist, ny = dx / dist;
    const bend = 0.75 * 40 * (Math.random() < 0.5 ? -1 : 1);
    const p1 = { x: start.x + dx * 0.3 + nx * bend, y: start.y + dy * 0.3 + ny * bend };
    const p2 = { x: start.x + dx * 0.72 - nx * bend * 0.65, y: start.y + dy * 0.72 - ny * bend * 0.65 };
    const handAt = (t) => { const e = smooth(t); return { x: bez(start.x, p1.x, p2.x, end.x, e), y: bez(start.y, p1.y, p2.y, end.y, e) }; };
    const robotAt = (t) => ({ x: start.x + dx * t, y: start.y + dy * t });
    const duration = reducedMotion ? 1 : 1400;
    const trailR = [], trailH = [];
    const t0 = performance.now();

    const arrow = (p, color) => {
      c.save(); c.translate(p.x, p.y); c.fillStyle = color; c.strokeStyle = "#fff"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.lineTo(4.5, 12); c.lineTo(8, 19); c.lineTo(10.5, 18); c.lineTo(7, 11); c.lineTo(12.5, 11); c.closePath();
      c.fill(); c.stroke(); c.restore();
    };
    const line = (pts, color, width) => {
      c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
    };

    const frame = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const r = robotAt(t), h = handAt(t);
      trailR.push(r); trailH.push(h);
      c.clearRect(0, 0, W, H);
      const plot = H - GRAPH - 10;
      c.fillStyle = "#f4f2ec"; c.fillRect(0, 0, W, plot);
      // target button
      c.fillStyle = "#2f6fe4"; c.beginPath(); c.roundRect(end.x - 10, end.y - 8, 70, 30, 8); c.fill();
      c.fillStyle = "#fff"; c.font = "600 12px system-ui, sans-serif"; c.fillText("Start", end.x + 8, end.y + 12);
      line(trailR, "rgba(120,120,120,.45)", 2);
      line(trailH, "rgba(201,109,79,.85)", 2.5);
      arrow(r, "#8a8a8a");
      arrow(h, "#c96d4f");
      // speed over time: flat for the robot, a soft hill for the hand
      c.fillStyle = "#fff"; c.fillRect(0, plot + 10, W, GRAPH);
      c.fillStyle = "#8d927f"; c.font = "500 10px system-ui, sans-serif"; c.fillText("speed over time", 8, plot + 22);
      // exact speed curves: constant for the robot, smoothstep's 6t(1-t) for the hand
      const x0 = 110, gw = W - 130, base = plot + 10 + GRAPH - 8, top = GRAPH - 18;
      const curve = (fn, color) => {
        c.strokeStyle = color; c.lineWidth = 2; c.beginPath();
        for (let i = 0; i <= 60; i++) { const s = (i / 60) * t; const y = base - (fn(s) / 1.5) * top; i ? c.lineTo(x0 + s * gw, y) : c.moveTo(x0, y); }
        c.stroke();
      };
      curve(() => 1, "rgba(120,120,120,.7)");
      curve((s) => 6 * s * (1 - s), "#c96d4f");      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };

  duel.querySelector(".duel-replay").addEventListener("click", play);
  new IntersectionObserver(([entry]) => { if (entry.isIntersecting) play(); }, { threshold: 0.6 }).observe(canvas);
}

/* ================= Motivation: a 25-minute focus session, played in ten seconds ================= */
const focusCard = document.querySelector(".focus-card");

if (focusCard) {
  const ring = focusCard.querySelector(".focus-ring");
  const time = focusCard.querySelector("[data-focus-time]");
  const state = focusCard.querySelector("[data-focus-state]");
  const button = focusCard.querySelector(".focus-start");
  const coach = focusCard.querySelector(".focus-coach");
  const LINES = [
    "25 minutes, done. That’s one more promise kept to yourself.",
    "Focus is a muscle. You just trained it. Take five, then go again?",
    "Look at that. The hardest part was starting, and you did.",
  ];
  let raf = 0;
  button.addEventListener("click", () => {
    cancelAnimationFrame(raf);
    coach.hidden = true;
    button.disabled = true;
    focusCard.classList.add("is-running");
    state.textContent = "focusing";
    const total = 25 * 60, ms = reducedMotion ? 300 : 10000, t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      const left = Math.round(total * (1 - p));
      time.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
      ring.style.setProperty("--p", `${p * 360}deg`);
      if (p < 1) { raf = requestAnimationFrame(tick); return; }
      focusCard.classList.remove("is-running");
      focusCard.classList.add("is-done");
      state.textContent = "session saved";
      coach.querySelector("[data-coach]").textContent = LINES[Math.floor(Math.random() * LINES.length)];
      coach.hidden = false;
      button.disabled = false;
      button.textContent = "Again";
    };
    raf = requestAnimationFrame(tick);
  });
}

/* ================= Jeanne d'Arc: a living map =================
   Colors, ranks, ping types and codenames are the app's own (main.dart, map.dart, server.js):
   the General is always #FF3B30, officers get their own color, soldiers wear their officer's. */
const mapDemo = document.querySelector(".map-demo");

if (mapDemo) {
  const canvas = mapDemo.querySelector(".map-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const feed = mapDemo.querySelector(".map-feed");
  const PINGS = {
    meet: { label: "Meetup", color: "#82C8FF", moves: true },
    help: { label: "Help needed", color: "#FF7979", moves: true },
    caution: { label: "Caution", color: "#FFC46B", moves: false },
    safe: { label: "Safe arrival", color: "#9BE3C0", moves: false },
    regroup: { label: "Regroup", color: "#C3A1FF", moves: true },
  };
  const members = [
    { name: "Falcon", rank: "general", color: "#FF3B30", x: 330, y: 230 },
    { name: "Viper", rank: "officer", color: "#4FA3FF", x: 190, y: 140, squad: "viper" },
    { name: "Echo", rank: "soldier", color: "#4FA3FF", x: 150, y: 190, squad: "viper" },
    { name: "Nomad", rank: "soldier", color: "#4FA3FF", x: 230, y: 95, squad: "viper" },
    { name: "Storm", rank: "officer", color: "#E7B84A", x: 520, y: 300, squad: "storm" },
    { name: "Wolf", rank: "soldier", color: "#E7B84A", x: 575, y: 250, squad: "storm" },
  ].map((m) => ({ ...m, tx: m.x, ty: m.y, home: { x: m.x, y: m.y }, heading: 0, ack: false, lit: 0 }));
  let pingType = "meet", audience = "all";
  let spot = { x: 360, y: 180 };
  let ping = null;
  let raf = 0, visible = false;

  // a stylised night map: blocks, streets, a river and a park, drawn once
  const base = document.createElement("canvas");
  base.width = W; base.height = H;
  (() => {
    const b = base.getContext("2d");
    b.fillStyle = "#0A1018"; b.fillRect(0, 0, W, H);
    b.fillStyle = "#101a24";
    for (let y = 12; y < H; y += 62) for (let x = (y / 62) % 2 ? 20 : 50; x < W; x += 84) b.fillRect(x, y, 66, 46);
    b.fillStyle = "rgba(155,227,192,.08)"; b.beginPath(); b.ellipse(560, 110, 95, 60, -0.3, 0, 7); b.fill();
    b.strokeStyle = "rgba(130,200,255,.18)"; b.lineWidth = 16; b.lineCap = "round";
    b.beginPath(); b.moveTo(-10, 330); b.bezierCurveTo(180, 280, 300, 400, 470, 360); b.bezierCurveTo(600, 330, 660, 380, W + 10, 350); b.stroke();
    b.strokeStyle = "#1A2634"; b.lineWidth = 6;
    [[0, 70, W, 110], [0, 250, W, 210], [120, 0, 160, H], [420, 0, 380, H], [620, 0, 650, H]].forEach(([x1, y1, x2, y2]) => { b.beginPath(); b.moveTo(x1, y1); b.lineTo(x2, y2); b.stroke(); });
  })();

  const recipients = () => members.filter((m) => m.rank !== "general" && (
    audience === "all" || (audience === "officers" && m.rank === "officer") ||
    (audience === "soldiers" && m.rank === "soldier") || (audience === "viper" && m.squad === "viper")));

  const draw = (now) => {
    ctx.drawImage(base, 0, 0);
    if (ping) {
      const age = (now - ping.t) / 1000;
      // ripples, like the app's pulsing ping
      for (let k = 0; k < 3; k++) {
        const r = ((age * 60 + k * 40) % 120);
        ctx.strokeStyle = ping.color; ctx.globalAlpha = Math.max(0, 1 - r / 120) * 0.7; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ping.x, ping.y, r, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = ping.color + "38"; ctx.beginPath(); ctx.arc(ping.x, ping.y, 19, 0, 7); ctx.fill();
      ctx.strokeStyle = ping.color; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = ping.color; ctx.beginPath(); ctx.arc(ping.x, ping.y, 5, 0, 7); ctx.fill();
      // glowing edge around the map while a ping is new (the app's _PingEdgePainter)
      const pulse = 0.5 + 0.5 * Math.sin(age * Math.PI / 1.25);
      ctx.strokeStyle = ping.color; ctx.globalAlpha = 0.35 + 0.4 * pulse; ctx.lineWidth = 5 + 2 * pulse;
      ctx.shadowColor = ping.color; ctx.shadowBlur = 7 + 7 * pulse;
      ctx.strokeRect(3, 3, W - 6, H - 6);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = "rgba(155,227,192,.6)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(spot.x, spot.y, 14, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const m of members) {
      // wander a little, or walk to the ping
      if (Math.hypot(m.tx - m.x, m.ty - m.y) < 2 && !ping?.targets.has(m)) { m.tx = m.home.x + (Math.random() - 0.5) * 40; m.ty = m.home.y + (Math.random() - 0.5) * 30; }
      const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
      const speed = ping?.targets.has(m) && ping.moves ? 1.3 : 0.25;
      if (d > 1) { m.x += (dx / d) * speed; m.y += (dy / d) * speed; m.heading = Math.atan2(dy, dx); }
      const dim = ping && !ping.targets.has(m) && m.rank !== "general";
      ctx.globalAlpha = dim ? 0.35 : 1;
      if (m.lit > 0) { ctx.fillStyle = m.color + "40"; ctx.beginPath(); ctx.arc(m.x, m.y, 13 + m.lit * 8, 0, 7); ctx.fill(); m.lit = Math.max(0, m.lit - 0.02); }
      ctx.fillStyle = m.color; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(m.x, m.y, 11, 0, 7); ctx.fill(); ctx.stroke();
      // heading arrow, rank glyph and name pill like map.dart
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.heading);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(12, -4); ctx.lineTo(12, 4); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#fff"; ctx.font = "700 9px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(m.rank === "general" ? "★" : m.rank === "officer" ? "◆" : "•", m.x, m.y + 0.5);
      const w = ctx.measureText(m.name).width + 12;
      ctx.fillStyle = "rgba(18,27,38,.93)"; ctx.beginPath(); ctx.roundRect(m.x - w / 2, m.y + 15, w, 15, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(m.name, m.x, m.y + 22.5);
      if (m.ack) { ctx.fillStyle = "#9BE3C0"; ctx.font = "700 11px system-ui"; ctx.fillText("✓", m.x + 14, m.y - 12); }
      ctx.globalAlpha = 1;
    }
    if (visible) raf = requestAnimationFrame(draw);
  };

  const log = (html) => {
    feed.querySelector(".map-hint")?.remove();
    const li = document.createElement("li");
    li.innerHTML = html;
    feed.prepend(li);
    while (feed.children.length > 4) feed.lastChild.remove();
    return li;
  };

  const send = async () => {
    const type = PINGS[pingType];
    const targets = recipients();
    members.forEach((m) => { m.ack = false; m.tx = m.home.x; m.ty = m.home.y; });
    ping = { ...type, x: spot.x, y: spot.y, t: performance.now(), targets: new Set(targets) };
    const audienceLabel = { all: "everyone", officers: "all officers", soldiers: "all soldiers", viper: "Squad Viper" }[audience];
    const card = log(`<b style="color:${type.color}">${type.label}</b> from Falcon to ${audienceLabel} <span class="feed-new">NEW</span><span class="feed-bar"><i style="width:0%"></i></span><small>Acknowledged 0/${targets.length}</small>`);
    let acked = 0;
    for (const m of targets) {
      if (type.moves) { m.tx = spot.x + (Math.random() - 0.5) * 50; m.ty = spot.y + (Math.random() - 0.5) * 40; }
      m.lit = 1;
      await wait(500 + Math.random() * 500);
      m.ack = true;
      acked += 1;
      card.querySelector("small").textContent = `Acknowledged ${acked}/${targets.length} · ${m.name} just now`;
      card.querySelector(".feed-bar i").style.width = `${(acked / targets.length) * 100}%`;
    }
    setTimeout(() => { if (ping && performance.now() - ping.t > 7000) { ping = null; members.forEach((m) => { m.ack = false; }); } }, 7600);
  };

  mapDemo.querySelectorAll("[data-ping]").forEach((b) => b.addEventListener("click", () => {
    pingType = b.dataset.ping;
    mapDemo.querySelectorAll("[data-ping]").forEach((x) => x.classList.toggle("is-active", x === b));
  }));
  mapDemo.querySelectorAll("[data-to]").forEach((b) => b.addEventListener("click", () => {
    audience = b.dataset.to;
    mapDemo.querySelectorAll("[data-to]").forEach((x) => x.classList.toggle("is-active", x === b));
  }));
  mapDemo.querySelector(".map-send").addEventListener("click", send);
  canvas.addEventListener("click", (event) => {
    const r = canvas.getBoundingClientRect();
    spot = { x: ((event.clientX - r.left) / r.width) * W, y: ((event.clientY - r.top) / r.height) * H };
    ping = null;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(draw);
  }).observe(canvas);
  draw(performance.now());
}
