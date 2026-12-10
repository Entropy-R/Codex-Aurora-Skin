export const EFFECT_DEFAULTS = Object.freeze({
  glass: true,
  glassBlur: 14,
  threadRing: "soft",
  streamCursor: false,
  streamFade: false,
  streamTrail: false,
  inputCaret: false,
  inputTrail: false,
  inputParticles: false,
  streamParticles: false,
  particlesColor: "theme",
  rainbowText: false,
  rainbowStrength: 70,
  wallpaper: true,
  panelGlass: true,
});

export const EFFECT_LIMITS = Object.freeze({
  glassBlur: Object.freeze({ min: 4, max: 24 }),
  rainbowStrength: Object.freeze({ min: 20, max: 100 }),
});

const choices = {
  threadRing: ["off", "soft", "rainbow"],
  particlesColor: ["theme", "gold"],
};

export function normalizeEffects(value = {}, base = EFFECT_DEFAULTS) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("视觉效果必须是对象");
  }
  const result = { ...base };
  for (const [key, setting] of Object.entries(value)) {
    if (!Object.hasOwn(EFFECT_DEFAULTS, key)) throw new Error("未知的视觉效果参数");
    const range = EFFECT_LIMITS[key];
    const valid = range
      ? Number.isInteger(setting) && setting >= range.min && setting <= range.max
      : choices[key] ? choices[key].includes(setting) : typeof setting === "boolean";
    if (!valid) throw new Error(`视觉效果参数 ${key} 不合法`);
    result[key] = setting;
  }
  return result;
}
