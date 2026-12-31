// Amounts are integers in the smallest currency unit. cutOff is the agreed business
// cut-off, not the load timestamp. filters is a normalised string.
const SCOPE = ['keyFigure', 'period', 'companyCode', 'currency', 'filters'];

export function classify(bw, dsp, knownChanges, tolerance) {
  const missing = [...SCOPE, 'cutOff'].filter((f) => bw?.[f] == null || dsp?.[f] == null);
  const mismatch = SCOPE.filter((f) => bw?.[f] !== dsp?.[f]);
  if (missing.length || mismatch.length || ![bw.amount, dsp.amount].every(Number.isInteger)) {
    return { status: 'Not comparable', missing, mismatch };
  }
  const difference = dsp.amount - bw.amount;
  if (bw.cutOff !== dsp.cutOff) return { status: 'Timing', difference };
  if (Math.abs(difference) <= tolerance) return { status: 'Match', difference };

  // Only approved changes for exactly this figure, period and company code count.
  const applied = knownChanges.filter((c) => c.approved &&
    ['keyFigure', 'period', 'companyCode', 'currency'].every((f) => c[f] === bw[f]));
  const open = difference - applied.reduce((sum, c) => sum + c.amount, 0);
  const status = Math.abs(open) <= tolerance ? 'Known change' : 'Unexplained';
  return { status, difference, open, references: applied.map((c) => c.reference) };
}
