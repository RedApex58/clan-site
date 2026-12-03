import { createHash, randomInt, randomBytes } from "node:crypto";

// Соль — одна на всех, должна совпадать с секретом SALT в воркере.
// Сгенерируй один раз и запиши. НЕ МЕНЯЙ после раздачи кодов!
const SALT = "a573cd303970ae9887240ae7f72e3b73e72b40be1d16c18bf3cd08450ff80404";

const players = [
  ["p1",  "RedWings58"],
  ["p2",  "Maks_na_telege"],
  ["p3",  "Aleksandr145666"],
  ["p4",  "AjaxSpace"],
  ["p5",  "EremoWM"],
  ["p6",  "dramxa"],
  ["p7",  "insomnia688"],
  ["p8",  "fokandrey1987"],
  ["p9",  "V_talic"],
  ["p10", "Ataslik"],
];

console.log("playerId\tname\t\tcode\thash");
for (const [pid, name] of players) {
  const code = String(randomInt(0, 100000)).padStart(5, "0");
  const hash = createHash("sha256").update(SALT + code).digest("hex");
  console.log(`${pid}\t${name}\t${code}\t${hash}`);
}

console.log("\nSALT=" + SALT);