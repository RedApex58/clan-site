// Классы (как было)
window.SPECIES = {
  warrior:   { name: "Warrior",   icon: "icons/warrior.png" },
  ranger:    { name: "Ranger",    icon: "icons/ranger.png" },
  mystic:    { name: "Mystic",    icon: "icons/mystic.png" },
  support:   { name: "Support",   icon: "icons/support.png" },
  protector: { name: "Protector", icon: "icons/protector.png" },
};
window.SPECIES_KEYS = Object.keys(window.SPECIES);

// 20 моделей пингвинов
window.MODELS = {
  blacksmith_elite: { name: "Blacksmith", icon: "icons/models/blacksmith_elite.png" },
  builder_elite:    { name: "Builder",    icon: "icons/models/builder_elite.png" },
  diver_elite:      { name: "Diver",      icon: "icons/models/diver_elite.png" },
  fisher_elite:     { name: "Fisher",     icon: "icons/models/fisher_elite.png" },
  guardian_elite:   { name: "Guardian",   icon: "icons/models/guardian_elite.png" },
  hunter_elite:     { name: "Hunter",     icon: "icons/models/hunter_elite.png" },
  navigator_elite:  { name: "Navigator",  icon: "icons/models/navigator_elite.png" },
  raider_elite:     { name: "Raider",     icon: "icons/models/raider_elite.png" },
  scout_elite:      { name: "Scout",      icon: "icons/models/scout_elite.png" },
  trader_elite:     { name: "Trader",     icon: "icons/models/trader_elite.png" },
  ancient_alpha:    { name: "Ancient",    icon: "icons/models/ancient_alpha.png" },
  crystal_alpha:    { name: "Crystal",    icon: "icons/models/crystal_alpha.png" },
  cyber:            { name: "Cyber",      icon: "icons/models/cyber.png" },
  dark_mage:        { name: "Dark Mage",  icon: "icons/models/dark_mage.png" },
  emperor_alpha:    { name: "Emperor",    icon: "icons/models/emperor_alpha.png" },
  frost_keeper:     { name: "Frost Keeper", icon: "icons/models/frost_keeper.png" },
  ghost_alpha:      { name: "Ghost",      icon: "icons/models/ghost_alpha.png" },
  lava:             { name: "Lava",       icon: "icons/models/lava.png" },
  oracle_alpha:     { name: "Oracle",     icon: "icons/models/oracle_alpha.png" },
  storm_alpha:      { name: "Storm",      icon: "icons/models/storm_alpha.png" },
};
window.MODEL_KEYS = Object.keys(window.MODELS);

// Рарность
window.RARITIES = {
  common: { name: "Обычный", icon: null },
  elite:  { name: "Elite",   icon: "icons/rarity/elite.png" },
  alpha:  { name: "Alpha",   icon: "icons/rarity/alpha.png" },
};
window.RARITY_KEYS = Object.keys(window.RARITIES);