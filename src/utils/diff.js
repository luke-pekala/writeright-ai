/**
 * computeDiff — LCS-based word-level diff
 *
 * Returns token arrays for left (original) and right (rewritten) panes,
 * where each token has { text, type } and type is "same" | "delete" | "insert".
 * Also returns summary statistics.
 *
 * @param {string} original
 * @param {string} rewritten
 * @returns {{ leftTokens, rightTokens, removed, added, origCount, rewCount, delta, pct }}
 */
export function computeDiff(original, rewritten) {
  const orig = original.split(/\s+/).filter(Boolean)
  const rew  = rewritten.split(/\s+/).filter(Boolean)

  // Build LCS table
  const dp = Array.from({ length: orig.length + 1 }, () =>
    new Array(rew.length + 1).fill(0)
  )
  for (let i = orig.length - 1; i >= 0; i--) {
    for (let j = rew.length - 1; j >= 0; j--) {
      dp[i][j] =
        orig[i] === rew[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  // Walk the table to produce annotated token lists
  const leftTokens  = []
  const rightTokens = []
  let i = 0, j = 0

  while (i < orig.length || j < rew.length) {
    if (i < orig.length && j < rew.length && orig[i] === rew[j]) {
      leftTokens.push({ text: orig[i], type: 'same' })
      rightTokens.push({ text: rew[j], type: 'same' })
      i++; j++
    } else if (j < rew.length && (i >= orig.length || dp[i][j + 1] >= dp[i + 1][j])) {
      rightTokens.push({ text: rew[j], type: 'insert' })
      j++
    } else {
      leftTokens.push({ text: orig[i], type: 'delete' })
      i++
    }
  }

  const removed   = leftTokens.filter(t => t.type === 'delete').length
  const added     = rightTokens.filter(t => t.type === 'insert').length
  const origCount = orig.length
  const rewCount  = rew.length
  const delta     = rewCount - origCount
  const pct       = origCount > 0 ? Math.round((Math.abs(delta) / origCount) * 100) : 0

  return { leftTokens, rightTokens, removed, added, origCount, rewCount, delta, pct }
}
