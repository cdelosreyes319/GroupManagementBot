// services/groupAccess.ts
// Pure rules for who may assign which rank: the bot (by its own group rank) and
// the officer running /rank (by theirs). Both must pass before any change.

// Decides whether the bot may change a target's rank to newRank.
// - newRank must not be 0 (guest) or 255 (owner) and must be below the bot.
// - the target must be a member (rank not 0) and below the bot.
export function canBotAssign(
  botRank: number,
  targetRank: number,
  newRank: number,
): { ok: true } | { ok: false; why: string } {
  if (newRank === 0) {
    return { ok: false, why: "Cannot assign the guest rank (0)." };
  }
  if (newRank === 255) {
    return { ok: false, why: "Cannot assign the owner rank (255)." };
  }
  if (newRank >= botRank) {
    return { ok: false, why: "That rank is at or above the bot's own rank." };
  }
  if (targetRank === 0) {
    return { ok: false, why: "The target is not a member of that group." };
  }
  if (targetRank >= botRank) {
    return { ok: false, why: "The target's current rank is at or above the bot's own rank." };
  }
  return { ok: true };
}

// Decides whether an officer may change a target to newRank, judged by the
// officer's own rank in that group. Strictly below, so no one can create peers
// or touch a peer or superior (an Adjudant cannot make a Maréchal).
// - the officer must be a member (rank not 0)
// - the target's current rank must be below the officer's
// - newRank must be below the officer's
export function canOfficerAssign(
  officerRank: number,
  targetRank: number,
  newRank: number,
  officerRankName: string,
): { ok: true } | { ok: false; why: string } {
  if (officerRank === 0) {
    return { ok: false, why: "You are not a member of that group, so you cannot rank anyone in it." };
  }
  if (targetRank >= officerRank) {
    return {
      ok: false,
      why: `That member's current rank is at or above your own (${officerRankName}).`,
    };
  }
  if (newRank >= officerRank) {
    return { ok: false, why: `You can only give ranks below your own (${officerRankName}).` };
  }
  return { ok: true };
}
