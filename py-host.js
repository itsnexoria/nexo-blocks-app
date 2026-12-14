// Built-in Python (Pyodide). Used when no Python 3 is installed on the computer.
const fs = require('fs');

function readLine() {
  const b = Buffer.alloc(1);
  const bytes = [];
  for (;;) {
    let n = 0;
    try { n = fs.readSync(0, b, 0, 1, null); } catch (e) { if (e.code === 'EAGAIN') continue; break; }
    if (n <= 0) { if (!bytes.length) return null; break; }
    if (b[0] === 10) break;
    bytes.push(b[0]);
  }
  return Buffer.from(bytes).toString('utf8').replace(/\r$/, '');
}

(async () => {
  const src = fs.readFileSync(process.argv[2], 'utf8');
  const { loadPyodide } = require('pyodide');
  const py = await loadPyodide();
  py.setStdout({ write: (b) => { process.stdout.write(Buffer.from(b)); return b.length; } });
  py.setStderr({ write: (b) => { process.stderr.write(Buffer.from(b)); return b.length; } });
  py.setStdin({ stdin: () => { const s = readLine(); return s === null ? undefined : s; } });
  try {
    py.runPython(src, { filename: 'main.py' });
  } catch (e) {
    let msg = String(e.message || e).replace(/^PythonError: /, '');
    msg = msg.replace(/  File "\/lib\/python[^\n]*\n(?:    [^\n]*\n)*/g, '');
    process.stderr.write(msg.trim() + '\n');
    process.exitCode = 1;
  }
})();
