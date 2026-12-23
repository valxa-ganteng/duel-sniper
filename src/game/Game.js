import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { CONFIG } from "../config.js";

const UP = new THREE.Vector3(0, 1, 0);

function vectorFromArray(values) {
  return new THREE.Vector3(values[0], values[1], values[2]);
}

function setTransform(object, transform) {
  object.position.set(
    transform.position[0],
    transform.position[1],
    transform.position[2]
  );
  object.scale.set(
    transform.scale[0],
    transform.scale[1],
    transform.scale[2]
  );
  object.rotation.set(
    transform.rotation[0],
    transform.rotation[1],
    transform.rotation[2]
  );
}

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
    this.runSwing = 0;

    this.group = new THREE.Group();
    this.group.rotation.y = facing < 0 ? Math.PI : 0;
    scene.add(this.group);

    this.model = new THREE.Group();
    this.group.add(this.model);

    this.hitboxGroup = new THREE.Group();
    this.group.add(this.hitboxGroup);

    const jacketColor = new THREE.Color(color);
    const sleeveColor = jacketColor.clone().multiplyScalar(CONFIG.ACTOR.MODEL.SLEEVE_SHADE);

    this.materials = {
      jacket: new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.78 }),
      sleeve: new THREE.MeshStandardMaterial({ color: sleeveColor, roughness: 0.82 }),
      pants: new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.PANTS_COLOR, roughness: 0.90 }),
      skin: new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.SKIN_COLOR, roughness: 0.86 }),
      hair: new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.HAIR_COLOR, roughness: 0.95 }),
      glove: new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.GLOVE_COLOR, roughness: 0.95 }),
      shoe: new THREE.MeshStandardMaterial({ color: CONFIG.ACTOR.SHOE_COLOR, roughness: 0.90 }),
      sole: new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 1 }),
      shirt: new THREE.MeshStandardMaterial({ color: 0xe8ddc8, roughness: 0.95 }),
      buckle: new THREE.MeshStandardMaterial({ color: 0xd7b658, metalness: 0.52, roughness: 0.42 }),
      eye: new THREE.MeshStandardMaterial({ color: 0x16191b, roughness: 0.45 }),
      rifle: new THREE.MeshStandardMaterial({ color: 0x29343a, metalness: 0.28, roughness: 0.68 }),
      rifleWood: new THREE.MeshStandardMaterial({ color: 0x69452e, roughness: 0.88 }),
      rifleGlass: new THREE.MeshStandardMaterial({
        color: 0x65cbd1,
        metalness: 0.35,
        roughness: 0.28,
        emissive: 0x10383d
      })
    };

    this.buildHumanModel();
    this.buildHitboxes();
    this.buildShadow();
    this.reset(startPosition, CONFIG.GAME.INITIAL_HP);
  }

  addModelPart(parent, geometry, material) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  buildHumanModel() {
    const modelConfig = CONFIG.ACTOR.MODEL;
    const sphereGeometry = new THREE.SphereGeometry(
      1,
      modelConfig.SPHERE_WIDTH_SEGMENTS,
      modelConfig.SPHERE_HEIGHT_SEGMENTS
    );

    this.torsoGroup = new THREE.Group();
    this.model.add(this.torsoGroup);

    this.torsoMesh = this.addModelPart(
      this.torsoGroup,
      sphereGeometry,
      this.materials.jacket
    );
    this.torsoMesh.scale.set(
      modelConfig.TORSO_BASE_SCALE[0],
      modelConfig.TORSO_BASE_SCALE[1],
      modelConfig.TORSO_BASE_SCALE[2]
    );

    this.shirtPanel = this.addModelPart(
      this.torsoGroup,
      new THREE.BoxGeometry(
        modelConfig.SHIRT_PANEL_SIZE[0],
        modelConfig.SHIRT_PANEL_SIZE[1],
        modelConfig.SHIRT_PANEL_SIZE[2]
      ),
      this.materials.shirt
    );
    this.shirtPanel.position.set(0, -0.015, 0.205);

    this.jacketZip = this.addModelPart(
      this.torsoGroup,
      new THREE.BoxGeometry(0.018, 0.43, 0.025),
      this.materials.sleeve
    );
    this.jacketZip.position.set(0, -0.015, 0.231);

    this.torsoButtons = [];
    for (let index = 0; index < 3; index += 1) {
      const button = this.addModelPart(
        this.torsoGroup,
        new THREE.SphereGeometry(0.022, 8, 6),
        this.materials.buckle
      );
      button.position.set(0.065, 0.11 - index * 0.12, 0.242);
      this.torsoButtons.push(button);
    }

    this.pelvisGroup = new THREE.Group();
    this.model.add(this.pelvisGroup);

    this.pelvisMesh = this.addModelPart(
      this.pelvisGroup,
      sphereGeometry,
      this.materials.pants
    );
    this.pelvisMesh.scale.set(
      modelConfig.PELVIS_BASE_SCALE[0],
      modelConfig.PELVIS_BASE_SCALE[1],
      modelConfig.PELVIS_BASE_SCALE[2]
    );

    this.belt = this.addModelPart(
      this.pelvisGroup,
      new THREE.BoxGeometry(
        modelConfig.BELT_SIZE[0],
        modelConfig.BELT_SIZE[1],
        modelConfig.BELT_SIZE[2]
      ),
      this.materials.sleeve
    );
    this.belt.position.set(0, 0.11, 0.018);

    this.buckle = this.addModelPart(
      this.pelvisGroup,
      new THREE.BoxGeometry(
        modelConfig.BELT_BUCKLE_SIZE[0],
        modelConfig.BELT_BUCKLE_SIZE[1],
        modelConfig.BELT_BUCKLE_SIZE[2]
      ),
      this.materials.buckle
    );
    this.buckle.position.set(0, 0.11, 0.23);

    this.neck = this.addModelPart(
      this.model,
      new THREE.SphereGeometry(modelConfig.NECK_RADIUS, 10, 8),
      this.materials.skin
    );

    this.headGroup = new THREE.Group();
    this.model.add(this.headGroup);

    this.headMesh = this.addModelPart(
      this.headGroup,
      new THREE.SphereGeometry(
        modelConfig.HEAD_RADIUS,
        modelConfig.SPHERE_WIDTH_SEGMENTS,
        modelConfig.SPHERE_HEIGHT_SEGMENTS
      ),
      this.materials.skin
    );

    this.hairCap = this.addModelPart(
      this.headGroup,
      new THREE.SphereGeometry(modelConfig.HEAD_RADIUS, 12, 8),
      this.materials.hair
    );
    this.hairCap.position.set(0, 0.12, -0.015);
    this.hairCap.scale.set(
      modelConfig.HAIR_SCALE[0],
      modelConfig.HAIR_SCALE[1],
      modelConfig.HAIR_SCALE[2]
    );

    this.hairFringe = this.addModelPart(
      this.headGroup,
      new THREE.SphereGeometry(modelConfig.HEAD_RADIUS, 12, 8),
      this.materials.hair
    );
    this.hairFringe.position.set(0, 0.055, 0.145);
    this.hairFringe.scale.set(
      modelConfig.HAIR_FRINGE_SCALE[0],
      modelConfig.HAIR_FRINGE_SCALE[1],
      modelConfig.HAIR_FRINGE_SCALE[2]
    );

    this.eyes = [];
    this.pupils = [];
    this.ears = [];

    for (const side of [-1, 1]) {
      const ear = this.addModelPart(
        this.headGroup,
        new THREE.SphereGeometry(modelConfig.EAR_RADIUS, 8, 6),
        this.materials.skin
      );
      ear.position.set(side * 0.205, -0.005, 0);
      this.ears.push(ear);

      const eyeWhite = this.addModelPart(
        this.headGroup,
        new THREE.SphereGeometry(modelConfig.EYE_RADIUS, 8, 6),
        this.materials.shirt
      );
      eyeWhite.position.set(side * 0.073, -0.012, 0.187);
      this.eyes.push(eyeWhite);

      const pupil = this.addModelPart(
        this.headGroup,
        new THREE.SphereGeometry(modelConfig.PUPIL_RADIUS, 7, 5),
        this.materials.eye
      );
      pupil.position.set(side * 0.073, -0.012, 0.215);
      this.pupils.push(pupil);

      const eyebrow = this.addModelPart(
        this.headGroup,
        new THREE.BoxGeometry(0.075, 0.018, 0.018),
        this.materials.hair
      );
      eyebrow.position.set(side * 0.073, 0.045, 0.19);
      eyebrow.rotation.z = side * -0.08;
    }

    this.nose = this.addModelPart(
      this.headGroup,
      new THREE.SphereGeometry(1, 8, 6),
      this.materials.skin
    );
    this.nose.position.set(0, -0.045, 0.205);
    this.nose.scale.set(
      modelConfig.NOSE_SCALE[0],
      modelConfig.NOSE_SCALE[1],
      modelConfig.NOSE_SCALE[2]
    );

    this.upperArms = [];
    this.forearms = [];
    this.shoulderJoints = [];
    this.elbowJoints = [];
    this.handGroups = [];

    for (let armIndex = 0; armIndex < 2; armIndex += 1) {
      const upperArm = this.addModelPart(
        this.model,
        new THREE.CylinderGeometry(
          modelConfig.UPPER_ARM_RADIUS * 0.90,
          modelConfig.UPPER_ARM_RADIUS,
          1,
          modelConfig.CYLINDER_SEGMENTS
        ),
        this.materials.sleeve
      );

      const forearm = this.addModelPart(
        this.model,
        new THREE.CylinderGeometry(
          modelConfig.FOREARM_RADIUS * 0.90,
          modelConfig.FOREARM_RADIUS,
          1,
          modelConfig.CYLINDER_SEGMENTS
        ),
        this.materials.sleeve
      );

      const shoulder = this.addModelPart(
        this.model,
        sphereGeometry,
        this.materials.jacket
      );
      shoulder.scale.setScalar(modelConfig.SHOULDER_RADIUS);

      const elbow = this.addModelPart(
        this.model,
        sphereGeometry,
        this.materials.sleeve
      );
      elbow.scale.setScalar(modelConfig.ELBOW_RADIUS);

      const handGroup = new THREE.Group();
      this.model.add(handGroup);

      const palm = this.addModelPart(
        handGroup,
        sphereGeometry,
        this.materials.glove
      );
      palm.scale.set(
        modelConfig.HAND_RADIUS * 0.82,
        modelConfig.HAND_RADIUS * 0.68,
        modelConfig.HAND_RADIUS
      );

      for (let fingerIndex = 0; fingerIndex < 3; fingerIndex += 1) {
        const finger = this.addModelPart(
          handGroup,
          sphereGeometry,
          this.materials.glove
        );
        finger.scale.set(0.027, 0.025, 0.055);
        finger.position.set(
          (fingerIndex - 1) * 0.043,
          -0.018,
          0.070
        );
      }

      this.upperArms.push(upperArm);
      this.forearms.push(forearm);
      this.shoulderJoints.push(shoulder);
      this.elbowJoints.push(elbow);
      this.handGroups.push(handGroup);
    }

    this.upperLegs = [];
    this.lowerLegs = [];
    this.kneeJoints = [];
    this.shoes = [];
    this.shoeSoles = [];

    for (let legIndex = 0; legIndex < 2; legIndex += 1) {
      const upperLeg = this.addModelPart(
        this.model,
        new THREE.CylinderGeometry(
          modelConfig.THIGH_RADIUS * 0.95,
          modelConfig.THIGH_RADIUS,
          1,
          modelConfig.CYLINDER_SEGMENTS
        ),
        this.materials.pants
      );

      const lowerLeg = this.addModelPart(
        this.model,
        new THREE.CylinderGeometry(
          modelConfig.SHIN_RADIUS * 0.92,
          modelConfig.SHIN_RADIUS,
          1,
          modelConfig.CYLINDER_SEGMENTS
        ),
        this.materials.skin
      );

      const knee = this.addModelPart(
        this.model,
        sphereGeometry,
        this.materials.skin
      );
      knee.scale.setScalar(modelConfig.KNEE_RADIUS);

      const shoeGroup = new THREE.Group();
      this.model.add(shoeGroup);

      const sole = this.addModelPart(
        shoeGroup,
        new THREE.BoxGeometry(
          modelConfig.SHOE_SOLE_SIZE[0],
          modelConfig.SHOE_SOLE_SIZE[1],
          modelConfig.SHOE_SOLE_SIZE[2]
        ),
        this.materials.sole
      );
      sole.position.y = -0.035;

      const shoe = this.addModelPart(
        shoeGroup,
        new THREE.BoxGeometry(
          modelConfig.SHOE_SIZE[0],
          modelConfig.SHOE_SIZE[1],
          modelConfig.SHOE_SIZE[2]
        ),
        this.materials.shoe
      );
      shoe.position.y = 0.015;

      this.upperLegs.push(upperLeg);
      this.lowerLegs.push(lowerLeg);
      this.kneeJoints.push(knee);
      this.shoes.push(shoeGroup);
      this.shoeSoles.push(sole);
    }

    this.rifleGroup = this.createRifle();
  }

  createRifle() {
    const rifleConfig = CONFIG.ACTOR.MODEL.RIFLE;
    const rifleGroup = new THREE.Group();
    this.model.add(rifleGroup);

    const body = this.addModelPart(
      rifleGroup,
      new THREE.BoxGeometry(
        rifleConfig.BODY_SIZE[0],
        rifleConfig.BODY_SIZE[1],
        rifleConfig.BODY_SIZE[2]
      ),
      this.materials.rifle
    );

    const stock = this.addModelPart(
      rifleGroup,
      new THREE.BoxGeometry(
        rifleConfig.STOCK_SIZE[0],
        rifleConfig.STOCK_SIZE[1],
        rifleConfig.STOCK_SIZE[2]
      ),
      this.materials.rifleWood
    );
    stock.position.set(0, -0.015, -0.25);

    const barrel = this.addModelPart(
      rifleGroup,
      new THREE.CylinderGeometry(
        rifleConfig.BARREL_RADIUS,
        rifleConfig.BARREL_RADIUS * 1.16,
        rifleConfig.BARREL_LENGTH,
        CONFIG.WORLD.CYLINDER_SEGMENTS
      ),
      this.materials.rifle
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.01, 0.43);

    const muzzle = this.addModelPart(
      rifleGroup,
      new THREE.CylinderGeometry(
        rifleConfig.MUZZLE_RADIUS,
        rifleConfig.MUZZLE_RADIUS,
        rifleConfig.MUZZLE_LENGTH,
        CONFIG.WORLD.CYLINDER_SEGMENTS
      ),
      this.materials.rifle
    );
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.01, 0.78);

    const scope = this.addModelPart(
      rifleGroup,
      new THREE.CylinderGeometry(
        rifleConfig.SCOPE_RADIUS,
        rifleConfig.SCOPE_RADIUS,
        rifleConfig.SCOPE_LENGTH,
        CONFIG.WORLD.CYLINDER_SEGMENTS
      ),
      this.materials.rifleGlass
    );
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.095, 0.02);

    const magazine = this.addModelPart(
      rifleGroup,
      new THREE.BoxGeometry(
        rifleConfig.MAGAZINE_SIZE[0],
        rifleConfig.MAGAZINE_SIZE[1],
        rifleConfig.MAGAZINE_SIZE[2]
      ),
      this.materials.rifle
    );
    magazine.position.set(0, -0.14, 0.035);

    const grip = this.addModelPart(
      rifleGroup,
      new THREE.BoxGeometry(
        rifleConfig.GRIP_SIZE[0],
        rifleConfig.GRIP_SIZE[1],
        rifleConfig.GRIP_SIZE[2]
      ),
      this.materials.rifleWood
    );
    grip.position.set(0.02, -0.105, 0.15);
    grip.rotation.x = -0.16;

    for (const side of [-1, 1]) {
      const bipod = this.addModelPart(
        rifleGroup,
        new THREE.CylinderGeometry(
          rifleConfig.BIPOD_RADIUS,
          rifleConfig.BIPOD_RADIUS,
          0.28,
          6
        ),
        this.materials.rifle
      );
      bipod.position.set(side * 0.09, -0.17, 0.42);
      bipod.rotation.z = side * 0.30;
    }

    return rifleGroup;
  }

  buildHitboxes() {
    const invisibleMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const boxGeometry = new THREE.BoxGeometry(1, 1, 1);

    this.hitParts = {
      head: this.makeHitPart(
        new THREE.SphereGeometry(0.5, 10, 8),
        invisibleMaterial,
        "HEAD"
      ),
      body: this.makeHitPart(boxGeometry, invisibleMaterial, "BODY"),
      leftHand: this.makeHitPart(
        new THREE.SphereGeometry(0.5, 10, 8),
        invisibleMaterial,
        "HAND"
      ),
      rightHand: this.makeHitPart(
        new THREE.SphereGeometry(0.5, 10, 8),
        invisibleMaterial,
        "HAND"
      ),
      leftLeg: this.makeHitPart(boxGeometry, invisibleMaterial, "LEG"),
      rightLeg: this.makeHitPart(boxGeometry, invisibleMaterial, "LEG")
    };
  }

  makeHitPart(geometry, material, zone) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.zone = zone;
    this.hitboxGroup.add(mesh);
    return mesh;
  }

  buildShadow() {
    const shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x152b2b,
      transparent: true,
      opacity: CONFIG.ACTOR.SHADOW_OPACITY,
      depthWrite: false
    });

    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(
        CONFIG.ACTOR.SHADOW_RADIUS,
        CONFIG.RENDERER.CIRCLE_SEGMENTS
      ),
      shadowMaterial
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = CONFIG.ACTOR.SHADOW_Y;
    this.group.add(this.shadow);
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
    this.animation = "idle_stand";
    this.animationTime = 0;
    this.runClock = 0;
    this.runSwing = 0;

    this.setPose("stand");
    this.setAnimation("idle_stand");
  }

  setPose(pose) {
    if (!CONFIG.ACTOR.POSES[pose]) return;

    const changed = this.pose !== pose;
    const previous = this.pose;
    this.pose = pose;

    const poseData = CONFIG.ACTOR.POSES[pose];

    for (const [name, data] of Object.entries(poseData.hitboxes)) {
      const part = this.hitParts[name];
      part.position.set(data.position[0], data.position[1], data.position[2]);
      part.scale.set(data.scale[0], data.scale[1], data.scale[2]);
    }

    this.applyRigPose();

    if (changed) {
      if (pose === "stand" && previous !== null && previous !== "stand") {
        this.setAnimation("stand_up", CONFIG.ACTOR.STAND_UP_SECONDS);
      } else {
        this.setAnimation(pose === "stand" ? "idle_stand" : pose);
      }
    }
  }

  applyRigPose() {
    if (!this.pose) return;

    const rig = CONFIG.ACTOR.MODEL.POSES[this.pose];

    setTransform(this.torsoGroup, rig.torso);
    setTransform(this.pelvisGroup, rig.pelvis);

    this.headGroup.position.set(rig.head[0], rig.head[1], rig.head[2]);
    this.neck.position.set(rig.head[0], rig.head[1] - 0.255, rig.head[2]);

    const isRunning = this.animation === "run" && this.pose === "stand";
    const swing = isRunning ? this.runSwing : 0;

    for (let armIndex = 0; armIndex < 2; armIndex += 1) {
      const side = armIndex === 0 ? -1 : 1;
      const shoulder = vectorFromArray(rig.shoulders[armIndex]);
      const elbow = vectorFromArray(rig.elbows[armIndex]);
      const hand = vectorFromArray(rig.hands[armIndex]);

      if (isRunning) {
        elbow.z += swing * CONFIG.ACTOR.MODEL.RUN_ARM_SWING * side;
        hand.z += swing * CONFIG.ACTOR.MODEL.RUN_ARM_SWING * side;
      }

      this.setSegment(this.upperArms[armIndex], shoulder, elbow);
      this.setSegment(this.forearms[armIndex], elbow, hand);

      this.shoulderJoints[armIndex].position.copy(shoulder);
      this.elbowJoints[armIndex].position.copy(elbow);
      this.handGroups[armIndex].position.copy(hand);
    }

    for (let legIndex = 0; legIndex < 2; legIndex += 1) {
      const side = legIndex === 0 ? -1 : 1;
      const hip = vectorFromArray(rig.hips[legIndex]);
      const knee = vectorFromArray(rig.knees[legIndex]);
      const ankle = vectorFromArray(rig.ankles[legIndex]);

      if (isRunning) {
        knee.z += swing * CONFIG.ACTOR.MODEL.RUN_LEG_SWING * side;
        knee.y += Math.max(0, swing * side) * CONFIG.ACTOR.MODEL.RUN_KNEE_LIFT;
      }

      this.setSegment(this.upperLegs[legIndex], hip, knee);
      this.setSegment(this.lowerLegs[legIndex], knee, ankle);

      this.kneeJoints[legIndex].position.copy(knee);
      this.shoes[legIndex].position.set(
        ankle.x,
        ankle.y + CONFIG.ACTOR.MODEL.SHOE_Y_OFFSET,
        ankle.z + CONFIG.ACTOR.MODEL.SHOE_Z_OFFSET
      );
    }

    this.rifleGroup.position.set(
      rig.rifle.position[0],
      rig.rifle.position[1],
      rig.rifle.position[2]
    );

    this.rifleGroup.rotation.set(
      rig.rifle.rotation[0],
      rig.rifle.rotation[1],
      rig.rifle.rotation[2]
    );

    if (this.animation === "aim") {
      this.rifleGroup.rotation.x += CONFIG.ACTOR.MODEL.AIM_RAISE_RADIANS;
    } else if (this.animation === "fire") {
      this.rifleGroup.rotation.x += CONFIG.ACTOR.MODEL.FIRE_RECOIL_RADIANS;
    }

    if (this.animation.startsWith("hit_")) {
      this.model.rotation.z =
        Math.sin(this.animationTime * 24) * CONFIG.ACTOR.MODEL.HIT_LEAN_RADIANS;
    } else if (this.animation !== "death") {
      this.model.rotation.z = 0;
    }
  }

  setSegment(mesh, start, end) {
    const direction = end.clone().sub(start);
    const length = direction.length();

    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UP, direction.normalize());
    mesh.scale.set(1, length, 1);
  }

  defaultAnimation() {
    return this.pose === "stand" ? "idle_stand" : this.pose;
  }

  setAnimation(name, duration = 0) {
    if (!this.alive && name !== "death") return;
    this.animation = name;
    this.animationTime = duration;
    this.applyRigPose();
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
      this.runSwing = Math.sin(this.runClock) * CONFIG.ACTOR.RUN_SWING_RADIANS;
    } else {
      this.runSwing = 0;
    }

    this.applyRigPose();
  }

  getMuzzlePosition() {
    const p = CONFIG.ACTOR.POSES[this.pose].muzzle;
    return this.group.localToWorld(
      new THREE.Vector3(p[0], p[1], p[2])
    );
  }

  getAimPoint() {
    const p = CONFIG.ACTOR.POSES[this.pose].aimPoint;
    return this.group.localToWorld(
      new THREE.Vector3(p[0], p[1], p[2])
    );
  }

  getCalloutPoint() {
    const p = CONFIG.ACTOR.POSES[this.pose].callout;
    return this.group.localToWorld(
      new THREE.Vector3(p[0], p[1], p[2])
    );
  }
}

