import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { CONFIG } from "../config.js";

class Actor {
  constructor(scene, name, color, facing, startPosition) {
    this.name = name;
    this.facing = facing;
    this.health = CONFIG.GAME.INITIAL_HP;
    this.alive = true;
    this.pose = null;
    this.animation = "idle_stand";
    this.animationTime = 0;
    this.runClock = 0;

    this.group = new THREE.Group();
    this.group.rotation.y = facing < 0 ? Math.PI : 0;
    scene.add(this.group);

    this.model = new THREE.Group();
    this.group.add(this.model);

    this.hitboxGroup = new THREE.Group();
    this.group.add(this.hitboxGroup);

    const jacket = new THREE.MeshStandardMaterial({ color, roughness: 0.78 });
    const pants = new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.PANTS_COLOR, roughness: 0.9 });
    const skin = new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.SKIN_COLOR, roughness: 0.86 });
    const rifle = new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.RIFLE_COLOR, roughness: 0.7 });

    const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    const headGeometry = new THREE.SphereGeometry(
      0.5,
      CONFIG.RENDERER.SPHERE_WIDTH_SEGMENTS,
      CONFIG.RENDERER.SPHERE_HEIGHT_SEGMENTS
    );

    this.parts = {
      torso: this.makePart(boxGeometry, jacket),
      pelvis: this.makePart(boxGeometry, pants),
      head: this.makePart(headGeometry, skin),
      leftArm: this.makePart(boxGeometry, jacket),
      rightArm: this.makePart(boxGeometry, jacket),
      leftHand: this.makePart(headGeometry, skin),
      rightHand: this.makePart(headGeometry, skin),
      leftLeg: this.makePart(boxGeometry, pants),
      rightLeg: this.makePart(boxGeometry, pants),
      rifleBody: this.makePart(boxGeometry, rifle),
      rifleBarrel: this.makePart(boxGeometry, rifle)
    };

    const invisibleMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.hitParts = {
      head: this.makeHitPart(new THREE.SphereGeometry(0.5, 10, 8), invisibleMaterial, "HEAD"),
      body: this.makeHitPart(new THREE.BoxGeometry(1, 1, 1), invisibleMaterial, "BODY"),
      leftHand: this.makeHitPart(new THREE.SphereGeometry(0.5, 10, 8), invisibleMaterial, "HAND"),
      rightHand: this.makeHitPart(new THREE.SphereGeometry(0.5, 10, 8), invisibleMaterial, "HAND"),
      leftLeg: this.makeHitPart(new THREE.BoxGeometry(1, 1, 1), invisibleMaterial, "LEG"),
      rightLeg: this.makeHitPart(new THREE.BoxGeometry(1, 1, 1), invisibleMaterial, "LEG")
    };

    const shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x152b2b,
      transparent: true,
      opacity: CONFIG.ACTOR.SHADOW_OPACITY,
      depthWrite: false
    });

    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(CONFIG.ACTOR.SHADOW_RADIUS, CONFIG.RENDERER.CIRCLE_SEGMENTS),
      shadowMaterial
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = CONFIG.ACTOR.SHADOW_Y;
    this.group.add(this.shadow);

    this.reset(startPosition, CONFIG.GAME.INITIAL_HP);
  }

  makePart(geometry, material) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    this.model.add(mesh);
    return mesh;
  }

  makeHitPart(geometry, material, zone) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.zone = zone;
    this.hitboxGroup.add(mesh);
    return mesh;
  }

  reset(position, hp) {
    this.group.visible = true;
    this.group.position.set(position[0], position[1], position[2]);
    this.group.rotation.set(0, this.facing < 0 ? Math.PI : 0, 0);

    this.model.visible = true;
    this.model.position.set(0, 0, 0);
    this.model.rotation.set(0, 0, 0);
    this.hitboxGroup.visible = true;

    this.health = hp;
    this.alive = true;
    this.pose = null;
    this.animationTime = 0;
    this.runClock = 0;
    this.setPose("stand");
    this.setAnimation("idle_stand");
  }

  setPose(pose) {
    if (!CONFIG.ACTOR.POSES[pose]) return;

    const changed = this.pose !== pose;
    const previous = this.pose;
    this.pose = pose;

    const poseData = CONFIG.ACTOR.POSES[pose];

    for (const [name, data] of Object.entries(poseData.visual)) {
      const part = this.parts[name];
      part.position.set(data.position[0], data.position[1], data.position[2]);
      part.scale.set(data.scale[0], data.scale[1], data.scale[2]);
    }

    for (const [name, data] of Object.entries(poseData.hitboxes)) {
      const part = this.hitParts[name];
      part.position.set(data.position[0], data.position[1], data.position[2]);
      part.scale.set(data.scale[0], data.scale[1], data.scale[2]);
    }

    if (changed) {
      if (pose === "stand" && previous !== null && previous !== "stand") {
        this.setAnimation("stand_up", CONFIG.ACTOR.STAND_UP_SECONDS);
      } else {
        this.setAnimation(pose === "stand" ? "idle_stand" : pose);
      }
    }
  }

  defaultAnimation() {
    return this.pose === "stand" ? "idle_stand" : this.pose;
  }

  setAnimation(name, duration = 0) {
    if (!this.alive && name !== "death") return;
    this.animation = name;
    this.animationTime = duration;
  }

  playHit(zone) {
    if (!this.alive) return;
    this.setAnimation(`hit_${zone.toLowerCase()}`, CONFIG.ACTOR.HIT_REACTION_SECONDS);
  }

  die() {
    this.alive = false;
    this.hitboxGroup.visible = false;
    this.model.rotation.z = this.facing > 0
      ? -CONFIG.ACTOR.DEATH_TILT_RADIANS
      : CONFIG.ACTOR.DEATH_TILT_RADIANS;
    this.model.position.y = CONFIG.ACTOR.DEATH_DROP_Y;
    this.setAnimation("death");
  }

  update(dt) {
    if (!this.alive) return;

    if (this.animationTime > 0) {
      this.animationTime -= dt;
      if (this.animationTime <= 0) {
        if (
          this.animation === "stand_up" ||
          this.animation === "fire" ||
          this.animation.startsWith("hit_")
        ) {
          this.animation = this.defaultAnimation();
        }
      }
    }

    if (this.animation === "run") {
      this.runClock += dt * CONFIG.ACTOR.RUN_CYCLE_SPEED;
      const swing = Math.sin(this.runClock) * CONFIG.ACTOR.RUN_SWING_RADIANS;
      this.parts.leftArm.rotation.x = swing;
      this.parts.rightArm.rotation.x = -swing;
      this.parts.leftLeg.rotation.x = -swing;
      this.parts.rightLeg.rotation.x = swing;
    } else {
      this.parts.leftArm.rotation.x = 0;
      this.parts.rightArm.rotation.x = 0;
      this.parts.leftLeg.rotation.x = 0;
      this.parts.rightLeg.rotation.x = 0;
    }

    this.parts.rifleBody.rotation.x = this.animation === "fire" ? -0.16 : 0;
  }

  getMuzzlePosition() {
    const p = CONFIG.ACTOR.POSES[this.pose].muzzle;
    return this.group.localToWorld(new THREE.Vector3(p[0], p[1], p[2]));
  }

  getAimPoint() {
    const p = CONFIG.ACTOR.POSES[this.pose].aimPoint;
    return this.group.localToWorld(new THREE.Vector3(p[0], p[1], p[2]));
  }

  getCalloutPoint() {
    const p = CONFIG.ACTOR.POSES[this.pose].callout;
    return this.group.localToWorld(new THREE.Vector3(p[0], p[1], p[2]));
  }
}

