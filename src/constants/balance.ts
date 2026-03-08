// Time (seconds)
export const DAY_DURATION = 120;
export const DUSK_DURATION = 10;
export const NIGHT_DURATION = 60;

// Hunger
export const BASE_SATIETY = 100;
export const BASE_UPKEEP_INTERVAL = 30;
export const UPKEEP_AMOUNT = 10;
export const RAW_FRUIT_RESTORE = 20;
export const COOKED_FRUIT_RESTORE = 40;

// Combat
export const BASE_ATK = 5;
export const DARK_MODE_DURATION = 30;

// Gathering
export const BASE_GATHER_DURATION = 5;

// Training
export const TRAINING_DURATION = 15;
export const TRAINING_MIN_GAIN = 1;
export const TRAINING_MAX_GAIN = 5;

// Recruitment
export const RECRUIT_INTERVAL = 120; // in-game seconds (represents 24h in-game)
export const RECRUIT_QUEUE_MAX = 6;

// Movement
export const UNIT_SPEED = 2; // tiles per second
export const ENEMY_SPEED = 0.5;

// Map
export const INITIAL_MAP_SIZE = 24; // tiles
export const MAP_EXPAND_PER_LEVEL = 8; // tiles per core level

// Resources
export const BASE_RESOURCE_CAP = 10;

// Tool durability
export const TOOL_DURABILITY = {
  T1: 20,
  T2: 40,
  T3: 80,
  T4: 200,
} as const;

// Resource regeneration (seconds per 1 unit restored)
export const RESOURCE_REGEN_TIME: Record<string, number> = {
  WOOD: 30,
  STONE: 45,
  LEAF: 25,
  TWIG: 20,
  LIGHT_FRUIT: 60,
};

// Revival
export const REVIVAL_DURATION = 60;
export const REVIVAL_SATIETY_RESTORE = 50;
