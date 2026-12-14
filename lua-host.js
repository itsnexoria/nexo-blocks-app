// Built-in Lua 5.3 (fengari). Used when no Lua is installed on the computer.
const fs = require('fs');
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = require('fengari');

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

const src = fs.readFileSync(process.argv[2]);
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

lua.lua_pushjsfunction(L, (L2) => {
  process.stdout.write(to_jsstring(lua.lua_tostring(L2, 1)));
  return 0;
});
lua.lua_setglobal(L, to_luastring('__nx_write'));
lua.lua_pushjsfunction(L, (L2) => {
  const s = readLine();
  if (s === null) lua.lua_pushnil(L2); else lua.lua_pushstring(L2, to_luastring(s));
  return 1;
});
lua.lua_setglobal(L, to_luastring('__nx_read'));

const prelude = [
  'local w, r = __nx_write, __nx_read',
  '__nx_write, __nx_read = nil, nil',
  'local function out(...) for i = 1, select("#", ...) do w(tostring((select(i, ...)))) end end',
  'print = function(...) for i = 1, select("#", ...) do if i > 1 then w("\\t") end w(tostring((select(i, ...)))) end w("\\n") end',
  'io = {}',
  'io.write = function(...) out(...) end',
  'io.read = function() return r() end',
  'io.stdout = { flush = function() end, setvbuf = function() end, write = function(self, ...) out(...) return self end }',
  'io.stderr = { write = function(self, ...) return self end }'
].join('\n');
lauxlib.luaL_dostring(L, to_luastring(prelude));

let st = lauxlib.luaL_loadbuffer(L, src, src.length, to_luastring('=main.lua'));
if (st === 0) st = lua.lua_pcall(L, 0, 0, 0);
if (st !== 0) {
  const m = lua.lua_tostring(L, -1);
  process.stderr.write('lua: ' + (m ? to_jsstring(m) : 'error') + '\n');
  process.exitCode = 1;
}