class World {
  constructor(scene) {
    this.scene = scene;
    this.blockers = [];

    this.scene.background = new THREE.Color(CONFIG.WORLD.SKY_COLOR);
    this.scene.fog = new THREE.Fog(
      CONFIG.WORLD.FOG_COLOR,
      CONFIG.WORLD.FOG_NEAR,
      CONFIG.WORLD.FOG_FAR
    );

    this.addLights();
    this.addGround();
    this.addPalms();
    this.addBlockers();
  }

  addLights() {
    const hemi = new THREE.HemisphereLight(
      0xe4fbff,
      0x88734e,
      CONFIG.WORLD.HEMISPHERE_LIGHT_INTENSITY
    );
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0d5, CONFIG.WORLD.SUN_LIGHT_INTENSITY);
    sun.position.set(
      CONFIG.WORLD.SUN_POSITION[0],
      CONFIG.WORLD.SUN_POSITION[1],
      CONFIG.WORLD.SUN_POSITION[2]
    );
    this.scene.add(sun);
  }

  addGround() {
    const sandMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.SAND_COLOR,
      roughness: 1
    });

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(CONFIG.WORLD.GROUND_WIDTH, CONFIG.WORLD.GROUND_DEPTH),
      sandMaterial
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = CONFIG.WORLD.GROUND_Y;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const seaMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.SEA_COLOR,
      roughness: 0.48,
      metalness: 0.05
    });

    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(CONFIG.WORLD.SEA_SIZE[0], CONFIG.WORLD.SEA_SIZE[1]),
      seaMaterial
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(
      CONFIG.WORLD.SEA_POSITION[0],
      CONFIG.WORLD.SEA_POSITION[1],
      CONFIG.WORLD.SEA_POSITION[2]
    );
    this.scene.add(sea);
  }

  addPalms() {
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_TRUNK_COLOR,
      roughness: 1
    });

    const leafMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_LEAF_COLOR,
      roughness: 0.9
    });

    for (const position of CONFIG.WORLD.PALM_POSITIONS) {
      const tree = new THREE.Group();
      tree.position.set(position[0], position[1], position[2]);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
          CONFIG.WORLD.PALM_TRUNK_RADIUS_TOP,
          CONFIG.WORLD.PALM_TRUNK_RADIUS_BOTTOM,
          CONFIG.WORLD.PALM_TRUNK_HEIGHT,
          CONFIG.RENDERER.PALM_SEGMENTS
        ),
        trunkMaterial
      );
      trunk.position.y = CONFIG.WORLD.PALM_TRUNK_HEIGHT / 2;
      tree.add(trunk);

      for (let i = 0; i < CONFIG.WORLD.PALM_LEAF_COUNT; i += 1) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(
            CONFIG.WORLD.PALM_LEAF_RADIUS,
            CONFIG.WORLD.PALM_LEAF_LENGTH,
            5
          ),
          leafMaterial
        );
        leaf.position.y = CONFIG.WORLD.PALM_TRUNK_HEIGHT;
        leaf.rotation.z = Math.PI / 2;
        leaf.rotation.y = (i / CONFIG.WORLD.PALM_LEAF_COUNT) * Math.PI * 2;
        tree.add(leaf);
      }

      this.scene.add(tree);
    }
  }

  addBlockers() {
    for (const definition of CONFIG.WORLD.BLOCKERS) {
      this.addBlocker(definition);
    }
  }

  addBlocker(definition) {
    const root = new THREE.Group();
    root.position.set(
      definition.position[0],
      definition.position[1],
      definition.position[2]
    );

    let mesh;

    if (definition.kind === "wall" || definition.kind === "crate") {
      const material = new THREE.MeshStandardMaterial({
        color: definition.color,
        roughness: 0.92
      });

      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(
          definition.size[0],
          definition.size[1],
          definition.size[2]
        ),
        material
      );

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      if (definition.kind === "crate") {
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(mesh.geometry),
          new THREE.LineBasicMaterial({ color: 0x54381f })
        );
        root.add(edges);
      }
    } else {
      const material = new THREE.MeshStandardMaterial({
        color: definition.color,
        roughness: 0.68,
        metalness: 0.22
      });

      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
          definition.radius,
          definition.radius,
          definition.height,
          CONFIG.WORLD.CYLINDER_SEGMENTS
        ),
        material
      );
      mesh.castShadow = true;
      root.add(mesh);

      const bandMaterial = new THREE.MeshStandardMaterial({
        color: 0xd8c8a0,
        metalness: 0.45,
        roughness: 0.42
      });

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(
          definition.radius * 0.92,
          CONFIG.WORLD.BARREL_BAND_TUBE,
          7,
          CONFIG.WORLD.CYLINDER_SEGMENTS
        ),
        bandMaterial
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = definition.height * 0.22;
      root.add(band);
    }

    this.scene.add(root);

    const entry = {
      id: definition.id,
      kind: definition.kind,
      root,
      mesh,
      active: true
    };

    mesh.userData.blockerKind = definition.kind;
    mesh.userData.blockerEntry = entry;
    this.blockers.push(entry);
  }

  activeMeshes() {
    return this.blockers.filter((entry) => entry.active).map((entry) => entry.mesh);
  }

  entryForMesh(mesh) {
    return mesh?.userData?.blockerEntry ?? null;
  }

  destroy(entry) {
    if (!entry || !entry.active) return false;
    entry.active = false;
    entry.root.visible = false;
    return true;
  }

  breakNear(center, radius) {
    const broken = [];

    for (const entry of this.blockers) {
      if (!entry.active) continue;
      if (entry.kind !== "wall" && entry.kind !== "crate") continue;

      if (entry.root.position.distanceTo(center) <= radius) {
        this.destroy(entry);
        broken.push(entry);
      }
    }

    return broken;
  }

  reset() {
    for (const entry of this.blockers) {
      entry.active = true;
      entry.root.visible = true;
    }
  }
}

