// Run: npx tsx scripts-test-engine.ts   (acceptance test for the reference storm in the brief)
import { REFERENCE, applyUpgrade, simulate, summarize, balanceError, STREETS } from './src/lib/engine';
let fails = 0; const eq = (name: string, got: number, want: number) => { const ok = Math.abs(got - want) < 1e-6; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${got} (want ${want})`); };
const run = (u: Parameters<typeof applyUpgrade>[1]) => simulate(applyUpgrade(REFERENCE, u));
for (const [label, u, ponded, div, byp, fl] of [['Baseline', 'none', 7700, 19000, 1350, 2], ['Clear School Lane', 'clear_school', 3700, 19000, 5350, 1], ['Increase diversion', 'diversion', 7700, 20350, 0, 2]] as const) {
  const f = run(u); const e = f[9];
  eq(`${label} runoff`, e.cumRunoff, 27050); eq(`${label} ponded`, e.ponded, ponded); eq(`${label} diverted`, e.cumDiverted, div); eq(`${label} bypass`, e.cumBypass, byp); eq(`${label} flooded`, e.flooded, fl);
  eq(`${label} max balance error`, Math.max(...f.map(balanceError)) < 1e-6 ? 0 : 1, 0);
}
const b = run('none')[9]; eq('School Lane depth', b.streets.school.depth, 8); eq('Market Crossing depth', b.streets.market.depth, 4.625); eq('Riverside ponded', b.streets.riverside.ponded, 0);
// Edge cases
for (const [n, sc] of [['zero rain', { ...REFERENCE, rainMmHr: 0 }], ['fully blocked', { ...REFERENCE, streets: STREETS.map((s) => ({ ...s, blocked: 1 })) }], ['zero diversion', { ...REFERENCE, diversionLpm: 0 }], ['huge diversion', { ...REFERENCE, diversionLpm: 1e6 }], ['NaN rain', { ...REFERENCE, rainMmHr: NaN }], ['negative', { ...REFERENCE, rainMmHr: -5, minutes: -3 }]] as const) {
  const f = simulate(sc as any); const bad = f.some((x) => [x.ponded, x.cumBypass, x.cumDiverted].some((v) => !Number.isFinite(v) || v < 0) || balanceError(x) > 1e-6);
  eq(`edge ${n} ok`, bad ? 1 : 0, 0);
}
console.log(summarize(run('none')).peakFlooded, 'peak flooded'); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); if (fails) process.exit(1);
