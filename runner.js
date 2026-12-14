const { spawn, execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function unpacked(p) {
  const u = p.replace(/app\.asar(?!\.unpacked)/, 'app.asar.unpacked');
  return u !== p && fs.existsSync(u) ? u : p;
}

function probe(cmd, args) {
  return new Promise((resolve) => {
    try {
      execFile(cmd, args, { timeout: 5000, windowsHide: true }, (err, so, se) => {
        if (err) return resolve(null);
        const t = String((so || '') + (se || '')).trim().split(/\r?\n/)[0];
        resolve(t || cmd);
      });
    } catch (e) { resolve(null); }
  });
}

function createRunner(opts) {
  const emit = opts.emit;
  const runs = new Map();
  let found = null;
  const P = () => {
    const workDir = opts.workDir || null;
    const libDir = opts.libDir || (workDir ? path.join(workDir, '.libs') : null);
    return { workDir: workDir, libDir: libDir, pyLibs: libDir && path.join(libDir, 'py'), jsLibs: libDir && path.join(libDir, 'js') };
  };

  async function detect() {
    if (found) return found;
    const out = {
      js: { ok: true, ver: 'Node ' + process.versions.node + ' (built in)', cmd: opts.execPath || process.execPath, pre: [], env: { ELECTRON_RUN_AS_NODE: '1' } },
      py: { ok: false },
      lua: { ok: false },
      rb: { ok: false },
      php: { ok: false }
    };
    const pys = [['python3', []], ['python', []], ['py', ['-3']]];
    for (const c of (opts.noNative ? [] : pys)) {
      const v = await probe(c[0], c[1].concat(['--version']));
      if (v && /^Python 3/.test(v)) { out.py = { ok: true, ver: v, cmd: c[0], pre: c[1] }; break; }
    }
    for (const c of (opts.noNative ? [] : ['lua', 'lua5.4', 'lua5.3', 'luajit'])) {
      const v = await probe(c, ['-v']);
      if (v && /lua/i.test(v)) { out.lua = { ok: true, ver: v.replace(/\s*(--)?\s*Copyright.*/i, '').trim(), cmd: c, pre: [] }; break; }
    }
    const rbv = opts.noNative ? null : await probe('ruby', ['-v']);
    if (rbv && /ruby/i.test(rbv)) out.rb = { ok: true, ver: rbv.replace(/\s*\[.*$/, '').replace(/\s*\(.*$/, ''), cmd: 'ruby', pre: [] };
    const phpv = opts.noNative ? null : await probe('php', ['-v']);
    if (phpv && /php/i.test(phpv)) out.php = { ok: true, ver: phpv.replace(/\s*\(cli\).*$/i, ''), cmd: 'php', pre: ['-d', 'display_errors=stderr', '-d', 'error_reporting=E_ALL', '-f'] };
    if (!out.lua.ok) out.lua = { ok: true, ver: 'Lua 5.3 (built in)', cmd: opts.execPath || process.execPath, pre: [unpacked(path.join(__dirname, 'lua-host.js'))], env: { ELECTRON_RUN_AS_NODE: '1' }, builtin: true };
    if (!out.py.ok) out.py = { ok: true, ver: 'Python 3.14 (built in)', cmd: opts.execPath || process.execPath, pre: [unpacked(path.join(__dirname, 'py-host.js'))], env: { ELECTRON_RUN_AS_NODE: '1' }, builtin: true };
    found = out;
    return out;
  }

  async function list() {
    const r = await detect();
    const o = {};
    Object.keys(r).forEach((k) => { o[k] = { ok: r[k].ok, ver: r[k].ver || '' }; });
    return o;
  }

  function kill(run) {
    try {
      if (process.platform === 'win32') execFile('taskkill', ['/pid', String(run.child.pid), '/T', '/F'], () => {});
      else run.child.kill('SIGKILL');
    } catch (e) { /* already gone */ }
  }

  async function start(msg) {
    const id = msg.id, lang = msg.lang, code = msg.code;
    const all = await detect();
    const r = all[lang];
    if (!r || !r.ok) { emit({ id: id, type: 'err', data: 'No runtime found for ' + lang + '.\n' }); emit({ id: id, type: 'exit', code: -1, ms: 0 }); return; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexo-'));
    const file = path.join(dir, 'main.' + ({ py: 'py', lua: 'lua', rb: 'rb', php: 'php' }[lang] || 'js'));
    const src = lang === 'lua' ? 'io.stdout:setvbuf("no") math.randomseed(os.time()) ' + code : lang === 'rb' ? '$stdout.sync = true; ' + code : lang === 'php' ? '<?php ' + code : code;
    fs.writeFileSync(file, src, 'utf8');
    const args = lang === 'py' && !r.builtin ? r.pre.concat(['-u', file]) : r.pre.concat([file]);
    const env = Object.assign({}, process.env, r.env || {}, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' });
    const { workDir, libDir, pyLibs, jsLibs } = P();
    if (libDir) {
      env.PYTHONPATH = [pyLibs, process.env.PYTHONPATH].filter(Boolean).join(path.delimiter);
      env.NODE_PATH = [path.join(jsLibs, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter);
    }
    let cwd = dir;
    if (workDir) { try { fs.mkdirSync(workDir, { recursive: true }); cwd = workDir; } catch (e) { /* use temp dir */ } }
    const t0 = Date.now();
    const run = { child: null, dir: dir, out: '', err: '', timer: null, bytes: 0, stopped: false, done: false };
    runs.set(id, run);

    function flush() {
      run.timer = null;
      if (run.out) emit({ id: id, type: 'out', data: run.out });
      if (run.err) emit({ id: id, type: 'err', data: run.err });
      run.out = ''; run.err = '';
    }
    function push(k, str) {
      if (run.done) return;
      run.bytes += str.length;
      if (run.bytes > 4e6) {
        if (!run.stopped) { run.stopped = true; run.err += '\n[Too much output, stopped]\n'; kill(run); }
        return;
      }
      run[k] += str;
      if (!run.timer) run.timer = setTimeout(flush, 25);
    }
    function finish(code2, sig) {
      if (run.done) return;
      run.done = true;
      clearTimeout(run.timer);
      flush();
      runs.delete(id);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
      emit({ id: id, type: 'exit', code: code2, signal: sig, ms: Date.now() - t0, stopped: run.stopped });
    }

    try {
      run.child = spawn(r.cmd, args, { cwd: cwd, env: env, windowsHide: true });
    } catch (e) {
      run.err += String(e.message) + '\n'; finish(-1, null); return;
    }
    run.child.stdout.setEncoding('utf8');
    run.child.stderr.setEncoding('utf8');
    run.child.stdout.on('data', (d) => push('out', d));
    run.child.stderr.on('data', (d) => push('err', d));
    run.child.stdin.on('error', () => {});
    run.child.on('error', (e) => { run.err += String(e.message) + '\n'; finish(-1, null); });
    run.child.on('close', (c, s) => finish(c, s));
  }

  const PKG_OK = /^(@[a-z0-9][\w.-]*\/)?[A-Za-z0-9][\w.-]*(\[[\w,]+\])?(==[\w.]+)?$/;
  async function install(lang, name) {
    name = String(name || '').trim();
    const { libDir, pyLibs, jsLibs } = P();
    if (!libDir) return { ok: false, log: 'Package folder is not set up.' };
    if (!PKG_OK.test(name)) return { ok: false, log: 'That package name is not valid.' };
    const all = await detect();
    let cmd, args, cwd = libDir;
    if (lang === 'py') {
      if (all.py.builtin) return { ok: false, log: 'Installing Python packages needs Python 3 installed on your computer (python.org). The built-in Python cannot install packages.' };
      fs.mkdirSync(pyLibs, { recursive: true });
      cmd = all.py.cmd; args = all.py.pre.concat(['-m', 'pip', 'install', '--upgrade', '--disable-pip-version-check', '--target', pyLibs, name]);
    } else if (lang === 'js') {
      fs.mkdirSync(jsLibs, { recursive: true });
      cmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'; args = ['install', '--no-audit', '--no-fund', '--prefix', jsLibs, name];
    } else return { ok: false, log: 'Lua packages cannot be installed from here.' };
    return new Promise((resolve) => {
      let log = '';
      let child;
      try { child = spawn(cmd, args, { cwd: cwd, windowsHide: true, shell: process.platform === 'win32' && lang === 'js' }); }
      catch (e) { return resolve({ ok: false, log: String(e.message) }); }
      const t = setTimeout(() => { try { child.kill(); } catch (e) { /* gone */ } log += '\nTimed out.'; }, 300000);
      const add = (d) => { log += d; if (log.length > 20000) log = log.slice(-20000); };
      child.stdout.on('data', add); child.stderr.on('data', add);
      child.on('error', (e) => { clearTimeout(t); resolve({ ok: false, log: (e.code === 'ENOENT' ? (lang === 'py' ? 'Python was not found.' : 'npm was not found. Install Node.js from nodejs.org.') : String(e.message)) }); });
      child.on('close', (c) => { clearTimeout(t); resolve({ ok: c === 0, log: log.split(/\r?\n/).filter((l) => l.trim() && !/^(WARNING|npm notice)/.test(l)).slice(-4).join('\n') }); });
    });
  }

  function stop(id) { const r = runs.get(id); if (r && r.child) { r.stopped = true; kill(r); } }
  function stdin(id, text) {
    const r = runs.get(id);
    if (r && r.child && r.child.stdin.writable) { try { r.child.stdin.write(text); } catch (e) { /* ignore */ } }
  }
  function killAll() { runs.forEach((r) => { r.stopped = true; if (r.child) kill(r); }); }

  return { detect: detect, list: list, start: start, stop: stop, stdin: stdin, killAll: killAll, install: install };
}

module.exports = { createRunner };