class Effects {
  constructor(scene, camera, canvas, floatingLayer) {
    this.scene = scene;
    this.camera = camera;
    this.canvas = canvas;
    this.floatingLayer = floatingLayer;
    this.live = [];
  }

  addTracer(start, end, color = CONFIG.WEAPON.TRACER_COLOR) {
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 1,
      depthWrite: false
    });
    const line = new THREE.Line(geometry, material);
    line.frustumCulled = false;
    this.scene.add(line);

    this.live.push({
      object: line,
      geometry,
      material,
      type: "line",
      life: CONFIG.EFFECTS.TRACER_LIFE_SECONDS,
      total: CONFIG.EFFECTS.TRACER_LIFE_SECONDS
    });
  }

  addBurst(position, color = CONFIG.RENDERER.PARTICLE_COLOR) {
    for (let i = 0; i < CONFIG.EFFECTS.PARTICLE_COUNT; i += 1) {
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1
      });

      const particle = new THREE.Mesh(
        new THREE.BoxGeometry(
          CONFIG.EFFECTS.PARTICLE_SIZE,
          CONFIG.EFFECTS.PARTICLE_SIZE,
          CONFIG.EFFECTS.PARTICLE_SIZE
        ),
        material
      );

      particle.position.copy(position);
      this.scene.add(particle);

      const spread = CONFIG.EFFECTS.PARTICLE_SPREAD;
      const velocity = new THREE.Vector3(
        (Math.random() * 2 - 1) * spread,
        Math.random() * CONFIG.EFFECTS.PARTICLE_UP_SPEED,
        (Math.random() * 2 - 1) * spread
      );

      this.live.push({
        object: particle,
        geometry: particle.geometry,
        material,
        velocity,
        type: "particle",
        life: CONFIG.EFFECTS.PARTICLE_LIFE_SECONDS,
        total: CONFIG.EFFECTS.PARTICLE_LIFE_SECONDS
      });
    }
  }

  addExplosion(position) {
    const material = new THREE.MeshBasicMaterial({
      color: 0xff7a32,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 14, 10),
      material
    );
    sphere.position.copy(position);
    sphere.scale.setScalar(CONFIG.EFFECTS.EXPLOSION_VISUAL_RADIUS);
    this.scene.add(sphere);

    this.live.push({
      object: sphere,
      geometry: sphere.geometry,
      material,
      type: "blast",
      baseScale: CONFIG.EFFECTS.EXPLOSION_VISUAL_RADIUS,
      life: CONFIG.EFFECTS.EXPLOSION_LIFE_SECONDS,
      total: CONFIG.EFFECTS.EXPLOSION_LIFE_SECONDS
    });

    this.addBurst(position, 0xff9b48);
    this.addBurst(position, 0xb8a18a);
  }

  showCallout(actor, zone, damage) {
    const point = actor.getCalloutPoint().project(this.camera);
    const canvasRect = this.canvas.getBoundingClientRect();
    const layerRect = this.floatingLayer.getBoundingClientRect();

    const x = canvasRect.left + ((point.x + 1) / 2) * canvasRect.width - layerRect.left;
    const y = canvasRect.top + ((1 - point.y) / 2) * canvasRect.height - layerRect.top;

    const label = CONFIG.DAMAGE_LABELS[zone] ?? "HIT";
    const icon = CONFIG.UI.ZONE_ICONS[zone] ?? "✦";

    const element = document.createElement("div");
    element.className = "damage-callout";
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    element.innerHTML = `
      <div class="hit-label">
        <span class="hit-diamond"><span>${icon}</span></span>
        <span>${label}</span>
      </div>
      <div class="damage-number">-${damage}</div>
    `;

    this.floatingLayer.appendChild(element);
    window.setTimeout(() => element.remove(), CONFIG.EFFECTS.CALLOUT_MS);
  }

  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i -= 1) {
      const item = this.live[i];
      item.life -= dt;

      if (item.life <= 0) {
        this.scene.remove(item.object);
        item.geometry.dispose();
        item.material.dispose();
        this.live.splice(i, 1);
        continue;
      }

      const fraction = Math.max(0, item.life / item.total);

      if (item.type === "line") {
        item.material.opacity = fraction;
      } else if (item.type === "particle") {
        item.velocity.y -= CONFIG.EFFECTS.PARTICLE_GRAVITY * dt;
        item.object.position.addScaledVector(item.velocity, dt);
        item.object.rotation.x += dt;
        item.object.rotation.z += dt;
        item.material.opacity = fraction;
      } else if (item.type === "blast") {
        const growth = 1 + (1 - fraction) * CONFIG.EFFECTS.EXPLOSION_EXPANSION_SCALE;
        item.object.scale.setScalar(item.baseScale * growth);
        item.material.opacity = 0.48 * fraction;
      }
    }
  }

  clear() {
    for (const item of this.live) {
      this.scene.remove(item.object);
      item.geometry.dispose();
      item.material.dispose();
    }
    this.live = [];
    this.floatingLayer.replaceChildren();
  }
}

