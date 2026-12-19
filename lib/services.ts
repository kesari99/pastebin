import { randomBytes } from "node:crypto";
import { PostgresPasteRepository } from "./paste-repository";
import { PasteService } from "./paste-service";

// Composition root: the one place where concrete implementations are chosen
// and wired together. Routes import pasteService and nothing lower-level.

// 9 random bytes -> 12 URL-safe characters, about 72 bits of entropy.
function randomPasteId(): string {
  return randomBytes(9).toString("base64url");
}

export const pasteService = new PasteService(new PostgresPasteRepository(), randomPasteId);
