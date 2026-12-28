// Классы (как было)
window.SPECIES = {
  warrior:   { name: "Warrior",   icon: "icons/warrior.png" },
  ranger:    { name: "Ranger",    icon: "icons/ranger.png" },
  mystic:    { name: "Mystic",    icon: "icons/mystic.png" },
  support:   { name: "Support",   icon: "icons/support.png" },
  protector: { name: "Protector", icon: "icons/protector.png" },
};
window.SPECIES_KEYS = Object.keys(window.SPECIES);

// 44 модели пингвинов (11 elite + 11 alpha + 11 eternal + 11 infinity)
window.MODELS = {
  // Elite
  blacksmith_elite: { name: "Blacksmith", rarity: "elite", icon: "icons/models/blacksmith_elite.png" },
  builder_elite:    { name: "Builder",    rarity: "elite", icon: "icons/models/builder_elite.png" },
  diver_elite:      { name: "Diver",      rarity: "elite", icon: "icons/models/diver_elite.png" },
  fisher_elite:     { name: "Fisher",     rarity: "elite", icon: "icons/models/fisher_elite.png" },
  guardian_elite:   { name: "Guardian",   rarity: "elite", icon: "icons/models/guardian_elite.png" },
  hunter_elite:     { name: "Hunter",     rarity: "elite", icon: "icons/models/hunter_elite.png" },
  navigator_elite:  { name: "Navigator",  rarity: "elite", icon: "icons/models/navigator_elite.png" },
  raider_elite:     { name: "Raider",     rarity: "elite", icon: "icons/models/raider_elite.png" },
  scout_elite:      { name: "Scout",      rarity: "elite", icon: "icons/models/scout_elite.png" },
  trader_elite:     { name: "Trader",     rarity: "elite", icon: "icons/models/trader_elite.png" },
  garland_elite:    { name: "Garland",    rarity: "elite", icon: "icons/models/garland_elite.png" },

  // Alpha
  ancient_alpha:    { name: "Ancient",    rarity: "alpha", icon: "icons/models/ancient_alpha.png" },
  crystal_alpha:    { name: "Crystal",    rarity: "alpha", icon: "icons/models/crystal_alpha.png" },
  cyber:            { name: "Cyber",      rarity: "alpha", icon: "icons/models/cyber.png" },
  dark_mage:        { name: "Dark Mage",  rarity: "alpha", icon: "icons/models/dark_mage.png" },
  emperor_alpha:    { name: "Emperor",    rarity: "alpha", icon: "icons/models/emperor_alpha.png" },
  frost_keeper:     { name: "Frost Keeper", rarity: "alpha", icon: "icons/models/frost_keeper.png" },
  ghost_alpha:      { name: "Ghost",      rarity: "alpha", icon: "icons/models/ghost_alpha.png" },
  lava:             { name: "Lava",       rarity: "alpha", icon: "icons/models/lava.png" },
  oracle_alpha:     { name: "Oracle",     rarity: "alpha", icon: "icons/models/oracle_alpha.png" },
  storm_alpha:      { name: "Storm",      rarity: "alpha", icon: "icons/models/storm_alpha.png" },
  firework_alpha:   { name: "Firework",   rarity: "alpha", icon: "icons/models/firework_alpha.png" },

  // Eternal
  ancient_eternal:  { name: "Ancient",    rarity: "eternal", icon: "icons/models/ancient_eternal.png" },
  crystal_eternal:  { name: "Crystal",    rarity: "eternal", icon: "icons/models/crystal_eternal.png" },
  emperor_eternal:  { name: "Emperor",    rarity: "eternal", icon: "icons/models/emperor_eternal.png" },
  flame_eternal:    { name: "Flame",      rarity: "eternal", icon: "icons/models/flame_eternal.png" },
  frost_eternal:    { name: "Frost",      rarity: "eternal", icon: "icons/models/frost_eternal.png" },
  ghost_eternal:    { name: "Ghost",      rarity: "eternal", icon: "icons/models/ghost_eternal.png" },
  moon_eternal:     { name: "Moon",       rarity: "eternal", icon: "icons/models/moon_eternal.png" },
  oracle_eternal:   { name: "Oracle",     rarity: "eternal", icon: "icons/models/oracle_eternal.png" },
  storm_eternal:    { name: "Storm",      rarity: "eternal", icon: "icons/models/storm_eternal.png" },
  void_eternal:     { name: "Void",       rarity: "eternal", icon: "icons/models/void_eternal.png" },
  aurora_eternal:   { name: "Aurora",     rarity: "eternal", icon: "icons/models/aurora_eternal.png" },

  // Infinity
  abyss_inf:        { name: "Abyss",      rarity: "infinity", icon: "icons/models/abyss_inf.png" },
  celestial_inf:    { name: "Celestial",  rarity: "infinity", icon: "icons/models/celestial_inf.png" },
  cosmic_inf:       { name: "Cosmic",     rarity: "infinity", icon: "icons/models/cosmic_inf.png" },
  genesis_inf:      { name: "Genesis",    rarity: "infinity", icon: "icons/models/genesis_inf.png" },
  nova_inf:         { name: "Nova",       rarity: "infinity", icon: "icons/models/nova_inf.png" },
  oblivion_inf:     { name: "Oblivion",   rarity: "infinity", icon: "icons/models/oblivion_inf.png" },
  prism_inf:        { name: "Prism",      rarity: "infinity", icon: "icons/models/prism_inf.png" },
  quantum_inf:      { name: "Quantum",    rarity: "infinity", icon: "icons/models/quantum_inf.png" },
  rift_inf:         { name: "Rift",       rarity: "infinity", icon: "icons/models/rift_inf.png" },
  titan_inf:        { name: "Titan",      rarity: "infinity", icon: "icons/models/titan_inf.png" },
  frostfest_infinity:{ name: "Frostfest", rarity: "infinity", icon: "icons/models/frostfest_infinity.png" },
};
window.MODEL_KEYS = Object.keys(window.MODELS);

// Рарности
window.RARITIES = {
  common:   { name: "Обычный",  icon: null },
  elite:    { name: "Elite",    icon: "icons/rarity/elite.png" },
  alpha:    { name: "Alpha",    icon: "icons/rarity/alpha.png" },
  eternal:  { name: "Eternal",  icon: "icons/rarity/eternal.png" },
  infinity: { name: "Infinity", icon: "icons/rarity/infinity.png" },
};
window.RARITY_KEYS = Object.keys(window.RARITIES);