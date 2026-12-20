/* Motion lint.  Run: node motion-lint.js        (~0.1s, no browser)

   The three explainers share one motion system (docs/motion-system.md). That only
   stays true if nobody drifts, so this checks, from source:

   1. The motion core block is byte-identical in all three pages, and the CSS motion
      layer in all four. Change the spec, then change every copy.
   2. Every d3 .transition() chain names its curve. d3's default is cubic in-OUT,
      which on an entrance hesitates before it moves; this piece once had 39 sites
      silently on it.
   3. No duration or delay is a bare number of 10ms or more. Timing comes from the
      tokens, or it is not part of the system. ALLOW lists the deliberate exceptions.
   4. Nothing uses an elastic, back or bounce curve. A mark that encodes a quantity
      must never overshoot, and nothing else here needs to.

   It cannot tell you whether motion LOOKS right. Only watching it does that. */
const fs = require('fs');
const path = require('path');
const P = f => path.resolve(__dirname, f);
const PAGES = ['political-health-personas.html', 'belief-based-communication.html', 'faster-than-the-rumour.html'];
const ALLOW = [/duration\(2400\)\.ease\(d3\.easeLinear\)/];   // belief: the megaphone's marching dashes, a constant-speed loop
const bad = [];

const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); return i < 0 || j < 0 ? null : s.slice(i, j + b.length); };
const norm = s => s && s.replace(/\r\n/g, '\n');

const cores = PAGES.map(f => norm(between(fs.readFileSync(P(f), 'utf8'), '/* ---- motion core', '/* ---- end motion core ---- */')));
cores.forEach((c, i) => { if (!c) bad.push(PAGES[i] + ': no motion core block'); else if (c !== cores[0]) bad.push(PAGES[i] + ': motion core differs from ' + PAGES[0]); });
const layers = PAGES.concat('index.html').map(f => norm(between(fs.readFileSync(P(f), 'utf8'), '/* ---------- MOTION LAYER', '</style>')));
layers.forEach((c, i) => { if (!c) bad.push('page ' + i + ': no CSS motion layer'); else if (c !== layers[0]) bad.push('CSS motion layer differs in page ' + i); });

for (const f of PAGES){
  const lines = fs.readFileSync(P(f), 'utf8').split(/\r?\n/);
  lines.forEach((l, i) => {
    const at = f + ':' + (i + 1);
    if (/ease(Elastic|Back|Bounce)/.test(l)) bad.push(at + ': overshooting curve');
    for (const m of l.matchAll(/\.(duration|delay)\(([^;]*)/g)){
      const arg = m[2].split(')')[0];
      if (/\b\d{2,}\b/.test(arg) && !/[A-Z_]{3,}/.test(arg.replace(/REDUCE/g, '')) && !ALLOW.some(r => r.test(l))) bad.push(at + ': literal timing ' + m[0].slice(0, 60));
    }
    if (!/\.transition\(/.test(l)) return;
    let chunk = '';
    for (let j = i; j < Math.min(i + 8, lines.length); j++){ chunk += lines[j] + '\n'; if (/;\s*(\/\/.*)?$/.test(lines[j])) break; }
    const seg = (chunk.split(/\.transition\(/)[1] || '').split(/\.on\(|\.remove\(|\.transition\(/)[0];
    if (!/\.ease(Varying)?\(/.test(seg)) bad.push(at + ': transition with no explicit curve');
  });
}

if (!bad.length) console.log('CLEAN - one motion system across ' + PAGES.length + ' pages');
else { console.log(bad.length + ' finding(s):'); bad.forEach(b => console.log('   ' + b)); process.exitCode = 1; }
