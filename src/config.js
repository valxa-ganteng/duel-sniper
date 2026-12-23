export const CONFIG = {
  GAME: {
    INITIAL_HP: 200,
    AMMO_PER_TURN: 3,
    HIDE_SECONDS: 3,
    FIRST_LOCAL_ROLE: "SHOOTER",
    TURN_SWITCH_DELAY_SECONDS: 0.30,
    MAX_FRAME_DELTA_SECONDS: 0.05,

    MATCH_SEARCH_MS: 900,
    OPPONENT_FOUND_MS: 750,
    VS_CARD_MS: 1300,
    CONNECTING_MS: 850,

    WIN_REWARD_COINS: 120,
    LOSS_REWARD_COINS: 35,
    WIN_REWARD_TROPHIES: 12,
    LOSS_REWARD_TROPHIES: 0
  },

  DAMAGE: {
    BODY: 50,
    HAND: 30,
    LEG: 35,
    HEAD: 100,
    BARREL: 45
  },

  DAMAGE_LABELS: {
    BODY: "BODY SHOT",
    HAND: "HANDSHOT",
    LEG: "LEG BREAK",
    HEAD: "HEADSHOT",
    BARREL: "BARREL SHOT"
  },

  BOT: {
    RUN_SPEED: 2.0,
    CROUCH_SPEED: 1.0,
    CRAWL_SPEED: 1.15,

    MOVE_DECISION_MIN_SECONDS: 0.65,
    MOVE_DECISION_MAX_SECONDS: 1.35,
    REVERSE_DIRECTION_CHANCE: 0.38,

    CRAWL_STANCE_WEIGHT: 0.24,
    CROUCH_STANCE_WEIGHT: 0.25,

    FIRST_AIM_DELAY_MIN_SECONDS: 0.45,
    FIRST_AIM_DELAY_MAX_SECONDS: 0.85,
    AIM_TIME_MIN_SECONDS: 0.65,
    AIM_TIME_MAX_SECONDS: 1.10,
    NEXT_SHOT_DELAY_MIN_SECONDS: 0.55,
    NEXT_SHOT_DELAY_MAX_SECONDS: 0.95,

    HIT_CHANCE: 0.34,
    MIN_HIT_CHANCE: 0.06,
    MOVE_DODGE_DISTANCE: 0.42,
    MOVE_DODGE_REDUCTION: 0.14,
    CROUCH_DODGE_REDUCTION: 0.06,
    CRAWL_DODGE_REDUCTION: 0.16,

    ZONE_WEIGHTS: [
      { zone: "BODY", weight: 0.62 },
      { zone: "HAND", weight: 0.10 },
      { zone: "LEG", weight: 0.18 },
      { zone: "HEAD", weight: 0.10 }
    ]
  },

  ACTOR: {
    MOVE_LIMIT_X: 2.55,
    RUN_SPEED: 3.25,
    CRAWL_SPEED: 1.20,

    HIT_REACTION_SECONDS: 0.42,
    FIRE_RECOIL_SECONDS: 0.20,
    STAND_UP_SECONDS: 0.22,
    RUN_CYCLE_SPEED: 12,
    RUN_SWING_RADIANS: 0.34,
    DEATH_TILT_RADIANS: 1.20,
    DEATH_DROP_Y: -0.08,
    SHADOW_RADIUS: 0.58,
    SHADOW_Y: 0.012,
    SHADOW_OPACITY: 0.18,

    PLAYER_COLOR: 0x1fc5b2,
    BOT_COLOR: 0xf15d51,
    SKIN_COLOR: 0xe8b68c,
    PANTS_COLOR: 0x31434a,
    RIFLE_COLOR: 0x263239,

    POSES: {
      stand: {
        visual: {
          torso:      { position: [0, 1.05, 0],       scale: [0.58, 0.78, 0.34] },
          pelvis:     { position: [0, 0.60, 0],       scale: [0.50, 0.30, 0.34] },
          head:       { position: [0, 1.64, 0],       scale: [0.34, 0.34, 0.34] },
          leftArm:    { position: [-0.39, 1.00, 0.08], scale: [0.18, 0.56, 0.20] },
          rightArm:   { position: [0.39, 1.00, 0.08],  scale: [0.18, 0.56, 0.20] },
          leftHand:   { position: [-0.40, 0.72, 0.25], scale: [0.16, 0.16, 0.16] },
          rightHand:  { position: [0.40, 0.72, 0.25],  scale: [0.16, 0.16, 0.16] },
          leftLeg:    { position: [-0.16, 0.31, 0],    scale: [0.22, 0.60, 0.25] },
          rightLeg:   { position: [0.16, 0.31, 0],     scale: [0.22, 0.60, 0.25] },
          rifleBody:  { position: [0, 0.97, 0.42],     scale: [0.66, 0.10, 0.12] },
          rifleBarrel:{ position: [0, 0.97, 0.77],     scale: [0.38, 0.05, 0.055] }
        },
        hitboxes: {
          head:      { position: [0, 1.64, 0],        scale: [0.58, 0.58, 0.58] },
          body:      { position: [0, 1.05, 0],        scale: [0.78, 0.92, 0.54] },
          leftHand:  { position: [-0.43, 1.00, 0.10], scale: [0.42, 0.42, 0.42] },
          rightHand: { position: [0.43, 1.00, 0.10],  scale: [0.42, 0.42, 0.42] },
          leftLeg:   { position: [-0.16, 0.32, 0],    scale: [0.30, 0.64, 0.36] },
          rightLeg:  { position: [0.16, 0.32, 0],     scale: [0.30, 0.64, 0.36] }
        },
        muzzle: [0, 0.98, 0.88],
        aimPoint: [0, 1.12, 0],
        callout: [0, 2.02, 0]
      },

      crouch: {
        visual: {
          torso:      { position: [0, 0.82, 0],        scale: [0.60, 0.66, 0.36] },
          pelvis:     { position: [0, 0.40, 0],        scale: [0.52, 0.28, 0.34] },
          head:       { position: [0, 1.25, 0],        scale: [0.34, 0.34, 0.34] },
          leftArm:    { position: [-0.39, 0.78, 0.08], scale: [0.18, 0.48, 0.20] },
          rightArm:   { position: [0.39, 0.78, 0.08],  scale: [0.18, 0.48, 0.20] },
          leftHand:   { position: [-0.40, 0.62, 0.25], scale: [0.16, 0.16, 0.16] },
          rightHand:  { position: [0.40, 0.62, 0.25],  scale: [0.16, 0.16, 0.16] },
          leftLeg:    { position: [-0.16, 0.26, 0],    scale: [0.23, 0.46, 0.25] },
          rightLeg:   { position: [0.16, 0.26, 0],     scale: [0.23, 0.46, 0.25] },
          rifleBody:  { position: [0, 0.78, 0.42],     scale: [0.66, 0.10, 0.12] },
          rifleBarrel:{ position: [0, 0.78, 0.77],     scale: [0.38, 0.05, 0.055] }
        },
        hitboxes: {
          head:      { position: [0, 1.25, 0],        scale: [0.58, 0.58, 0.58] },
          body:      { position: [0, 0.82, 0],        scale: [0.78, 0.72, 0.54] },
          leftHand:  { position: [-0.43, 0.78, 0.10], scale: [0.42, 0.42, 0.42] },
          rightHand: { position: [0.43, 0.78, 0.10],  scale: [0.42, 0.42, 0.42] },
          leftLeg:   { position: [-0.16, 0.27, 0],    scale: [0.30, 0.50, 0.36] },
          rightLeg:  { position: [0.16, 0.27, 0],     scale: [0.30, 0.50, 0.36] }
        },
        muzzle: [0, 0.79, 0.88],
        aimPoint: [0, 0.88, 0],
        callout: [0, 1.65, 0]
      },

      crawl: {
        visual: {
          torso:      { position: [0, 0.44, -0.02],   scale: [0.82, 0.34, 0.72] },
          pelvis:     { position: [0, 0.28, -0.32],   scale: [0.54, 0.24, 0.50] },
          head:       { position: [0, 0.53, 0.43],    scale: [0.34, 0.34, 0.34] },
          leftArm:    { position: [-0.32, 0.39, 0.28], scale: [0.17, 0.22, 0.48] },
          rightArm:   { position: [0.32, 0.39, 0.28],  scale: [0.17, 0.22, 0.48] },
          leftHand:   { position: [-0.32, 0.38, 0.52], scale: [0.16, 0.16, 0.16] },
          rightHand:  { position: [0.32, 0.38, 0.52],  scale: [0.16, 0.16, 0.16] },
          leftLeg:    { position: [-0.17, 0.19, -0.40],scale: [0.22, 0.20, 0.48] },
          rightLeg:   { position: [0.17, 0.19, -0.40], scale: [0.22, 0.20, 0.48] },
          rifleBody:  { position: [0, 0.49, 0.69],    scale: [0.68, 0.10, 0.12] },
          rifleBarrel:{ position: [0, 0.49, 1.02],    scale: [0.38, 0.05, 0.055] }
        },
        hitboxes: {
          head:      { position: [0, 0.54, 0.44],    scale: [0.56, 0.56, 0.56] },
          body:      { position: [0, 0.43, -0.02],   scale: [0.86, 0.38, 0.82] },
          leftHand:  { position: [-0.35, 0.38, 0.44],scale: [0.40, 0.40, 0.40] },
          rightHand: { position: [0.35, 0.38, 0.44], scale: [0.40, 0.40, 0.40] },
          leftLeg:   { position: [-0.17, 0.20, -0.40],scale: [0.28, 0.30, 0.48] },
          rightLeg:  { position: [0.17, 0.20, -0.40], scale: [0.28, 0.30, 0.48] }
        },
        muzzle: [0, 0.49, 1.12],
        aimPoint: [0, 0.55, 0],
        callout: [0, 1.02, 0]
      }
    }
  },

  WEAPON: {
    MAX_RANGE: 50,
    TRACER_COLOR: 0xfff0b0,
    BOT_TRACER_COLOR: 0xffb6a3
  },

  WORLD: {
    SKY_COLOR: 0x91d0df,
    FOG_COLOR: 0x9fd6de,
    FOG_NEAR: 19,
    FOG_FAR: 48,

    CAMERA_FOV: 42,
    CAMERA_NEAR: 0.1,
    CAMERA_FAR: 90,
    CAMERA_POSITION: [0, 9.2, 15.4],
    CAMERA_LOOK_AT: [0, 1.0, -0.45],

    GROUND_WIDTH: 48,
    GROUND_DEPTH: 42,
    GROUND_Y: -0.08,
    SAND_COLOR: 0xd8c092,

    SEA_POSITION: [0, -0.035, -12],
    SEA_SIZE: [48, 10],
    SEA_COLOR: 0x42b6c4,

    HEMISPHERE_LIGHT_INTENSITY: 1.65,
    SUN_LIGHT_INTENSITY: 2.15,
    SUN_POSITION: [-5, 12, 8],

    PALM_POSITIONS: [
      [-5.3, 0, -7.5],
      [5.3, 0, -8.5],
      [-5.6, 0, 7.5],
      [5.6, 0, 7.8]
    ],
    PALM_TRUNK_HEIGHT: 3.0,
    PALM_TRUNK_RADIUS_BOTTOM: 0.19,
    PALM_TRUNK_RADIUS_TOP: 0.12,
    PALM_LEAF_COUNT: 5,
    PALM_LEAF_LENGTH: 1.45,
    PALM_LEAF_RADIUS: 0.20,
    PALM_TRUNK_COLOR: 0x755033,
    PALM_LEAF_COLOR: 0x327c58,

    CYLINDER_SEGMENTS: 14,
    BARREL_BAND_TUBE: 0.035,

    BARREL_BLAST_RADIUS: 5.2,

    LOCAL_START: [0, 0, 4.1],
    BOT_START: [0, 0, -4.1],

    BLOCKERS: [
      {
        id: "wall-left",
        kind: "wall",
        position: [-1.72, 1.05, 0],
        size: [1.62, 2.1, 0.42],
        color: 0x8a9291
      },
      {
        id: "wall-right",
        kind: "wall",
        position: [1.72, 1.05, 0],
        size: [1.62, 2.1, 0.42],
        color: 0x969b94
      },
      {
        id: "crate-left",
        kind: "crate",
        position: [-3.1, 0.48, 0.45],
        size: [0.96, 0.96, 0.96],
        color: 0x9a6940
      },
      {
        id: "green-barrel",
        kind: "greenBarrel",
        position: [-2.88, 0.49, -0.25],
        radius: 0.34,
        height: 0.98,
        color: 0x43834c
      },
      {
        id: "red-barrel",
        kind: "redBarrel",
        position: [2.88, 0.49, -0.25],
        radius: 0.34,
        height: 0.98,
        color: 0xc84c41
      }
    ]
  },

  CONTROLS: {
    JOYSTICK_DEADZONE: 0.18,
    JOYSTICK_SIZE: 132,
    JOYSTICK_TRAVEL_RATIO: 0.33,
    SCOPE_DIAMETER: 176
  },

  EFFECTS: {
    CALLOUT_MS: 1100,
    NOTICE_MS: 1300,

    PARTICLE_COUNT: 12,
    PARTICLE_SIZE: 0.10,
    PARTICLE_SPREAD: 2.1,
    PARTICLE_UP_SPEED: 2.8,
    PARTICLE_GRAVITY: 5.0,
    PARTICLE_LIFE_SECONDS: 0.65,

    TRACER_LIFE_SECONDS: 0.15,
    EXPLOSION_LIFE_SECONDS: 0.42,
    EXPLOSION_VISUAL_RADIUS: 1.15,
    EXPLOSION_EXPANSION_SCALE: 0.65,

    AIM_LINE_COLOR: 0xff2639,
    AIM_LINE_OPACITY: 0.90
  },

  RENDERER: {
    MAX_PIXEL_RATIO: 1.65,
    SPHERE_WIDTH_SEGMENTS: 16,
    SPHERE_HEIGHT_SEGMENTS: 12,
    CIRCLE_SEGMENTS: 20,
    PALM_SEGMENTS: 7,
    PARTICLE_COLOR: 0xffbd69
  },

  UI: {
    ZONE_ICONS: {
      BODY: "●",
      HAND: "✦",
      LEG: "◆",
      HEAD: "✹",
      BARREL: "✹"
    }
  }
};
