// Oyun dünyası "birim" cinsinden tanımlanır. Ekran yüksekliği her zaman
// WORLD_H birime eşlenir, böylece oyun her telefonda aynı oranda görünür.
export const WORLD_H = 400;

// Fizik
export const GRAVITY = 1900;
export const JUMP_V = 680;
export const DOUBLE_JUMP_V = 560;
export const JUMP_CUT_V = 300; // parmak erken kalkarsa zıplama kısalır
export const RUN_SPEED = 250;
export const GROUND_ACCEL = 2600;
export const AIR_ACCEL = 1700;
export const MAX_FALL = 950;

// Oyun hissi için küçük toleranslar
export const COYOTE_TIME = 0.1; // kenardan düştükten hemen sonra hâlâ zıplayabilme
export const JUMP_BUFFER = 0.12; // yere değmeden az önce basılan zıplamayı hatırlama

// Köpek
export const DOG_W = 46;
export const DOG_H = 32;

// Kurallar
export const BONE_RADIUS = 36; // kemiği almak için yaklaşma mesafesi (cömert)
export const FALL_LIMIT = 520;
export const HIT_PENALTY = 3; // saniye
export const INVULN_TIME = 1.2;

// Kuş
export const BIRD_W = 44;
export const BIRD_H = 26;
