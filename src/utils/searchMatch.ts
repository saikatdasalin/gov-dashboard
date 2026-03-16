function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function tokenize(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter((token) => token.length > 1);
}

function tokenOverlapScore(queryTokens: string[], candidateTokens: string[]): number {
  if (!queryTokens.length || !candidateTokens.length) return 0;

  let overlap = 0;
  let prefixHits = 0;

  for (const queryToken of queryTokens) {
    const exact = candidateTokens.some((candidateToken) => candidateToken === queryToken);
    const prefix =
      !exact &&
      queryToken.length >= 3 &&
      candidateTokens.some((candidateToken) => candidateToken.startsWith(queryToken));

    if (exact) overlap += 1;
    if (prefix) prefixHits += 1;
  }

  if (overlap === 0 && prefixHits === 0) return 0;

  const queryCoverage = overlap / queryTokens.length;
  const candidateCoverage = overlap / candidateTokens.length;

  return (
    overlap * 70 +
    prefixHits * 16 +
    Math.round(queryCoverage * 140) +
    Math.round(candidateCoverage * 70)
  );
}

export function scoreSearchMatch(query: string, candidate: string): number {
  const normalizedQuery = normalize(query);
  const normalizedCandidate = normalize(candidate);

  if (!normalizedQuery || !normalizedCandidate) return 0;
  if (normalizedQuery === normalizedCandidate) return 1000;

  let score = 0;

  if (normalizedCandidate.startsWith(normalizedQuery)) {
    score += 260;
  }
  if (normalizedCandidate.includes(normalizedQuery)) {
    score += 180 + Math.min(80, normalizedQuery.length * 2);
  }
  if (
    normalizedQuery.includes(normalizedCandidate) &&
    normalizedCandidate.length >= 4
  ) {
    score += 90 + Math.min(50, normalizedCandidate.length);
  }

  const queryTokens = tokenize(normalizedQuery);
  const candidateTokens = tokenize(normalizedCandidate);
  score += tokenOverlapScore(queryTokens, candidateTokens);

  const allQueryTokensMatch =
    queryTokens.length > 0 &&
    queryTokens.every((queryToken) =>
      candidateTokens.some(
        (candidateToken) =>
          candidateToken === queryToken ||
          (queryToken.length >= 3 && candidateToken.startsWith(queryToken)),
      ),
    );

  if (allQueryTokensMatch) score += 120;

  return score;
}

export function scoreAgainstCandidates(
  query: string,
  candidates: string[],
): number {
  let best = 0;
  for (const candidate of candidates) {
    const score = scoreSearchMatch(query, candidate);
    if (score > best) best = score;
  }
  return best;
}

export function matchesSearch(
  query: string,
  candidates: string[],
  threshold = 120,
): boolean {
  return scoreAgainstCandidates(query, candidates) >= threshold;
}
