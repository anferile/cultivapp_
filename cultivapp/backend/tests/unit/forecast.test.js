/**
 * Lightweight unit test of the forecast moving-average logic.
 * We replicate the math the service performs so the test does not need a DB.
 */
function movingAverage(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

describe('forecast moving average', () => {
  test('returns 0 for empty history', () => {
    expect(movingAverage([])).toBe(0);
  });

  test('returns arithmetic mean', () => {
    expect(movingAverage([100, 200, 300])).toBe(200);
  });

  test('handles single value', () => {
    expect(movingAverage([42])).toBe(42);
  });
});
