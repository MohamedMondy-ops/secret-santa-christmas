import crypto from "crypto";

export interface MatchPair<T> {
  giver: T;
  recipient: T;
}

/**
 * Generates a cryptographically random Secret Santa assignment.
 *
 * - Every participant gives to exactly one other participant.
 * - Every participant receives from exactly one other participant.
 * - No participant is ever assigned to themselves.
 * - When `preventMutualPairs` is true (default), uses Sattolo's algorithm
 *   to create a single random cycle, preventing mutual A <-> B pairs (for n >= 3).
 * - When `preventMutualPairs` is false, samples a uniformly random derangement
 *   via CSPRNG Fisher-Yates rejection sampling.
 */
export function createSecretSantaMatching<T extends { id: string }>(
  participants: T[],
  options: { preventMutualPairs?: boolean } = {}
): MatchPair<T>[] {
  const n = participants.length;
  if (n < 3) {
    throw new Error("At least 3 participants are required for Secret Santa.");
  }

  const preventMutualPairs = options.preventMutualPairs ?? true;

  // Build permutation indices perm[i] = index of recipient for participant i
  let perm: number[] = [];

  if (preventMutualPairs) {
    perm = sattoloCycle(n);
  } else {
    perm = randomDerangement(n);
  }

  // Strictly verify all mathematical invariants before returning
  const seenRecipients = new Set<number>();
  for (let i = 0; i < n; i++) {
    const r = perm[i];
    if (r === i) {
      throw new Error("Invariant violation: self-match detected.");
    }
    if (seenRecipients.has(r)) {
      throw new Error("Invariant violation: duplicate recipient detected.");
    }
    seenRecipients.add(r);
    if (preventMutualPairs && perm[r] === i) {
      throw new Error("Invariant violation: mutual 2-cycle detected.");
    }
  }

  return participants.map((giver, idx) => ({
    giver,
    recipient: participants[perm[idx]],
  }));
}

/**
 * Sattolo's algorithm using crypto.randomInt produces a uniformly random
 * cyclic permutation of length n (single cycle -> no fixed points and no 2-cycles for n >= 3).
 */
function sattoloCycle(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i); // strictly < i
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  // Convert cyclic ordering into mapping perm[i] = recipient index
  const perm = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    perm[order[i]] = order[(i + 1) % n];
  }
  return perm;
}

/**
 * Uniformly random derangement via CSPRNG Fisher-Yates rejection sampling.
 * Expected iterations ~ e (2.718). Falls back to Sattolo after 256 retries.
 */
function randomDerangement(n: number): number[] {
  for (let attempt = 0; attempt < 256; attempt++) {
    const arr = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    let valid = true;
    for (let i = 0; i < n; i++) {
      if (arr[i] === i) {
        valid = false;
        break;
      }
    }
    if (valid) return arr;
  }
  return sattoloCycle(n);
}
