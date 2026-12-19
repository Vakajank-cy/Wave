/* ---------- Languages: English, Lithuanian, Russian ---------- */
const WORDS = {
  en: { slogan: "YOUR MUSIC. YOUR FREEDOM.", welcome: "WELCOME TO YOUR SOUNDTRACK", feel: "Feel the <span>wave.</span>", your: "Your music, your way. No ads, no drama.", add: "+ Add your music", tracks: "Your tracks", start: "Add audio files from your device to get started.", nothing: "Nothing playing", pause: "Ⅱ Pause", resume: "▶ Resume", play: "▶ Play", remove: "Remove", notAudio: "Those files don't look like audio. Try MP3, M4A, WAV, FLAC or OGG.", title: "Wave — Free Music Player" },
  lt: { slogan: "TAVO MUZIKA. TAVO LAISVĖ.", welcome: "SVEIKAS ATVYKĘS Į SAVO GARSO TAKELĮ", feel: "Pajusk <span>bangą.</span>", your: "Tavo muzika, kaip tau patinka. Be reklamų, be dramų.", add: "+ Pridėti muzikos", tracks: "Tavo dainos", start: "Pridėk garso failų iš savo įrenginio ir pradėk klausytis.", nothing: "Niekas negroja", pause: "Ⅱ Pauzė", resume: "▶ Tęsti", play: "▶ Groti", remove: "Pašalinti", notAudio: "Šie failai nepanašūs į garsą. Bandyk MP3, M4A, WAV, FLAC ar OGG.", title: "Wave — nemokamas muzikos grotuvas" },
  ru: { slogan: "ТВОЯ МУЗЫКА. ТВОЯ СВОБОДА.", welcome: "ДОБРО ПОЖАЛОВАТЬ В ТВОЙ САУНДТРЕК", feel: "Почувствуй <span>волну.</span>", your: "Твоя музыка, как ты хочешь. Без рекламы и драмы.", add: "+ Добавить музыку", tracks: "Твои треки", start: "Добавь аудиофайлы со своего устройства, чтобы начать.", nothing: "Ничего не играет", pause: "Ⅱ Пауза", resume: "▶ Продолжить", play: "▶ Играть", remove: "Удалить", notAudio: "Эти файлы не похожи на аудио. Попробуй MP3, M4A, WAV, FLAC или OGG.", title: "Wave — бесплатный музыкальный плеер" },
};
let LANG = (() => { try { return localStorage.getItem("wave-lang"); } catch { return null; } })() || ((navigator.language || "").slice(0, 2) in WORDS ? navigator.language.slice(0, 2) : "en");
const t = (k) => WORDS[LANG][k] ?? WORDS.en[k];
function applyLang() {
  document.documentElement.lang = LANG;
  document.title = t("title");
  document.querySelectorAll("[data-i]").forEach((el) => { if (el.id === "playing" && typeof current !== "undefined" && current >= 0) return; el[el.dataset.html ? "innerHTML" : "textContent"] = t(el.dataset.i); });
  document.querySelectorAll("#langs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === LANG));
}
document.querySelectorAll("#langs button").forEach((b) => (b.onclick = () => { LANG = b.dataset.l; try { localStorage.setItem("wave-lang", LANG); } catch {} applyLang(); if (typeof render === "function") render(); }));

const files = document.getElementById("files");
const tracks = document.getElementById("tracks");
const message = document.getElementById("message");
const audio = document.getElementById("audio");
const playing = document.getElementById("playing");
const toggleBtn = document.getElementById("toggle");

const AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|webm|weba|mp4)$/i;

let songs = [];   // { id, name, url }
let current = -1;

/* ---------- Storage (IndexedDB), so songs stay after a reload ---------- */
const DB_NAME = "wave";
const STORE = "songs";
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("no indexedDB"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function dbAll() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.sort((a, b) => a.order - b.order));
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(item) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(item);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

