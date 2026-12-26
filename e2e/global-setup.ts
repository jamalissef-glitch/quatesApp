// Runs once before all browser tests: backs up your real quotes.
// The function it returns runs once after all tests: puts them back.
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { BACKUP_FILE, DATA_FILE } from "./fixtures";

export default function globalSetup() {
  mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const hadData = existsSync(DATA_FILE);
  if (hadData) copyFileSync(DATA_FILE, BACKUP_FILE);

  return function globalTeardown() {
    if (hadData) {
      copyFileSync(BACKUP_FILE, DATA_FILE);
      rmSync(BACKUP_FILE);
    } else {
      rmSync(DATA_FILE, { force: true });
    }
  };
}