class World {
  constructor(scene) {
    this.scene = scene;
    this.blockers = [];
    this.clouds = [];
    this.waterTexture = null;

    this.scene.background = new THREE.Color(CONFIG.WORLD.SKY_COLOR);
    this.scene.fog = new THREE.Fog(
      CONFIG.WORLD.FOG_COLOR,
      CONFIG.WORLD.FOG_NEAR,
      CONFIG.WORLD.FOG_FAR
    );

    this.addLights();
    this.addOcean();
    this.addIslands();
    this.addPalms();
    this.addClouds();
    this.addNearDecoration();
    this.addBlockers();
  }

  addLights() {
    const hemi = new THREE.HemisphereLight(0xe4fbff, 0x88734e, 1.8);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0d5, 2.1);
    sun.position.set(-5, 12, 8);
    this.scene.add(sun);
  }

  createWaterTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = CONFIG.WORLD.WATER_TEXTURE_SIZE;
    canvas.height = CONFIG.WORLD.WATER_TEXTURE_SIZE;

    const context = canvas.getContext("2d");
    const size = CONFIG.WORLD.WATER_TEXTURE_SIZE;

    context.fillStyle = "#38b9d0";
    context.fillRect(0, 0, size, size);

    for (let row = 0; row < CONFIG.WORLD.WATER_WAVE_ROWS; row += 1) {
      const y = (row / CONFIG.WORLD.WATER_WAVE_ROWS) * size;

      context.beginPath();
      context.moveTo(0, y);

      for (let segment = 0; segment <= CONFIG.WORLD.WATER_WAVE_SEGMENTS; segment += 1) {
        const x = (segment / CONFIG.WORLD.WATER_WAVE_SEGMENTS) * size;
        const waveY =
          y +
          Math.sin(segment * 0.72 + row * 0.63) * 5 +
          Math.sin(segment * 0.31 + row * 0.91) * 3;
        context.lineTo(x, waveY);
      }

      context.strokeStyle = row % 3 === 0
        ? "rgba(235,255,255,0.42)"
        : "rgba(205,248,255,0.24)";
      context.lineWidth = row % 3 === 0 ? 2 : 1;
      context.stroke();

      if (row % 2 === 0) {
        const speckX = (row * 53) % size;
        const speckY = (row * 31) % size;
        context.fillStyle = "rgba(255,255,255,0.48)";
        context.fillRect(speckX, speckY, 5, 2);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(
      CONFIG.WORLD.WATER_TEXTURE_REPEAT[0],
      CONFIG.WORLD.WATER_TEXTURE_REPEAT[1]
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  addOcean() {
    this.waterTexture = this.createWaterTexture();

    const waterMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.OCEAN_COLOR,
      map: this.waterTexture,
      roughness: 0.42,
      metalness: 0.05
    });

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(
        CONFIG.WORLD.OCEAN_SIZE[0],
        CONFIG.WORLD.OCEAN_SIZE[1]
      ),
      waterMaterial
    );

    water.rotation.x = -Math.PI / 2;
    water.position.set(
      CONFIG.WORLD.OCEAN_POSITION[0],
      CONFIG.WORLD.OCEAN_POSITION[1],
      CONFIG.WORLD.OCEAN_POSITION[2]
    );
    water.receiveShadow = true;
    this.scene.add(water);
  }

  addIslands() {
    for (const definition of CONFIG.WORLD.ISLANDS) {
      this.addIsland(definition);
    }
  }

  addIsland(definition) {
    const island = new THREE.Group();
    island.position.set(
      definition.position[0],
      definition.position[1],
      definition.position[2]
    );
    this.scene.add(island);

    const baseMaterial = new THREE.MeshStandardMaterial({
      color: definition.sideColor,
      roughness: 1
    });

    const base = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 18),
      baseMaterial
    );
    base.scale.set(
      definition.width / 2,
      0.42,
      definition.depth / 2
    );
    base.position.y = -0.24;
    base.receiveShadow = true;
    island.add(base);

    const shape = new THREE.Shape();

    for (let index = 0; index < definition.segments; index += 1) {
      const angle = (index / definition.segments) * Math.PI * 2;
      const wobble =
        1 +
        definition.edgeJitter *
          Math.sin(angle * 5 + definition.position[2] * 0.2);

      const x = Math.cos(angle) * definition.width * 0.5 * wobble;
      const y = Math.sin(angle) * definition.depth * 0.5 * wobble;

      if (index === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }

    shape.closePath();

    const sand = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({
        color: definition.sandColor,
        roughness: 1
      })
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.y = 0.02;
    sand.receiveShadow = true;
    island.add(sand);

    const foam = new THREE.Mesh(
      new THREE.RingGeometry(0.94, 1, definition.segments),
      new THREE.MeshBasicMaterial({
        color: 0xf1f7de,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide
      })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.scale.set(definition.width / 2, definition.depth / 2, 1);
    foam.position.y = 0.026;
    island.add(foam);
  }

  addPalms() {
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_TRUNK_COLOR,
      roughness: 1
    });

    const leafMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_LEAF_COLOR,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

    const leafLightMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_LEAF_LIGHT_COLOR,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

    const coconutMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.PALM_COCONUT_COLOR,
      roughness: 0.95
    });

    for (const definition of CONFIG.WORLD.PALMS) {
      const scale = definition.scale;
      const tree = new THREE.Group();
      tree.position.set(
        definition.position[0],
        definition.position[1],
        definition.position[2]
      );
      this.scene.add(tree);

      const height = CONFIG.WORLD.PALM_HEIGHT * scale;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
          CONFIG.WORLD.PALM_TRUNK_RADIUS_TOP * scale,
          CONFIG.WORLD.PALM_TRUNK_RADIUS_BOTTOM * scale,
          height,
          CONFIG.RENDERER.PALM_SEGMENTS
        ),
        trunkMaterial
      );
      trunk.position.y = height / 2;
      trunk.rotation.z = -0.045;
      trunk.castShadow = true;
      tree.add(trunk);

      const leafLength = CONFIG.WORLD.PALM_LEAF_LENGTH * scale;

      for (let leafIndex = 0; leafIndex < CONFIG.WORLD.PALM_LEAF_COUNT; leafIndex += 1) {
        const angle =
          (leafIndex / CONFIG.WORLD.PALM_LEAF_COUNT) * Math.PI * 2;

        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(1, 10, 7),
          leafIndex % 2 === 0 ? leafMaterial : leafLightMaterial
        );

        leaf.position.set(
          Math.cos(angle) * leafLength * 0.34,
          height - leafLength * 0.16,
          Math.sin(angle) * leafLength * 0.34
        );
        leaf.scale.set(
          leafLength * 0.20,
          leafLength * 0.075,
          leafLength * 0.72
        );
        leaf.rotation.y = Math.PI / 2 - angle;
        leaf.rotation.x = 0.18;
        leaf.castShadow = true;
        tree.add(leaf);
      }

      for (let coconutIndex = 0; coconutIndex < 3; coconutIndex += 1) {
        const angle = (coconutIndex / 3) * Math.PI * 2;
        const coconut = new THREE.Mesh(
          new THREE.SphereGeometry(
            CONFIG.WORLD.PALM_COCONUT_RADIUS * scale,
            10,
            8
          ),
          coconutMaterial
        );
        coconut.position.set(
          Math.cos(angle) * 0.13 * scale,
          height - 0.28 * scale,
          Math.sin(angle) * 0.13 * scale
        );
        coconut.castShadow = true;
        tree.add(coconut);
      }
    }
  }

  addClouds() {
    const cloudMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.CLOUD_COLOR,
      transparent: true,
      opacity: CONFIG.WORLD.CLOUD_OPACITY,
      roughness: 1,
      depthWrite: false
    });

    const puffGeometry = new THREE.SphereGeometry(1, 12, 8);
    const puffLayout = [
      { position: [0, 0, 0], scale: [1.30, 0.42, 0.55] },
      { position: [-0.78, -0.08, 0.04], scale: [0.78, 0.33, 0.50] },
      { position: [0.78, -0.05, -0.04], scale: [0.88, 0.36, 0.55] },
      { position: [0.12, 0.22, -0.05], scale: [0.80, 0.42, 0.52] }
    ];

    for (const definition of CONFIG.WORLD.CLOUDS) {
      const cloud = new THREE.Group();
      cloud.position.set(
        definition.position[0],
        definition.position[1],
        definition.position[2]
      );
      cloud.scale.setScalar(definition.scale);
      this.scene.add(cloud);

      for (const puffDefinition of puffLayout) {
        const puff = new THREE.Mesh(puffGeometry, cloudMaterial);
        puff.position.set(
          puffDefinition.position[0],
          puffDefinition.position[1],
          puffDefinition.position[2]
        );
        puff.scale.set(
          puffDefinition.scale[0],
          puffDefinition.scale[1],
          puffDefinition.scale[2]
        );
        cloud.add(puff);
      }

      this.clouds.push({
        object: cloud,
        speed: definition.speed
      });
    }
  }

  addNearDecoration() {
    for (const definition of CONFIG.WORLD.NEAR_DECOR) {
      const root = new THREE.Group();
      root.position.set(
        definition.position[0],
        definition.position[1],
        definition.position[2]
      );
      this.scene.add(root);

      if (definition.kind === "wall") {
        this.addWallVisual(root, definition.size, definition.color);
      } else if (definition.kind === "crateStack") {
        this.addCrateStackVisual(root, definition.size, definition.color);
      } else if (definition.kind === "greenBarrels") {
        this.addBarrelStackVisual(root, definition);
      } else if (definition.kind === "redBarrel") {
        this.addBarrelArt(
          root,
          0,
          0,
          0,
          definition.radius,
          definition.height,
          definition.color,
          true
        );
      }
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
    this.scene.add(root);

    const invisibleMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    let collider;

    if (definition.kind === "wall" || definition.kind === "crate") {
      collider = new THREE.Mesh(
        new THREE.BoxGeometry(
          definition.size[0],
          definition.size[1],
          definition.size[2]
        ),
        invisibleMaterial
      );
    } else {
      collider = new THREE.Mesh(
        new THREE.CylinderGeometry(
          definition.radius,
          definition.radius,
          definition.height,
          CONFIG.WORLD.CYLINDER_SEGMENTS
        ),
        invisibleMaterial
      );
    }

    root.add(collider);

    const entry = {
      id: definition.id,
      kind: definition.kind,
      root,
      mesh: collider,
      active: true
    };

    collider.userData.blockerKind = definition.kind;
    collider.userData.blockerEntry = entry;

    if (definition.kind === "wall") {
      this.addWallVisual(root, definition.size, definition.color);
    } else if (definition.kind === "crate") {
      this.addCrateStackVisual(root, definition.size, definition.color);
    } else if (definition.kind === "greenBarrel") {
      this.addBarrelStackVisual(root, definition);
    } else if (definition.kind === "redBarrel") {
      this.addBarrelArt(
        root,
        0,
        0,
        0,
        definition.radius,
        definition.height,
        definition.color,
        true
      );
    }

    this.blockers.push(entry);
  }

  addWallVisual(parent, size, baseColor) {
    const columns = CONFIG.WORLD.WALL_COLUMNS;
    const rows = CONFIG.WORLD.WALL_ROWS;
    const stepX = size[0] / columns;
    const stepY = size[1] / rows;
    const depth = size[2] * 0.90;
    const pattern = CONFIG.WORLD.WALL_HEIGHT_PATTERN;
    const toneFactors = CONFIG.WORLD.BRICK_TONE_FACTORS;
    const base = new THREE.Color(baseColor || CONFIG.WORLD.WALL_BRICK_COLOR);

    const brickMaterials = toneFactors.map((factor) => {
      return new THREE.MeshStandardMaterial({
        color: base.clone().multiplyScalar(factor),
        roughness: 0.98
      });
    });

    const brickGeometry = new THREE.BoxGeometry(
      stepX - CONFIG.WORLD.WALL_BRICK_GAP,
      stepY - CONFIG.WORLD.WALL_BRICK_GAP,
      depth
    );

    const edgeGeometry = new THREE.EdgesGeometry(brickGeometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: CONFIG.WORLD.WALL_EDGE_COLOR,
      transparent: true,
      opacity: 0.74
    });

    for (let column = 0; column < columns; column += 1) {
      const maximumFraction = pattern[column % pattern.length];

      for (let row = 0; row < rows; row += 1) {
        const rowTopFraction = (row + 1) / rows;
        if (rowTopFraction > maximumFraction) continue;

        const stagger = row % 2 === 0 ? 0 : stepX * 0.5;
        const x =
          -size[0] / 2 +
          stepX * (column + 0.5) +
          stagger;

        if (x > size[0] / 2 || x < -size[0] / 2) continue;

        const y = -size[1] / 2 + stepY * (row + 0.5);
        const materialIndex = (column + row * 2) % brickMaterials.length;

        const brick = new THREE.Mesh(
          brickGeometry,
          brickMaterials[materialIndex]
        );
        brick.position.set(x, y, 0);
        brick.castShadow = true;
        brick.receiveShadow = true;
        parent.add(brick);

        const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
        edges.position.copy(brick.position);
        parent.add(edges);
      }
    }
  }

  addCrateStackVisual(parent, size, color) {
    const unitWidth = Math.min(size[0] * 0.47, size[1] * 0.50);
    const unitHeight = Math.min(size[1] * 0.47, size[0] * 0.47);
    const unitDepth = Math.min(size[2] * 0.88, unitWidth);
    const bottomY = -size[1] / 2 + unitHeight / 2;
    const topY = bottomY + unitHeight;

    this.addCrateUnit(
      parent,
      [-unitWidth * 0.48, bottomY, 0],
      [unitWidth, unitHeight, unitDepth],
      color
    );

    this.addCrateUnit(
      parent,
      [unitWidth * 0.48, bottomY, 0],
      [unitWidth, unitHeight, unitDepth],
      color
    );

    this.addCrateUnit(
      parent,
      [0, topY, 0],
      [unitWidth, unitHeight, unitDepth],
      color
    );
  }

  addCrateUnit(parent, position, size, color) {
    const woodMaterial = new THREE.MeshStandardMaterial({
      color: color || CONFIG.WORLD.CRATE_COLOR,
      roughness: 0.94
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.CRATE_DARK_COLOR,
      roughness: 0.98
    });

    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.CRATE_EDGE_COLOR,
      roughness: 0.95
    });

    const crate = new THREE.Group();
    crate.position.set(position[0], position[1], position[2]);
    parent.add(crate);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      woodMaterial
    );
    body.castShadow = true;
    body.receiveShadow = true;
    crate.add(body);

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(size[0] * 0.70, size[1] * 0.66, 0.025),
      darkMaterial
    );
    panel.position.z = size[2] / 2 + 0.014;
    crate.add(panel);

    const thickness = CONFIG.WORLD.CRATE_FRAME_THICKNESS;

    const horizontalTop = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], thickness, thickness),
      edgeMaterial
    );
    horizontalTop.position.set(0, size[1] * 0.40, size[2] / 2 + 0.03);
    crate.add(horizontalTop);

    const horizontalBottom = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], thickness, thickness),
      edgeMaterial
    );
    horizontalBottom.position.set(0, -size[1] * 0.40, size[2] / 2 + 0.03);
    crate.add(horizontalBottom);

    for (const side of [-1, 1]) {
      const vertical = new THREE.Mesh(
        new THREE.BoxGeometry(thickness, size[1], thickness),
        edgeMaterial
      );
      vertical.position.set(
        side * size[0] * 0.42,
        0,
        size[2] / 2 + 0.03
      );
      crate.add(vertical);
    }

    const braceLength = Math.sqrt(size[0] * size[0] + size[1] * size[1]) * 0.66;

    const brace = new THREE.Mesh(
      new THREE.BoxGeometry(braceLength, thickness * 0.72, thickness * 0.72),
      edgeMaterial
    );
    brace.position.set(0, 0, size[2] / 2 + 0.045);
    brace.rotation.z = -0.52;
    crate.add(brace);
  }

  addBarrelStackVisual(parent, definition) {
    const radius = definition.visualRadius || 0.34;
    const height = definition.visualHeight || 0.88;
    const color = definition.color;

    this.addBarrelArt(
      parent,
      -radius * 0.88,
      -height * 0.48,
      0,
      radius,
      height,
      color,
      false
    );

    this.addBarrelArt(
      parent,
      radius * 0.88,
      -height * 0.48,
      0,
      radius,
      height,
      color,
      false
    );

    this.addBarrelArt(
      parent,
      0,
      height * 0.48,
      0,
      radius,
      height,
      color,
      false
    );
  }

  addBarrelArt(parent, x, y, z, radius, height, color, warning) {
    const barrelGroup = new THREE.Group();
    barrelGroup.position.set(x, y, z);
    parent.add(barrelGroup);

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.70,
      metalness: 0.18
    });

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius * 0.88,
        radius,
        height,
        CONFIG.WORLD.CYLINDER_SEGMENTS
      ),
      bodyMaterial
    );
    body.castShadow = true;
    body.receiveShadow = true;
    barrelGroup.add(body);

    const bandMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.WORLD.BARREL_BAND_COLOR,
      metalness: 0.46,
      roughness: 0.46
    });

    for (const fraction of [-0.25, 0.25]) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(
          radius * 0.88,
          CONFIG.WORLD.BARREL_BAND_TUBE,
          7,
          CONFIG.WORLD.CYLINDER_SEGMENTS
        ),
        bandMaterial
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = height * fraction;
      barrelGroup.add(band);
    }

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius * 0.83,
        radius * 0.83,
        0.045,
        CONFIG.WORLD.CYLINDER_SEGMENTS
      ),
      bandMaterial
    );
    lid.position.y = height / 2 + 0.012;
    barrelGroup.add(lid);

    if (warning) {
      const label = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 0.82, height * 0.19, 0.018),
        new THREE.MeshStandardMaterial({
          color: CONFIG.WORLD.BARREL_WARNING_COLOR,
          roughness: 0.86
        })
      );
      label.position.set(0, 0.02, radius * 0.90);
      barrelGroup.add(label);

      const symbol = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.13, height * 0.10, 3),
        new THREE.MeshBasicMaterial({
          color: CONFIG.WORLD.BARREL_WARNING_DARK_COLOR
        })
      );
      symbol.rotation.x = Math.PI / 2;
      symbol.position.set(0, 0.02, radius * 0.92 + 0.012);
      barrelGroup.add(symbol);
    }
  }

  activeMeshes() {
    return this.blockers
      .filter((entry) => entry.active)
      .map((entry) => entry.mesh);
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

  update(dt) {
    if (this.waterTexture) {
      this.waterTexture.offset.x += CONFIG.WORLD.WATER_SCROLL_SPEED * dt;
    }

    for (const cloud of this.clouds) {
      cloud.object.position.x += cloud.speed * dt;

      if (cloud.object.position.x > CONFIG.WORLD.CLOUD_WRAP_X) {
        cloud.object.position.x = -CONFIG.WORLD.CLOUD_WRAP_X;
      } else if (cloud.object.position.x < -CONFIG.WORLD.CLOUD_WRAP_X) {
        cloud.object.position.x = CONFIG.WORLD.CLOUD_WRAP_X;
      }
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
    for (let index = 0; index < CONFIG.EFFECTS.PARTICLE_COUNT; index += 1) {
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1
      });

      const geometry = new THREE.BoxGeometry(
        CONFIG.EFFECTS.PARTICLE_SIZE,
        CONFIG.EFFECTS.PARTICLE_SIZE,
        CONFIG.EFFECTS.PARTICLE_SIZE
      );

      const particle = new THREE.Mesh(geometry, material);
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
        geometry,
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

    const geometry = new THREE.SphereGeometry(1, 14, 10);
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.copy(position);
    sphere.scale.setScalar(CONFIG.EFFECTS.EXPLOSION_VISUAL_RADIUS);
    this.scene.add(sphere);

    this.live.push({
      object: sphere,
      geometry,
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
    const projected = actor.getCalloutPoint().project(this.camera);
    const canvasRect = this.canvas.getBoundingClientRect();
    const layerRect = this.floatingLayer.getBoundingClientRect();

    const x =
      canvasRect.left +
      ((projected.x + 1) / 2) * canvasRect.width -
      layerRect.left;

    const y =
      canvasRect.top +
      ((1 - projected.y) / 2) * canvasRect.height -
      layerRect.top;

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
    for (let index = this.live.length - 1; index >= 0; index -= 1) {
      const item = this.live[index];
      item.life -= dt;

      if (item.life <= 0) {
        this.scene.remove(item.object);
        item.geometry.dispose();
        item.material.dispose();
        this.live.splice(index, 1);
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
        const growth =
          1 +
          (1 - fraction) * CONFIG.EFFECTS.EXPLOSION_EXPANSION_SCALE;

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

    this.cameraTransition = null;
    this.scopeResetRemaining = 0;
    this.scopeActive = false;

    this.hideFxElement = document.getElementById("hideFx");
    this.hudElement = document.getElementById("hud");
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
    this.cameraTransition = null;
    this.scopeActive = false;
    this.scopeResetRemaining = 0;
    this.camera.fov = CONFIG.WORLD.CAMERA_FOV;
    this.camera.updateProjectionMatrix();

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
    this.cameraTransition = null;
    this.scopeActive = false;
    this.scopeResetRemaining = 0;
    this.camera.fov = CONFIG.WORLD.CAMERA_FOV;
    this.camera.updateProjectionMatrix();

    if (this.hideFxElement) this.hideFxElement.classList.remove("active");
    if (this.hudElement) this.hudElement.classList.remove("is-local-hiding");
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

    this.startCameraTransition();
    this.syncPresentationClasses();
  }

  startCameraTransition() {
    const target = this.getDesiredCameraTarget();
    const endPosition = this.getDesiredCameraPosition();

    const startPosition = new THREE.Vector3(
      target.x * CONFIG.WORLD.CAMERA_FOLLOW_X,
      CONFIG.WORLD.CAMERA_TRANSITION_START_HEIGHT,
      this.bot.group.position.z + CONFIG.WORLD.CAMERA_TRANSITION_START_Z_OFFSET
    );

    this.camera.position.copy(startPosition);
    this.camera.lookAt(target);

    this.cameraTransition = {
      elapsed: 0,
      duration: CONFIG.WORLD.CAMERA_TRANSITION_SECONDS,
      startPosition: startPosition.clone(),
      endPosition,
      startTarget: target.clone(),
      endTarget: target.clone()
    };

    this.playHideOverlay();
  }

  playHideOverlay() {
    if (!this.hideFxElement) return;

    const duration = CONFIG.EFFECTS.HIDE_OVERLAY_SECONDS;

    this.hideFxElement.style.setProperty(
      "--hide-fx-duration",
      `${duration}s`
    );

    this.hideFxElement.classList.remove("active");
    void this.hideFxElement.offsetWidth;
    this.hideFxElement.classList.add("active");

    window.setTimeout(() => {
      this.hideFxElement?.classList.remove("active");
    }, duration * 1000);
  }

  getDesiredCameraPosition() {
    const offset = CONFIG.WORLD.CAMERA_OFFSET;
    return new THREE.Vector3(
      this.player.group.position.x * CONFIG.WORLD.CAMERA_FOLLOW_X,
      this.player.group.position.y + offset[1],
      this.player.group.position.z + offset[2]
    );
  }

  getDesiredCameraTarget() {
    if (this.bot.alive) {
      return this.bot.getAimPoint();
    }

    return new THREE.Vector3(
      this.bot.group.position.x,
      CONFIG.WORLD.CAMERA_TARGET_HEIGHT,
      this.bot.group.position.z
    );
  }

  updateCamera(dt) {
    if (this.cameraTransition) {
      const transition = this.cameraTransition;
      transition.elapsed += dt;

      const rawProgress = THREE.MathUtils.clamp(
        transition.elapsed / transition.duration,
        0,
        1
      );

      const easedProgress =
        rawProgress * rawProgress * (3 - 2 * rawProgress);

      const position = new THREE.Vector3().lerpVectors(
        transition.startPosition,
        transition.endPosition,
        easedProgress
      );

      const target = new THREE.Vector3().lerpVectors(
        transition.startTarget,
        transition.endTarget,
        easedProgress
      );

      this.camera.position.copy(position);
      this.camera.lookAt(target);

      if (rawProgress >= 1) {
        this.cameraTransition = null;
      }

      return;
    }

    if (!this.started) return;

    const desiredPosition = this.getDesiredCameraPosition();
    const desiredTarget = this.getDesiredCameraTarget();
    const followAmount =
      1 - Math.exp(-CONFIG.WORLD.CAMERA_FOLLOW_SPEED * dt);

    this.camera.position.lerp(desiredPosition, followAmount);
    this.camera.lookAt(desiredTarget);
  }

  canLocalShoot() {
    return this.started &&
      this.phase === "shoot" &&
      this.localRole === "SHOOTER" &&
      this.ammo > 0;
  }

  setHumanAiming(active) {
    if (active && !this.canLocalShoot()) return;

    this.scopeActive = active;

    if (active) {
      this.scopeResetRemaining = 0;
      this.camera.fov = CONFIG.WORLD.SCOPE_FOV;
      this.camera.updateProjectionMatrix();
      this.player.setAnimation("aim");
    } else {
      /*
        Sedikit menahan zoom agar fireAt yang langsung dipanggil setelah
        pointer-up tetap memakai ray kamera scope.
      */
      this.scopeResetRemaining = CONFIG.WORLD.SCOPE_RELEASE_RESET_SECONDS;

      if (this.player.animation === "aim") {
        this.player.setAnimation(this.player.defaultAnimation());
      }
    }
  }

  update(dt, joystickInput = { active: false, x: 0, y: 0 }) {
    const step = Math.min(dt, CONFIG.GAME.MAX_FRAME_DELTA_SECONDS);

    this.world.update(step);
    this.effects.update(step);
    this.player.update(step);
    this.bot.update(step);

    if (this.scopeResetRemaining > 0) {
      this.scopeResetRemaining -= step;

      if (this.scopeResetRemaining <= 0 && !this.scopeActive) {
        this.camera.fov = CONFIG.WORLD.CAMERA_FOV;
        this.camera.updateProjectionMatrix();
      }
    }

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

    this.updateCamera(step);
    this.updateAimLine();
    this.syncPresentationClasses();
  }

  syncPresentationClasses() {
    if (!this.hudElement) return;

    const localPlayerHiding =
      this.started &&
      this.phase === "hide" &&
      this.localRole === "HIDER";

    this.hudElement.classList.toggle(
      "is-local-hiding",
      localPlayerHiding
    );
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
        roll <
        CONFIG.BOT.CRAWL_STANCE_WEIGHT + CONFIG.BOT.CROUCH_STANCE_WEIGHT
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
    const show =
      this.started &&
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
      : rayOrigin.addScaledVector(
          rayDirection,
          CONFIG.WEAPON.MAX_RANGE
        );

    this.effects.addTracer(
      this.player.getMuzzlePosition(),
      end,
      CONFIG.WEAPON.TRACER_COLOR
    );

    this.ammo -= 1;
    this.player.setAnimation(
      "fire",
      CONFIG.ACTOR.FIRE_RECOIL_SECONDS
    );

    let damaged = false;

    if (hit?.object?.userData?.zone) {
      const zone = hit.object.userData.zone;
      damaged = this.damageActor(
        this.bot,
        zone,
        CONFIG.DAMAGE[zone]
      );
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

    if (movedFarEnough) {
      chance -= CONFIG.BOT.MOVE_DODGE_REDUCTION;
    }

    if (this.player.pose === "crouch") {
      chance -= CONFIG.BOT.CROUCH_DODGE_REDUCTION;
    }

    if (this.player.pose === "crawl") {
      chance -= CONFIG.BOT.CRAWL_DODGE_REDUCTION;
    }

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
        if (
          this.damageActor(
            actor,
            "BARREL",
            CONFIG.DAMAGE.BARREL
          )
        ) {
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

    if (reason === "ammo") {
      this.setNotice("Peluru habis. Giliran berganti.");
    }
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
