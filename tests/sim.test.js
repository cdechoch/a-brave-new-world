// node tests/sim.test.js [soak days]
import { readFileSync } from 'node:fs';
import { initWorld, initAirZones } from '../js/core.js';
import { AIRZ } from '../js/data/tuning.js';
import { runChecks } from './checks.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url)));
initWorld(J('world.json'), J('sources.json'), J('scenario.json')); initAirZones(AIRZ);
const R = runChecks({ days: +process.argv[2] || 60 });
for (const r of R) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.n}${r.d ? `  [${r.d}]` : ''}`);
const bad = R.filter(r => !r.ok).length; console.log(`\n${R.length - bad} of ${R.length} checks passed`); process.exit(bad ? 1 : 0);
