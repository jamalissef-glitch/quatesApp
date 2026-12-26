// Known test data, written to data/quotes.json before each test,
// so every test starts from the same 3 quotes.
import { writeFileSync } from "node:fs";
import path from "node:path";

export const DATA_FILE = path.join(process.cwd(), "data", "quotes.json");
export const BACKUP_FILE = DATA_FILE + ".e2e-backup";

const t = (minute: number) => `2026-01-01T10:${String(minute).padStart(2, "0")}:00.000Z`;

export const QUOTES = [
  {
    id: "q-seneca",
    text: "We suffer more often in imagination than in reality.",
    author: "Seneca",
    source: "Letters from a Stoic",
    tags: ["stoicism"],
    status: "in-progress",
    createdAt: t(3),
    updatedAt: t(3),
  },
  {
    id: "q-frost",
    text: "The best way out is always through.",
    author: "Robert Frost",
    source: "A Servant to Servants",
    tags: ["courage", "work"],
    status: "not-started",
    createdAt: t(2),
    updatedAt: t(2),
  },
  {
    id: "q-marcus",
    text: "What we do now echoes in eternity.",
    author: "Marcus Aurelius",
    tags: ["stoicism", "work"],
    notes: "Popularised by the film Gladiator.",
    status: "done",
    createdAt: t(1),
    updatedAt: t(1),
  },
];

export function resetData() {
  writeFileSync(DATA_FILE, JSON.stringify(QUOTES, null, 2) + "\n", "utf8");
}
