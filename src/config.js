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
    PANTS_COLOR: 0x39483b,
    HAIR_COLOR: 0x263039,
    GLOVE_COLOR: 0x47382e,
    SHOE_COLOR: 0x202327,

    /*
      Hitbox, muzzle, aim point, dan callout tetap menggunakan
      skema Phase 1 sebelumnya. Aturan damage tidak diubah.
    */
    POSES: {
      stand: {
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
        hitboxes: {
          head:      { position: [0, 0.54, 0.44],     scale: [0.56, 0.56, 0.56] },
          body:      { position: [0, 0.43, -0.02],    scale: [0.86, 0.38, 0.82] },
          leftHand:  { position: [-0.35, 0.38, 0.44], scale: [0.40, 0.40, 0.40] },
          rightHand: { position: [0.35, 0.38, 0.44],  scale: [0.40, 0.40, 0.40] },
          leftLeg:   { position: [-0.17, 0.20, -0.40],scale: [0.28, 0.30, 0.48] },
          rightLeg:  { position: [0.17, 0.20, -0.40], scale: [0.28, 0.30, 0.48] }
        },
        muzzle: [0, 0.49, 1.12],
        aimPoint: [0, 0.55, 0],
        callout: [0, 1.02, 0]
      }
    },

    MODEL: {
      SPHERE_WIDTH_SEGMENTS: 14,
      SPHERE_HEIGHT_SEGMENTS: 10,
      CYLINDER_SEGMENTS: 10,

      TORSO_BASE_SCALE: [0.32, 0.43, 0.23],
      PELVIS_BASE_SCALE: [0.28, 0.19, 0.22],
      SHIRT_PANEL_SIZE: [0.20, 0.57, 0.035],
      BELT_SIZE: [0.49, 0.085, 0.40],
      BELT_BUCKLE_SIZE: [0.09, 0.09, 0.04],

      HEAD_RADIUS: 0.22,
      NECK_RADIUS: 0.09,
      HAIR_SCALE: [1.05, 0.58, 1.05],
      HAIR_FRINGE_SCALE: [0.78, 0.30, 0.46],
      EYE_RADIUS: 0.035,
      PUPIL_RADIUS: 0.016,
      EAR_RADIUS: 0.055,
      NOSE_SCALE: [0.035, 0.055, 0.055],

      UPPER_ARM_RADIUS: 0.105,
      FOREARM_RADIUS: 0.077,
      SHOULDER_RADIUS: 0.12,
      ELBOW_RADIUS: 0.085,
      THIGH_RADIUS: 0.115,
      SHIN_RADIUS: 0.064,
      KNEE_RADIUS: 0.080,
      HAND_RADIUS: 0.085,
      SHOE_SIZE: [0.22, 0.13, 0.34],
      SHOE_SOLE_SIZE: [0.225, 0.035, 0.35],
      SHOE_Y_OFFSET: -0.045,
      SHOE_Z_OFFSET: 0.075,

      SLEEVE_SHADE: 0.76,
      RUN_ARM_SWING: 0.13,
      RUN_LEG_SWING: 0.18,
      RUN_KNEE_LIFT: 0.055,
      AIM_RAISE_RADIANS: -0.10,
      FIRE_RECOIL_RADIANS: 0.11,
      HIT_LEAN_RADIANS: 0.10,

      RIFLE: {
        BODY_SIZE: [0.14, 0.11, 0.32],
        STOCK_SIZE: [0.105, 0.09, 0.25],
        BARREL_RADIUS: 0.025,
        BARREL_LENGTH: 0.66,
        MUZZLE_RADIUS: 0.045,
        MUZZLE_LENGTH: 0.10,
        SCOPE_RADIUS: 0.045,
        SCOPE_LENGTH: 0.20,
        MAGAZINE_SIZE: [0.075, 0.21, 0.11],
        GRIP_SIZE: [0.07, 0.18, 0.08],
        BIPOD_RADIUS: 0.018
      },

      /*
        Ini adalah titik model visual. Hitbox permainan di atas tidak berubah.
      */
      POSES: {
        stand: {
          torso: {
            position: [0, 1.02, 0],
            scale: [1.00, 1.00, 1.00],
            rotation: [0, 0, 0]
          },
          pelvis: {
            position: [0, 0.63, 0],
            scale: [1.00, 1.00, 1.00],
            rotation: [0, 0, 0]
          },
          head: [0, 1.66, 0],
          shoulders: [[-0.34, 1.31, 0], [0.34, 1.31, 0]],
          elbows: [[-0.31, 1.13, 0.27], [0.31, 1.13, 0.16]],
          hands: [[-0.14, 1.16, 0.56], [0.15, 1.16, 0.38]],
          hips: [[-0.16, 0.61, 0], [0.16, 0.61, 0]],
          knees: [[-0.18, 0.34, 0.03], [0.18, 0.34, -0.02]],
          ankles: [[-0.18, 0.12, 0], [0.18, 0.12, 0]],
          rifle: {
            position: [0, 1.14, 0.43],
            rotation: [-0.06, 0, 0]
          }
        },

        crouch: {
          torso: {
            position: [0, 0.83, 0],
            scale: [1.02, 0.78, 0.98],
            rotation: [-0.10, 0, 0]
          },
          pelvis: {
            position: [0, 0.43, 0],
            scale: [1.02, 0.90, 1.00],
            rotation: [0.08, 0, 0]
          },
          head: [0, 1.22, 0],
          shoulders: [[-0.34, 1.06, 0], [0.34, 1.06, 0]],
          elbows: [[-0.30, 0.88, 0.27], [0.30, 0.88, 0.16]],
          hands: [[-0.14, 0.86, 0.55], [0.15, 0.86, 0.38]],
          hips: [[-0.17, 0.43, 0], [0.17, 0.43, 0]],
          knees: [[-0.21, 0.23, 0.12], [0.21, 0.23, 0.04]],
          ankles: [[-0.22, 0.11, 0.04], [0.22, 0.11, 0]],
          rifle: {
            position: [0, 0.84, 0.41],
            rotation: [-0.08, 0, 0]
          }
        },

        crawl: {
          torso: {
            position: [0, 0.48, -0.12],
            scale: [1.12, 0.54, 1.30],
            rotation: [1.5708, 0, 0]
          },
          pelvis: {
            position: [0, 0.36, -0.43],
            scale: [1.06, 0.78, 1.12],
            rotation: [1.5708, 0, 0]
          },
          head: [0, 0.56, 0.64],
          shoulders: [[-0.27, 0.44, 0.15], [0.27, 0.44, 0.15]],
          elbows: [[-0.38, 0.28, 0.44], [0.38, 0.28, 0.44]],
          hands: [[-0.23, 0.15, 0.70], [0.23, 0.15, 0.70]],
          hips: [[-0.16, 0.36, -0.38], [0.16, 0.36, -0.38]],
          knees: [[-0.28, 0.18, -0.59], [0.28, 0.18, -0.59]],
          ankles: [[-0.20, 0.12, -0.83], [0.20, 0.12, -0.83]],
          rifle: {
            position: [0, 0.49, 0.80],
            rotation: [0, 0, 0]
          }
        }
      }
    }
  },

  WEAPON: {
    MAX_RANGE: 50,
    TRACER_COLOR: 0xfff0b0,
    BOT_TRACER_COLOR: 0xffb6a3
  },

  WORLD: {
    SKY_COLOR: 0x91d7e7,
    FOG_COLOR: 0x9fd6de,
    FOG_NEAR: 54,
    FOG_FAR: 135,

    CAMERA_FOV: 48,
    SCOPE_FOV: 19,
    CAMERA_NEAR: 0.1,
    CAMERA_FAR: 150,
    CAMERA_POSITION: [0, 2.9, 9.5],
    CAMERA_LOOK_AT: [0, 1.1, -35.5],

    CAMERA_OFFSET: [0, 2.7, 6.4],
    CAMERA_TARGET_HEIGHT: 1.10,
    CAMERA_FOLLOW_X: 0.34,
    CAMERA_FOLLOW_SPEED: 5.0,
    CAMERA_TRANSITION_SECONDS: 1.45,
    CAMERA_TRANSITION_START_Z_OFFSET: 6.0,
    CAMERA_TRANSITION_START_HEIGHT: 3.8,
    SCOPE_RELEASE_RESET_SECONDS: 0.09,

    ISLANDS: [
      {
        position: [0, 0, 3.4],
        width: 19,
        depth: 17,
        segments: 40,
        edgeJitter: 0.045,
        sandColor: 0xe7cc91,
        sideColor: 0xb58c58
      },
      {
        position: [0, 0, -37],
        width: 18,
        depth: 14,
        segments: 36,
        edgeJitter: 0.065,
        sandColor: 0xe9ce91,
        sideColor: 0xb78d59
      }
    ],

    OCEAN_POSITION: [0, -0.49, -16],
    OCEAN_SIZE: [160, 115],
    OCEAN_COLOR: 0x36b8cf,
    WATER_TEXTURE_SIZE: 512,
    WATER_WAVE_ROWS: 22,
    WATER_WAVE_SEGMENTS: 28,
    WATER_TEXTURE_REPEAT: [8, 5],
    WATER_SCROLL_SPEED: 0.007,

    LOCAL_START: [0, 0, 3.0],
    BOT_START: [0, 0, -35.5],

    PALM_HEIGHT: 3.25,
    PALM_TRUNK_RADIUS_BOTTOM: 0.19,
    PALM_TRUNK_RADIUS_TOP: 0.12,
    PALM_LEAF_COUNT: 6,
    PALM_LEAF_LENGTH: 1.55,
    PALM_COCONUT_RADIUS: 0.12,
    PALM_TRUNK_COLOR: 0x765034,
    PALM_LEAF_COLOR: 0x2e8159,
    PALM_LEAF_LIGHT_COLOR: 0x4a9c62,
    PALM_COCONUT_COLOR: 0x86572d,

    PALMS: [
      { position: [-7.2, 0, 5.2], scale: 1.00 },
      { position: [7.1, 0, 4.5], scale: 0.90 },
      { position: [-7.0, 0, -36.2], scale: 0.94 },
      { position: [7.0, 0, -37.8], scale: 1.05 },
      { position: [-4.7, 0, -32.4], scale: 0.78 },
      { position: [4.5, 0, -42.0], scale: 0.82 }
    ],

    CLOUDS: [
      { position: [-12, 14, -23], scale: 1.05, speed: 0.22 },
      { position: [8, 16, -39], scale: 1.25, speed: -0.16 },
      { position: [1, 18, -8], scale: 0.90, speed: 0.13 },
      { position: [17, 13, -54], scale: 1.35, speed: -0.11 }
    ],
    CLOUD_WRAP_X: 28,
    CLOUD_COLOR: 0xf5ffff,
    CLOUD_OPACITY: 0.90,

    CYLINDER_SEGMENTS: 14,
    BARREL_BAND_TUBE: 0.035,
    BARREL_BLAST_RADIUS: 5.2,

    WALL_COLUMNS: 6,
    WALL_ROWS: 5,
    WALL_BRICK_GAP: 0.045,
    WALL_HEIGHT_PATTERN: [0.68, 0.90, 0.76, 1.00, 0.84, 0.63],
    BRICK_TONE_FACTORS: [0.92, 1.00, 1.07, 0.97],
    WALL_BRICK_COLOR: 0x777f82,
    WALL_EDGE_COLOR: 0x525c60,

    CRATE_FRAME_THICKNESS: 0.075,
    CRATE_COLOR: 0x9b6038,
    CRATE_DARK_COLOR: 0x613c29,
    CRATE_EDGE_COLOR: 0x4c3326,

    BARREL_BAND_COLOR: 0xd7c89f,
    BARREL_WARNING_COLOR: 0xf6d447,
    BARREL_WARNING_DARK_COLOR: 0x252a22,

    /*
      Benda aktif tetap punya jenis interaksi yang sama:
      wall, crate, greenBarrel, redBarrel.
    */
    BLOCKERS: [
      {
        id: "wall-left",
        kind: "wall",
        position: [-2.05, 1.02, -37.8],
        size: [3.2, 2.04, 0.48],
        color: 0x777f82
      },
      {
        id: "wall-right",
        kind: "wall",
        position: [2.05, 1.02, -37.8],
        size: [3.2, 2.04, 0.48],
        color: 0x777f82
      },
      {
        id: "crate-left",
        kind: "crate",
        position: [-4.75, 0.78, -35.5],
        size: [1.85, 1.56, 0.95],
        color: 0x9b6038
      },
      {
        id: "green-barrel",
        kind: "greenBarrel",
        position: [-6.55, 0.85, -37.4],
        radius: 0.78,
        height: 1.70,
        visualRadius: 0.34,
        visualHeight: 0.88,
        color: 0x43834c
      },
      {
        id: "red-barrel",
        kind: "redBarrel",
        position: [6.35, 0.49, -36.8],
        radius: 0.36,
        height: 0.98,
        color: 0xc84c41
      }
    ],

    /*
      Dekorasi pulau dekat hanya visual. Ini tidak masuk ke daftar collider
      tembakan, jadi tidak menambah aturan tabrakan atau damage.
    */
    NEAR_DECOR: [
      {
        kind: "wall",
        position: [-6.15, 0.92, -0.3],
        size: [3.25, 1.84, 0.42],
        color: 0x777f82
      },
      {
        kind: "crateStack",
        position: [6.15, 0.78, 1.9],
        size: [1.85, 1.56, 0.95],
        color: 0x9b6038
      },
      {
        kind: "greenBarrels",
        position: [-6.75, 0.85, 3.9],
        radius: 0.34,
        height: 0.88,
        color: 0x43834c
      },
      {
        kind: "redBarrel",
        position: [6.65, 0.49, 3.1],
        radius: 0.36,
        height: 0.98,
        color: 0xc84c41
      }
    ]
  },

  CONTROLS: {
    JOYSTICK_DEADZONE: 0.18,
    JOYSTICK_SIZE: 132,
    JOYSTICK_TRAVEL_RATIO: 0.33,
    SCOPE_DIAMETER: 480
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
    AIM_LINE_OPACITY: 0.90,
    HIDE_OVERLAY_SECONDS: 1.45
  },

  RENDERER: {
    MAX_PIXEL_RATIO: 1.65,
    SPHERE_WIDTH_SEGMENTS: 16,
    SPHERE_HEIGHT_SEGMENTS: 12,
    CIRCLE_SEGMENTS: 28,
    PALM_SEGMENTS: 8,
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
