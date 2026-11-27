// CDP screenshots + console-error + control checks for the Household Budget site.
// Usage: node tools/screenshot.mjs <workdir>   (run from the repo root, or pass the repo path)
// This VM's hardened Chromium requires Hatch WebGL domain-policy switches,
// which this script generates (header line + SHA-256) before launching Chrome.
// This VM's hardened Chromium requires Hatch WebGL domain-policy switches.
import { spawn } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';

const work = process.argv[2];
const chrome = '/opt/meta-chromium/chrome';
const port = 9333;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'hh-chrome-'));
const policyFile = path.join(os.tmpdir(), 'hh-webgl-policy.txt');
fs.writeFileSync(policyFile, 'hatch-webgl-allowed-domains-v1\nexample.com\n');
const policySha = crypto.createHash('sha256').update(fs.readFileSync(policyFile)).digest('hex');

const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--hatch-webgl-allowed-domains-file=${policyFile}`, `--hatch-webgl-allowed-domains-sha256=${policySha}`,
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const errors = [];
let msgId = 0; const pending = new Map(); let ws;
function send(method, params = {}) {
  return new Promise((resolve, reject) => { const id = ++msgId; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
async function getJson(p) {
  for (let i = 0; i < 40; i++) { try { const r = await fetch(`http://127.0.0.1:${port}${p}`); if (r.ok) return await r.json(); } catch {} await sleep(250); }
  throw new Error('CDP endpoint did not come up: ' + p);
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
}
async function shot(page, file, w, h, mobile) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url: 'file://' + path.join(work, page) });
  await sleep(1500);
  const check = await evalJs(`JSON.stringify({title: document.title, svg: document.querySelectorAll('svg').length, income: (document.getElementById('sumIncome')||{}).textContent, spent: (document.getElementById('sumSpent')||{}).textContent})`);
  console.log(file, 'render check:', check);
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(path.join(work, 'screenshots', file), Buffer.from(r.data, 'base64'));
  console.log('  saved', file);
}
try {
  const targets = await getJson('/json/list');
  const page = targets.find(t => t.type === 'page');
  if (!page) throw new Error('no page target');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); if (m.error) reject(new Error(m.error.message)); else resolve(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('CONSOLE ERROR: ' + JSON.stringify(m.params.args).slice(0, 400));
  };
  await send('Runtime.enable'); await send('Page.enable');
  await shot('index.html', 'desktop-dashboard.png', 1280, 800, false);
  // Exercise a control: month selector to October 2026 -> spent should become $5,048.
  const oct = await evalJs(`(()=>{const s=document.getElementById('monthSelect'); s.value='2026-10'; s.dispatchEvent(new Event('change')); return document.getElementById('sumSpent').textContent;})()`);
  console.log('  month selector Oct -> spent:', oct);
  if (oct !== '$5,048') throw new Error('month selector did not update (got ' + oct + ')');
  // Exercise the calculator: set income 4000 -> needs should be $2,000.
  await shot('calculator.html', 'desktop-calculator.png', 1280, 800, false);
  const calc = await evalJs(`(()=>{const i=document.getElementById('calcIncome'); i.value='4000'; i.dispatchEvent(new Event('input', {bubbles:true})); return document.getElementById('cNeeds').textContent;})()`);
  console.log('  calculator 4000 -> needs:', calc);
  if (calc !== '$2,000') throw new Error('calculator did not update (got ' + calc + ')');
  await shot('planner.html', 'desktop-planner.png', 1280, 800, false);
  await shot('index.html', 'phone-dashboard.png', 390, 844, true);
  await shot('planner.html', 'phone-planner.png', 390, 844, true);
  console.log('console errors:', errors.length ? errors : 'none');
  if (errors.length) throw new Error('console errors observed');
} finally {
  if (ws) ws.close();
  proc.kill('SIGKILL');
  fs.rmSync(profile, { recursive: true, force: true });
}