/* ---------- Grojimas ---------- */
function playSong(index) {
  if (index < 0 || index >= songs.length) return;

  // Same song: just pause / resume, do not restart
  if (index === current && audio.src) {
    audio.paused ? audio.play().catch(() => {}) : audio.pause();
    return;
  }

  current = index;
  audio.src = songs[index].url;
  playing.textContent = songs[index].name;
  audio.play().catch(() => {});
  updateMediaSession();
  render();
}

function removeSong(index) {
  const [song] = songs.splice(index, 1);
  if (!song) return;
  URL.revokeObjectURL(song.url);
  dbDelete(song.id).catch(() => {});

  if (index === current) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    current = -1;
    playing.textContent = t("nothing");
  } else if (index < current) {
    current--;
  }
  render();
}

function render() {
  tracks.innerHTML = "";
  message.hidden = songs.length > 0;

  songs.forEach((song, index) => {
    const row = document.createElement("div");
    row.className = "track" + (index === current ? " active" : "");

    const name = document.createElement("span");
    name.className = "track-name";
    name.textContent = song.name;

    const play = document.createElement("button");
    const isPlaying = index === current && !audio.paused;
    play.textContent = isPlaying ? t("pause") : index === current ? t("resume") : t("play");
    play.onclick = () => playSong(index);

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.title = t("remove");
    remove.textContent = "✕";
    remove.onclick = () => removeSong(index);

    row.append(name, play, remove);
    tracks.appendChild(row);
  });
}

function isAudio(file) {
  return (file.type && file.type.startsWith("audio/")) || AUDIO_EXT.test(file.name);
}

files.addEventListener("change", async event => {
  const picked = [...event.target.files].filter(isAudio);
  event.target.value = "";

  for (const file of picked) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const name = file.name.replace(/\.[^.]+$/, "");
    songs.push({ id, name, url: URL.createObjectURL(file) });
    dbPut({ id, name, blob: file, order: Date.now() + songs.length }).catch(() => {});
  }

  if (picked.length === 0) {
    message.hidden = false;
    message.textContent = t("notAudio");
  }
  render();
});

/* ---------- Valdymas ---------- */
toggleBtn.onclick = () => {
  if (current === -1) {
    playSong(0);
  } else if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
};

document.getElementById("next").onclick = () => {
  if (songs.length) playSong((current + 1) % songs.length);
};

document.getElementById("prev").onclick = () => {
  if (!songs.length) return;
  // If the song has played for more than 3 s, restart it
  if (audio.currentTime > 3 && current !== -1) {
    audio.currentTime = 0;
    return;
  }
  playSong((current - 1 + songs.length) % songs.length);
};

audio.addEventListener("ended", () => {
  if (songs.length) playSong((current + 1) % songs.length);
});

audio.addEventListener("play", () => { toggleBtn.textContent = "Ⅱ"; render(); });
audio.addEventListener("pause", () => { toggleBtn.textContent = "▶"; render(); });

/* ---------- Lock screen / headphone buttons ---------- */
function updateMediaSession() {
  if (!("mediaSession" in navigator) || current < 0) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: songs[current].name, artist: "Wave" });
}

if ("mediaSession" in navigator) {
  navigator.mediaSession.setActionHandler("play", () => audio.play().catch(() => {}));
  navigator.mediaSession.setActionHandler("pause", () => audio.pause());
  navigator.mediaSession.setActionHandler("nexttrack", () => document.getElementById("next").click());
  navigator.mediaSession.setActionHandler("previoustrack", () => document.getElementById("prev").click());
}

/* ---------- Start-up: restore saved songs ---------- */
(async () => {
  try {
    const saved = await dbAll();
    songs = saved.map(s => ({ id: s.id, name: s.name, url: URL.createObjectURL(s.blob) }));
  } catch (e) {
    // IndexedDB not available (e.g. private mode): works without saving
  }
  render();
})();

applyLang();
