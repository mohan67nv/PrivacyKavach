/**
 * Binary Merkle tree over SHA-256 leaf hashes, with per-leaf inclusion
 * proofs. Real cryptographic commitment -- not a stand-in for a zk-SNARK
 * (which this codebase previously fabricated by slicing substrings of a
 * single flat hash into cosmetically Groth16-shaped fields). A Merkle
 * proof is the right primitive for "prove this one item is part of a
 * committed set without revealing the rest of the set" -- it just doesn't
 * additionally hide *which* leaf is being proven, which zk-SNARKs can but
 * DPDP evidence verification doesn't need.
 *
 * Odd node counts at any level are promoted unchanged (no sibling, no
 * proof step added at that level) rather than duplicated -- keeps every
 * proof exactly as short as its tree depth, no padding artifacts.
 */

export interface MerkleProofStep {
  hash: string;
  position: 'left' | 'right';
}

export interface MerkleTreeResult {
  root: string;
  /** proofs[i] is the inclusion proof for leafHashes[i] passed to buildMerkleTree. */
  proofs: MerkleProofStep[][];
}

async function sha256Hex(input: string): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPair(left: string, right: string): Promise<string> {
  return sha256Hex(left + right);
}

export async function buildMerkleTree(leafHashes: string[]): Promise<MerkleTreeResult> {
  if (leafHashes.length === 0) {
    throw new Error('Cannot build a Merkle tree with zero leaves');
  }

  let level: string[] = [...leafHashes];
  let indices: number[][] = leafHashes.map((_, i) => [i]);
  const proofs: MerkleProofStep[][] = leafHashes.map(() => []);

  while (level.length > 1) {
    const nextLevel: string[] = [];
    const nextIndices: number[][] = [];

    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const leftIdxs = indices[i];

      if (i + 1 < level.length) {
        const right = level[i + 1];
        const rightIdxs = indices[i + 1];
        const parent = await hashPair(left, right);

        for (const idx of leftIdxs) proofs[idx].push({ hash: right, position: 'right' });
        for (const idx of rightIdxs) proofs[idx].push({ hash: left, position: 'left' });

        nextLevel.push(parent);
        nextIndices.push([...leftIdxs, ...rightIdxs]);
      } else {
        // Lone node with no sibling this level -- promote unchanged.
        nextLevel.push(left);
        nextIndices.push(leftIdxs);
      }
    }

    level = nextLevel;
    indices = nextIndices;
  }

  return { root: level[0], proofs };
}

export async function verifyMerkleProof(
  leafHash: string,
  proof: MerkleProofStep[],
  root: string
): Promise<boolean> {
  let computed = leafHash;
  for (const step of proof) {
    computed = step.position === 'left'
      ? await hashPair(step.hash, computed)
      : await hashPair(computed, step.hash);
  }
  return computed === root;
}
