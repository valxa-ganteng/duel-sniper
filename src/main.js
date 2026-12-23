import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { CONFIG } from "./config.js";
import { Game } from "./game/Game.js";

const $ = (id) => document.getElementById(id);

function boot() {
  const app = $("app");
  const canvas = $("gameCanvas");

  document.documentElement.style.setProperty(
    "--joystick-size",
    `${CONFIG.CONTROLS.JOYSTICK_SIZE}px`
  );
  document.documentElement.style.setProperty(
    "--scope-diameter",
    `${CONFIG.CONTROLS.SCOPE_DIAMETER}px`
  );
  document.documentElement.style.setProperty(
    "--scope-radius",
    `${CONFIG.CONTROLS.SCOPE_DIAMETER / 2}px`
  );

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false
    });
  } catch (error) {
    console.error(error);
    $("fatal").classList.remove("is-hidden");
    return;
  }

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, CONFIG.RENDERER.MAX_PIXEL_RATIO)
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    CONFIG.WORLD.CAMERA_FOV,
    window.innerWidth / window.innerHeight,
    CONFIG.WORLD.CAMERA_NEAR,
    CONFIG.WORLD.CAMERA_FAR
  );

  camera.position.set(
    CONFIG.WORLD.CAMERA_POSITION[0],
    CONFIG.WORLD.CAMERA_POSITION[1],
    CONFIG.WORLD.CAMERA_POSITION[2]
  );
  camera.lookAt(
    CONFIG.WORLD.CAMERA_LOOK_AT[0],
    CONFIG.WORLD.CAMERA_LOOK_AT[1],
    CONFIG.WORLD.CAMERA_LOOK_AT[2]
  );

  const game = new Game(scene, camera, canvas, $("floatingLayer"));

  const joystickInput = { active: false, x: 0, y: 0 };
  let matchRunToken = 0;
  let lastNoticeVersion = -1;
  let lastShownResult = null;
  let noticeTimer = 0;
  let scopePointerId = null;

  const startButton = $("startBtn");
  const matchmaking = $("matchmaking");
  const vsCard = $("vsCard");
  const hud = $("hud");
  const lobby = $("lobby");
  const endScreen = $("endScreen");
  const notice = $("notice");
  const scopeShade = $("scopeShade");
  const scopeRing = $("scopeRing");

  for (let i = 0; i < CONFIG.GAME.AMMO_PER_TURN; i += 1) {
    const bullet = document.createElement("span");
    bullet.className = "bullet-icon";
    bullet.textContent = "●";
    $("ammoIcons").appendChild(bullet);
  }

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resize);
  resize();

  function showNotice(text) {
    if (!text) return;

    notice.textContent = text;
    notice.classList.remove("is-hidden");

    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
      notice.classList.add("is-hidden");
    }, CONFIG.EFFECTS.NOTICE_MS);
  }

  function waitFor(milliseconds, token) {
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(token === matchRunToken), milliseconds);
    });
  }

  async function startMatchFlow() {
    const token = ++matchRunToken;

    lastShownResult = null;
    $("fatal").classList.add("is-hidden");
    endScreen.classList.add("is-hidden");
    hud.classList.add("is-hidden");
    lobby.classList.add("is-hidden");
    vsCard.classList.add("is-hidden");
    matchmaking.classList.remove("is-hidden");

    $("matchStatus").textContent = "Mencari lawan...";
    $("matchNote").textContent = "Simulasi lokal — belum terhubung ke server sungguhan.";

    if (!(await waitFor(CONFIG.GAME.MATCH_SEARCH_MS, token))) return;

    $("matchStatus").textContent = "Lawan ditemukan!";
    $("matchNote").textContent = "Lawan untuk prototipe ini adalah Bot Pesisir.";

    if (!(await waitFor(CONFIG.GAME.OPPONENT_FOUND_MS, token))) return;

    $("matchStatus").textContent = "Memulai duel...";
    vsCard.classList.remove("is-hidden");

    if (!(await waitFor(CONFIG.GAME.VS_CARD_MS, token))) return;

    $("matchStatus").textContent = "Menghubungkan ke server...";
    $("matchNote").textContent =
      "Teks ini hanya bagian dari animasi. Pertandingan Phase 1 berjalan lokal melawan bot.";

    if (!(await waitFor(CONFIG.GAME.CONNECTING_MS, token))) return;

    matchmaking.classList.add("is-hidden");
    game.startMatch();
  }

  function returnToMenu() {
    matchRunToken += 1;
    game.returnToLobby();
    scopeShade.classList.add("is-hidden");
    scopeRing.classList.add("is-hidden");
    endScreen.classList.add("is-hidden");
    matchmaking.classList.add("is-hidden");
    hud.classList.add("is-hidden");
    lobby.classList.remove("is-hidden");
  }

  startButton.addEventListener("click", startMatchFlow);
  $("againBtn").addEventListener("click", startMatchFlow);
  $("menuBtn").addEventListener("click", returnToMenu);

  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-tab]").forEach((tab) => {
        tab.classList.remove("active");
      });
      button.classList.add("active");

      if (button.dataset.tab !== "battle") {
        showNotice("Menu ini belum aktif di prototipe Phase 1.");
      }
    });
  });

  function updateJoystick(event) {
    const rect = $("joystickBase").getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const radius =
      Math.min(rect.width, rect.height) * CONFIG.CONTROLS.JOYSTICK_TRAVEL_RATIO;

    const distance = Math.hypot(dx, dy);
    if (distance > radius) {
      dx = (dx / distance) * radius;
      dy = (dy / distance) * radius;
    }

    joystickInput.x = dx / radius;
    joystickInput.y = dy / radius;
    joystickInput.active = true;

    $("joyKnob").style.left = `${50 + (dx / rect.width) * 100}%`;
    $("joyKnob").style.top = `${50 + (dy / rect.height) * 100}%`;
  }

  function resetJoystick() {
    joystickInput.active = false;
    joystickInput.x = 0;
    joystickInput.y = 0;
    $("joyKnob").style.left = "50%";
    $("joyKnob").style.top = "50%";
  }

  const joystickBase = $("joystickBase");

  joystickBase.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    try {
      joystickBase.setPointerCapture(event.pointerId);
    } catch (_) {}
    updateJoystick(event);
  });

  joystickBase.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pressure > 0) updateJoystick(event);
  });

  joystickBase.addEventListener("pointerup", resetJoystick);
  joystickBase.addEventListener("pointercancel", resetJoystick);
  joystickBase.addEventListener("lostpointercapture", resetJoystick);

  function showScope(event) {
    const rect = app.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    scopeShade.style.setProperty("--scope-x", `${x}px`);
    scopeShade.style.setProperty("--scope-y", `${y}px`);
    scopeRing.style.left = `${x}px`;
    scopeRing.style.top = `${y}px`;

    scopeShade.classList.remove("is-hidden");
    scopeRing.classList.remove("is-hidden");
  }

  function hideScope() {
    scopeShade.classList.add("is-hidden");
    scopeRing.classList.add("is-hidden");
  }

  app.addEventListener("pointerdown", (event) => {
    if (!game.canLocalShoot()) return;

    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("button, #joystickWrap, .screen")
    ) {
      return;
    }

    event.preventDefault();
    scopePointerId = event.pointerId;

    try {
      app.setPointerCapture(event.pointerId);
    } catch (_) {}

    showScope(event);
    game.setHumanAiming(true);
  });

  app.addEventListener("pointermove", (event) => {
    if (event.pointerId !== scopePointerId) return;
    showScope(event);
  });

  app.addEventListener("pointerup", (event) => {
    if (event.pointerId !== scopePointerId) return;

    showScope(event);
    scopePointerId = null;
    hideScope();
    game.setHumanAiming(false);
    game.fireAt(event.clientX, event.clientY);
  });

  app.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== scopePointerId) return;

    scopePointerId = null;
    hideScope();
    game.setHumanAiming(false);
  });

  app.addEventListener("contextmenu", (event) => event.preventDefault());

  function showEndScreen(result) {
    let title = "DEFEAT";
    let subtitle = "Coba ubah posisi dan hindari bidikan lawan.";
    let coins = CONFIG.GAME.LOSS_REWARD_COINS;
    let trophies = CONFIG.GAME.LOSS_REWARD_TROPHIES;

    if (result === "VICTORY") {
      title = "VICTORY";
      subtitle = "Kamu memenangkan duel di Pantai Sunyi.";
      coins = CONFIG.GAME.WIN_REWARD_COINS;
      trophies = CONFIG.GAME.WIN_REWARD_TROPHIES;
    } else if (result === "DRAW") {
      title = "DRAW";
      subtitle = "Kedua pemain tumbang dalam ledakan yang sama.";
    }

    $("endTitle").textContent = title;
    $("endSubtitle").textContent = subtitle;
    $("rewardCoins").textContent = `+${coins}`;
    $("rewardTrophies").textContent = `+${trophies}`;
    $("totalRewards").textContent = `Total rewards: ${coins} coins • ${trophies} trophies`;

    hud.classList.add("is-hidden");
    endScreen.classList.remove("is-hidden");
  }

  function renderHud(snapshot) {
    const active = snapshot.started && snapshot.phase !== "ended";

    hud.classList.toggle("is-hidden", !active);

    if (!snapshot.started) return;

    $("playerHpText").textContent = String(snapshot.playerHp);
    $("botHpText").textContent = String(snapshot.botHp);

    $("playerHpBar").style.width =
      `${Math.max(0, snapshot.playerHp / CONFIG.GAME.INITIAL_HP * 100)}%`;
    $("botHpBar").style.width =
      `${Math.max(0, snapshot.botHp / CONFIG.GAME.INITIAL_HP * 100)}%`;

    $("roleLabel").textContent = snapshot.localRole;

    $("ammoTitle").textContent =
      snapshot.localRole === "SHOOTER" ? "PELURU KAMU" : "PELURU LAWAN";

    [...$("ammoIcons").children].forEach((icon, index) => {
      icon.classList.toggle("spent", index >= snapshot.ammo);
    });

    const isHide = snapshot.phase === "hide";
    const isShoot = snapshot.phase === "shoot";
    const isTurnEnd = snapshot.phase === "turnEnd";

    if (isHide) {
      $("phaseTimer").textContent = String(Math.ceil(snapshot.hideRemaining));

      if (snapshot.localRole === "HIDER") {
        $("phaseTitle").textContent = "ENEMY IS SHOOTING";
        $("phaseHint").textContent = "Gunakan joystick untuk menghindar.";
      } else if (snapshot.turnNumber === 1) {
        $("phaseTitle").textContent = "ENEMY IS HIDING";
        $("phaseHint").textContent = "Bot sedang bergerak. Siapkan bidikan.";
      } else {
        $("phaseTitle").textContent = "HIDE PHASE";
        $("phaseHint").textContent = "Lawan sedang bersiap.";
      }
    } else if (isShoot) {
      $("phaseTitle").textContent =
        snapshot.localRole === "SHOOTER"
          ? "ENEMY IS HIDING"
          : "ENEMY IS SHOOTING";

      $("phaseTimer").textContent = `TURN ${snapshot.turnNumber}`;

      $("phaseHint").textContent =
        snapshot.localRole === "SHOOTER"
          ? "Tahan layar, geser bidikan, lalu lepas untuk menembak."
          : "Kamu tetap bisa bergerak selama bot membidik.";
    } else if (isTurnEnd) {
      $("phaseTitle").textContent = "GILIRAN BERGANTI";
      $("phaseTimer").textContent = `TURN ${snapshot.turnNumber}`;
      $("phaseHint").textContent = "Peran berganti sebentar lagi.";
    }

    $("joystickWrap").classList.toggle(
      "is-hidden",
      !(active && (isHide || isShoot) && snapshot.localRole === "HIDER")
    );

    $("aimHint").classList.toggle(
      "is-hidden",
      !(active && isShoot && snapshot.localRole === "SHOOTER")
    );

    if (snapshot.noticeVersion !== lastNoticeVersion) {
      lastNoticeVersion = snapshot.noticeVersion;
      if (snapshot.notice) showNotice(snapshot.notice);
    }

    if (snapshot.phase === "ended" && snapshot.result !== lastShownResult) {
      lastShownResult = snapshot.result;
      showEndScreen(snapshot.result);
    }
  }

  const clock = new THREE.Clock();

  function frame() {
    window.requestAnimationFrame(frame);

    const dt = clock.getDelta();
    game.update(dt, joystickInput);
    renderer.render(scene, camera);
    renderHud(game.getSnapshot());
  }

  frame();
}

boot();
