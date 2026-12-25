import crypto from "crypto";

export interface MatchPair<T> {
  giver: T;
  recipient: T;
}

function shuffle<T>(items: T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Generates a cryptographically random Secret Santa assignment supporting
 * optional manual pins from the Admin (pinnedByIndex: giverIdx -> recipientIdx).
 */
export function createSecretSantaMatching<T extends { id: string }>(
  participants: T[],
  options: {
    preventMutualPairs?: boolean;
    pinnedByIndex?: Record<number, number>;
  } = {}
): MatchPair<T>[] {
  const n = participants.length;
  if (n < 3) {
    throw new Error("At least 3 participants are required for Secret Santa.");
  }

  const preventMutualPairs = options.preventMutualPairs ?? true;
  const pinnedByIndex = options.pinnedByIndex ?? {};

  const perm = new Array<number>(n).fill(-1);
  const usedRecipients = new Set<number>();

  for (const [gKey, rVal] of Object.entries(pinnedByIndex)) {
    const g = Number(gKey);
    const r = Number(rVal);
    if (!Number.isInteger(g) || !Number.isInteger(r) || g < 0 || g >= n || r < 0 || r >= n) {
      continue;
    }
    if (g === r) {
      throw new Error("A participant cannot be paired with themselves.");
    }
    if (usedRecipients.has(r)) {
      throw new Error("Duplicate recipient selected in manual pairings.");
    }
    perm[g] = r;
    usedRecipients.add(r);
  }

  const freeGivers: number[] = [];
  const freeRecipients: number[] = [];
  for (let i = 0; i < n; i++) {
    if (perm[i] === -1) freeGivers.push(i);
    if (!usedRecipients.has(i)) freeRecipients.push(i);
  }

  let finalPerm: number[] | null = null;

  if (freeGivers.length === 0) {
    finalPerm = perm;
  } else if (freeGivers.length === 1 && freeGivers[0] === freeRecipients[0]) {
    throw new Error("Manual pairings leave one participant matched with themselves.");
  } else if (freeGivers.length === n && preventMutualPairs) {
    finalPerm = sattoloCycle(n);
  } else {
    const isNoMutual = (cand: number[]) => {
      for (let i = 0; i < n; i++) {
        const pinnedA = pinnedByIndex[i] !== undefined;
        const r = cand[i];
        const pinnedB = pinnedByIndex[r] !== undefined;
        if (!pinnedA && !pinnedB && cand[r] === i) return false;
      }
      return true;
    };

    for (let attempt = 0; attempt < 400; attempt++) {
      const shuffled = shuffle(freeRecipients);
      let ok = true;
      for (let k = 0; k < freeGivers.length; k++) {
        if (freeGivers[k] === shuffled[k]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;

      const cand = perm.slice();
      for (let k = 0; k < freeGivers.length; k++) {
        cand[freeGivers[k]] = shuffled[k];
      }
      if (preventMutualPairs && attempt < 300 && !isNoMutual(cand)) {
        continue;
      }
      finalPerm = cand;
      break;
    }

    if (!finalPerm) {
      const cand = perm.slice();
      const used = new Set(usedRecipients);
      const remSet = new Set(freeRecipients);
      const ordered = freeGivers.slice().sort((a, b) => (remSet.has(a) ? 0 : 1) - (remSet.has(b) ? 0 : 1));

      const backtrack = (idx: number): boolean => {
        if (idx === ordered.length) return true;
        const g = ordered[idx];
        for (const r of shuffle(freeRecipients.filter((x) => !used.has(x) && x !== g))) {
          cand[g] = r;
          used.add(r);
          if (backtrack(idx + 1)) return true;
          used.delete(r);
          cand[g] = -1;
        }
        return false;
      };

      if (backtrack(0)) {
        finalPerm = cand;
      }
    }
  }

  if (!finalPerm) {
    throw new Error("Could not find a valid pairing with the current manual overrides.");
  }

  const seenRecipients = new Set<number>();
  for (let i = 0; i < n; i++) {
    const r = finalPerm[i];
    if (r === i || seenRecipients.has(r)) {
      throw new Error("Invariant violation in Secret Santa matching.");
    }
    seenRecipients.add(r);
  }

  return participants.map((giver, idx) => ({
    giver,
    recipient: participants[finalPerm![idx]],
  }));
}

function sattoloCycle(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i);
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const perm = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    perm[order[i]] = order[(i + 1) % n];
  }
  return perm;
}