export class Game {
  constructor(scene, camera, canvas, floatingLayer) {
    this.scene = scene;
    this.camera = camera;
    this.canvas = canvas;
    this.raycaster = new THREE.Raycaster();

    this.world = new World(scene);

    this.player = new Actor(
      scene,
      "Pemain",
      CONFIG.ACTOR.PLAYER_COLOR,
      -1,
      CONFIG.WORLD.LOCAL_START
    );

    this.bot = new Actor(
      scene,
      "Bot Pesisir",
      CONFIG.ACTOR.BOT_COLOR,
      1,
      CONFIG.WORLD.BOT_START
    );

    this.effects = new Effects(scene, camera, canvas, floatingLayer);

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(6), 3)
    );

    this.enemyAimLine = new THREE.Line(
      lineGeometry,
      new THREE.LineBasicMaterial({
        color: CONFIG.EFFECTS.AIM_LINE_COLOR,
        transparent: true,
        opacity: CONFIG.EFFECTS.AIM_LINE_OPACITY
      })
    );
    this.enemyAimLine.frustumCulled = false;
    this.enemyAimLine.visible = false;
    this.scene.add(this.enemyAimLine);

    this.started = false;
    this.phase = "lobby";
    this.localRole = CONFIG.GAME.FIRST_LOCAL_ROLE;
    this.turnNumber = 0;
    this.hideRemaining = 0;
    this.turnEndRemaining = 0;
    this.ammo = CONFIG.GAME.AMMO_PER_TURN;
    this.result = null;

    this.botMoveDirection = 1;
    this.botMoveTimer = 0;
    this.botShotWait = 0;
    this.botAimActive = false;
    this.botAimRemaining = 0;
    this.botAimPoint = null;
    this.botAimX = 0;

    this.notice = "";
    this.noticeVersion = 0;
    this.noticeTime = 0;
  }

  randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  startMatch() {
    this.world.reset();
    this.effects.clear();

    this.player.reset(CONFIG.WORLD.LOCAL_START, CONFIG.GAME.INITIAL_HP);
    this.bot.reset(CONFIG.WORLD.BOT_START, CONFIG.GAME.INITIAL_HP);

    this.started = true;
    this.phase = "hide";
    this.turnNumber = 0;
    this.result = null;
    this.botMoveDirection = 1;
    this.botAimActive = false;
    this.botAimPoint = null;
    this.enemyAimLine.visible = false;

    this.notice = "";
    this.noticeTime = 0;
    this.noticeVersion += 1;

    this.beginTurn();
  }

  returnToLobby() {
    this.started = false;
    this.phase = "lobby";
    this.botAimActive = false;
    this.enemyAimLine.visible = false;
  }

  beginTurn() {
    this.turnNumber += 1;

    const firstRole = CONFIG.GAME.FIRST_LOCAL_ROLE;
    const otherRole = firstRole === "SHOOTER" ? "HIDER" : "SHOOTER";
    this.localRole = this.turnNumber % 2 === 1 ? firstRole : otherRole;

    this.phase = "hide";
    this.hideRemaining = CONFIG.GAME.HIDE_SECONDS;
    this.turnEndRemaining = 0;
    this.ammo = CONFIG.GAME.AMMO_PER_TURN;

    this.botAimActive = false;
    this.botAimPoint = null;
    this.enemyAimLine.visible = false;
    this.botMoveTimer = 0;

    this.player.setPose("stand");
    this.bot.setPose("stand");

    this.botShotWait = this.localRole === "HIDER"
      ? this.randomRange(
          CONFIG.BOT.FIRST_AIM_DELAY_MIN_SECONDS,
          CONFIG.BOT.FIRST_AIM_DELAY_MAX_SECONDS
        )
      : 0;
  }

  canLocalShoot() {
    return this.started &&
      this.phase === "shoot" &&
      this.localRole === "SHOOTER" &&
      this.ammo > 0;
  }

  setHumanAiming(active) {
    if (!this.canLocalShoot()) return;

    if (active) {
      this.player.setAnimation("aim");
    } else if (this.player.animation === "aim") {
      this.player.setAnimation(this.player.defaultAnimation());
    }
  }

  update(dt, joystickInput = { active: false, x: 0, y: 0 }) {
    const step = Math.min(dt, CONFIG.GAME.MAX_FRAME_DELTA_SECONDS);

    this.effects.update(step);
    this.player.update(step);
    this.bot.update(step);

    if (this.noticeTime > 0) {
      this.noticeTime -= step;
      if (this.noticeTime <= 0) this.notice = "";
    }

    if (!this.started) return;

    if (this.phase === "hide") {
      this.updateHider(step, joystickInput);
      this.hideRemaining = Math.max(0, this.hideRemaining - step);

      if (this.hideRemaining <= 0) {
        this.phase = "shoot";
      }
    } else if (this.phase === "shoot") {
      this.updateHider(step, joystickInput);

      if (this.localRole === "HIDER") {
        this.updateBotShooter(step);
      }
    } else if (this.phase === "turnEnd") {
      this.turnEndRemaining -= step;
      if (this.turnEndRemaining <= 0) this.beginTurn();
    }

    this.updateAimLine();
  }

  updateHider(dt, joystickInput) {
    if (this.localRole === "HIDER") {
      this.updateHumanHider(dt, joystickInput);
    } else {
      this.updateBotHider(dt);
    }
  }

  updateHumanHider(dt, input) {
    if (!this.player.alive) return;

    const deadzone = CONFIG.CONTROLS.JOYSTICK_DEADZONE;
    const active = Boolean(input?.active);
    const x = active ? input.x : 0;
    const y = active ? input.y : 0;
    const hasX = Math.abs(x) > deadzone;
    const hasY = Math.abs(y) > deadzone;

    if (!active || (!hasX && !hasY)) {
      if (this.player.animation === "run") {
        this.player.setAnimation(this.player.defaultAnimation());
      }
      return;
    }

    if (hasX) {
      const pose = y > deadzone ? "crawl" : "stand";
      this.player.setPose(pose);

      const speed = pose === "crawl"
        ? CONFIG.ACTOR.CRAWL_SPEED
        : CONFIG.ACTOR.RUN_SPEED;

      const before = this.player.group.position.x;
      this.player.group.position.x += x * speed * dt;
      this.player.group.position.x = THREE.MathUtils.clamp(
        this.player.group.position.x,
        -CONFIG.ACTOR.MOVE_LIMIT_X,
        CONFIG.ACTOR.MOVE_LIMIT_X
      );

      if (Math.abs(this.player.group.position.x - before) > 0) {
        this.player.setAnimation(pose === "crawl" ? "crawl" : "run");
      }
      return;
    }

    if (y > deadzone) {
      this.player.setPose("crouch");
    } else if (y < -deadzone) {
      this.player.setPose("stand");
    }
  }

  updateBotHider(dt) {
    if (!this.bot.alive) return;

    this.botMoveTimer -= dt;

    if (this.botMoveTimer <= 0) {
      const roll = Math.random();

      if (roll < CONFIG.BOT.CRAWL_STANCE_WEIGHT) {
        this.bot.setPose("crawl");
      } else if (
        roll < CONFIG.BOT.CRAWL_STANCE_WEIGHT + CONFIG.BOT.CROUCH_STANCE_WEIGHT
      ) {
        this.bot.setPose("crouch");
      } else {
        this.bot.setPose("stand");
      }

      if (Math.random() < CONFIG.BOT.REVERSE_DIRECTION_CHANCE) {
        this.botMoveDirection *= -1;
      }

      this.botMoveTimer = this.randomRange(
        CONFIG.BOT.MOVE_DECISION_MIN_SECONDS,
        CONFIG.BOT.MOVE_DECISION_MAX_SECONDS
      );
    }

    let speed = CONFIG.BOT.RUN_SPEED;
    if (this.bot.pose === "crawl") speed = CONFIG.BOT.CRAWL_SPEED;
    if (this.bot.pose === "crouch") speed = CONFIG.BOT.CROUCH_SPEED;

    this.bot.group.position.x += this.botMoveDirection * speed * dt;

    if (this.bot.group.position.x > CONFIG.ACTOR.MOVE_LIMIT_X) {
      this.bot.group.position.x = CONFIG.ACTOR.MOVE_LIMIT_X;
      this.botMoveDirection = -1;
    } else if (this.bot.group.position.x < -CONFIG.ACTOR.MOVE_LIMIT_X) {
      this.bot.group.position.x = -CONFIG.ACTOR.MOVE_LIMIT_X;
      this.botMoveDirection = 1;
    }

    if (this.bot.pose === "stand") this.bot.setAnimation("run");
    else this.bot.setAnimation(this.bot.pose);
  }

  updateBotShooter(dt) {
    if (!this.bot.alive || !this.player.alive) return;

    if (this.botAimActive) {
      this.botAimRemaining -= dt;
      if (this.botAimRemaining <= 0) this.fireBotShot();
      return;
    }

    this.botShotWait -= dt;
    if (this.botShotWait <= 0) this.beginBotAim();
  }

  beginBotAim() {
    this.botAimActive = true;
    this.botAimRemaining = this.randomRange(
      CONFIG.BOT.AIM_TIME_MIN_SECONDS,
      CONFIG.BOT.AIM_TIME_MAX_SECONDS
    );

    this.botAimPoint = this.player.getAimPoint().clone();
    this.botAimX = this.player.group.position.x;
    this.bot.setAnimation("aim");
    this.updateAimLine();
  }

  updateAimLine() {
    const show = this.started &&
      this.phase === "shoot" &&
      this.localRole === "HIDER" &&
      this.botAimActive &&
      this.botAimPoint;

    this.enemyAimLine.visible = Boolean(show);
    if (!show) return;

    const start = this.bot.getMuzzlePosition();
    const end = this.botAimPoint;
    const positions = this.enemyAimLine.geometry.attributes.position;

    positions.setXYZ(0, start.x, start.y, start.z);
    positions.setXYZ(1, end.x, end.y, end.z);
    positions.needsUpdate = true;
    this.enemyAimLine.geometry.computeBoundingSphere();
  }

  fireAt(clientX, clientY) {
    if (!this.canLocalShoot()) return false;

    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;

    const x = THREE.MathUtils.clamp(clientX, rect.left, rect.right);
    const y = THREE.MathUtils.clamp(clientY, rect.top, rect.bottom);

    const ndc = new THREE.Vector2(
      ((x - rect.left) / rect.width) * 2 - 1,
      -((y - rect.top) / rect.height) * 2 + 1
    );

    this.scene.updateMatrixWorld(true);
    this.raycaster.setFromCamera(ndc, this.camera);
    this.raycaster.far = CONFIG.WEAPON.MAX_RANGE;

    const targets = [
      ...this.world.activeMeshes(),
      this.bot.hitboxGroup
    ];

    const hit = this.raycaster.intersectObjects(targets, true)[0] ?? null;
    const rayOrigin = this.raycaster.ray.origin.clone();
    const rayDirection = this.raycaster.ray.direction.clone();

    this.raycaster.far = Infinity;

    const end = hit
      ? hit.point.clone()
      : rayOrigin.addScaledVector(rayDirection, CONFIG.WEAPON.MAX_RANGE);

    this.effects.addTracer(
      this.player.getMuzzlePosition(),
      end,
      CONFIG.WEAPON.TRACER_COLOR
    );

    this.ammo -= 1;
    this.player.setAnimation("fire", CONFIG.ACTOR.FIRE_RECOIL_SECONDS);

    let damaged = false;

    if (hit?.object?.userData?.zone) {
      const zone = hit.object.userData.zone;
      damaged = this.damageActor(this.bot, zone, CONFIG.DAMAGE[zone]);
    } else if (hit?.object?.userData?.blockerKind) {
      damaged = this.resolveBlocker(hit);
    } else {
      this.setNotice("Tembakan meleset.");
    }

    if (this.checkMatchEnd()) return true;

    if (damaged) {
      this.endTurn("hit");
    } else if (this.ammo <= 0) {
      this.endTurn("ammo");
    }

    return true;
  }

  fireBotShot() {
    if (this.phase !== "shoot" || this.localRole !== "HIDER") return;

    this.botAimActive = false;
    this.enemyAimLine.visible = false;
    this.bot.setAnimation(this.bot.defaultAnimation());

    const start = this.bot.getMuzzlePosition();
    const end = this.botAimPoint
      ? this.botAimPoint.clone()
      : this.player.getAimPoint().clone();

    const direction = end.clone().sub(start);
    const distance = direction.length();

    direction.normalize();
    this.scene.updateMatrixWorld(true);

    this.raycaster.set(start, direction);
    this.raycaster.near = 0;
    this.raycaster.far = distance;

    const blockerHit = this.raycaster.intersectObjects(
      this.world.activeMeshes(),
      false
    )[0] ?? null;

    this.raycaster.far = Infinity;
    this.raycaster.near = 0;

    this.ammo -= 1;

    if (blockerHit) {
      this.effects.addTracer(
        start,
        blockerHit.point.clone(),
        CONFIG.WEAPON.BOT_TRACER_COLOR
      );

      const damaged = this.resolveBlocker(blockerHit);
      this.finishBotShot(damaged);
      return;
    }

    let chance = CONFIG.BOT.HIT_CHANCE;
    const movedFarEnough =
      Math.abs(this.player.group.position.x - this.botAimX) >=
      CONFIG.BOT.MOVE_DODGE_DISTANCE;

    if (movedFarEnough) chance -= CONFIG.BOT.MOVE_DODGE_REDUCTION;
    if (this.player.pose === "crouch") chance -= CONFIG.BOT.CROUCH_DODGE_REDUCTION;
    if (this.player.pose === "crawl") chance -= CONFIG.BOT.CRAWL_DODGE_REDUCTION;

    chance = THREE.MathUtils.clamp(
      chance,
      CONFIG.BOT.MIN_HIT_CHANCE,
      1
    );

    const hit = Math.random() < chance;
    const tracerEnd = hit ? this.player.getAimPoint() : end;

    this.effects.addTracer(
      start,
      tracerEnd,
      CONFIG.WEAPON.BOT_TRACER_COLOR
    );

    if (hit) {
      const zone = this.chooseBotHitZone();
      const damaged = this.damageActor(
        this.player,
        zone,
        CONFIG.DAMAGE[zone]
      );
      this.finishBotShot(damaged);
    } else {
      this.setNotice("Tembakan bot meleset.");
      this.finishBotShot(false);
    }
  }

  chooseBotHitZone() {
    const roll = Math.random();
    let total = 0;

    for (const item of CONFIG.BOT.ZONE_WEIGHTS) {
      total += item.weight;
      if (roll <= total) return item.zone;
    }

    return "BODY";
  }

  finishBotShot(damaged) {
    if (this.checkMatchEnd()) return;

    if (damaged) {
      this.endTurn("hit");
    } else if (this.ammo <= 0) {
      this.endTurn("ammo");
    } else {
      this.botShotWait = this.randomRange(
        CONFIG.BOT.NEXT_SHOT_DELAY_MIN_SECONDS,
        CONFIG.BOT.NEXT_SHOT_DELAY_MAX_SECONDS
      );
    }
  }

  damageActor(actor, zone, amount) {
    if (!actor.alive || actor.health <= 0) return false;

    actor.health = Math.max(0, actor.health - amount);
    actor.playHit(zone);
    this.effects.showCallout(actor, zone, amount);

    if (actor.health <= 0) actor.die();
    return true;
  }

  resolveBlocker(intersection) {
    const entry = this.world.entryForMesh(intersection.object);
    if (!entry || !entry.active) return false;

    const point = intersection.point.clone();

    if (entry.kind === "wall") {
      this.world.destroy(entry);
      this.effects.addBurst(point, 0xd9d7ce);
      this.setNotice("Lubang terbuka di tembok. Tembakan berikutnya bisa lewat.");
      return false;
    }

    if (entry.kind === "crate") {
      this.world.destroy(entry);
      this.effects.addBurst(point, 0xb6804d);
      this.setNotice("Peti pecah dan membuka jalur tembakan.");
      return false;
    }

    if (entry.kind === "greenBarrel") {
      this.effects.addBurst(point, 0x9acb7c);
      this.setNotice("Drum hijau menahan peluru.");
      return false;
    }

    if (entry.kind === "redBarrel") {
      return this.explodeBarrel(entry);
    }

    return false;
  }

  explodeBarrel(entry) {
    const center = entry.root.position.clone();
    this.world.destroy(entry);
    this.effects.addExplosion(center);

    const broken = this.world.breakNear(
      center,
      CONFIG.WORLD.BARREL_BLAST_RADIUS
    );

    for (const item of broken) {
      this.effects.addBurst(item.root.position.clone(), 0xb9aa8e);
    }

    let damaged = false;
    const actors = [this.player, this.bot];

    for (const actor of actors) {
      if (!actor.alive) continue;

      if (
        actor.group.position.distanceTo(center) <=
        CONFIG.WORLD.BARREL_BLAST_RADIUS
      ) {
        if (this.damageActor(actor, "BARREL", CONFIG.DAMAGE.BARREL)) {
          damaged = true;
        }
      }
    }

    this.setNotice("Drum merah meledak!");
    return damaged;
  }

  checkMatchEnd() {
    const playerDead = this.player.health <= 0;
    const botDead = this.bot.health <= 0;

    if (!playerDead && !botDead) return false;

    if (playerDead && botDead) {
      this.result = "DRAW";
    } else if (botDead) {
      this.result = "VICTORY";
    } else {
      this.result = "DEFEAT";
    }

    this.phase = "ended";
    this.botAimActive = false;
    this.enemyAimLine.visible = false;
    return true;
  }

  endTurn(reason) {
    if (this.phase === "ended" || this.phase === "turnEnd") return;

    this.phase = "turnEnd";
    this.turnEndRemaining = CONFIG.GAME.TURN_SWITCH_DELAY_SECONDS;
    this.botAimActive = false;
    this.enemyAimLine.visible = false;

    if (this.player.alive) {
      this.player.setAnimation(this.player.defaultAnimation());
    }
    if (this.bot.alive) {
      this.bot.setAnimation(this.bot.defaultAnimation());
    }

    if (reason === "ammo") this.setNotice("Peluru habis. Giliran berganti.");
  }

  setNotice(message) {
    this.notice = message;
    this.noticeVersion += 1;
    this.noticeTime = CONFIG.EFFECTS.NOTICE_MS / 1000;
  }

  getSnapshot() {
    return {
      started: this.started,
      phase: this.phase,
      localRole: this.localRole,
      turnNumber: this.turnNumber,
      hideRemaining: this.hideRemaining,
      ammo: this.ammo,
      playerHp: this.player.health,
      botHp: this.bot.health,
      result: this.result,
      notice: this.notice,
      noticeVersion: this.noticeVersion
    };
  }
}
