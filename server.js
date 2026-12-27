const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');

const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8'};

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch (_) { res.writeHead(400); return res.end('Bad request'); }
  if (pathname === '/ping') { res.writeHead(204); return res.end(); }
  let file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); return res.end('Forbidden'); }
  if (pathname === '/') file = path.join(ROOT, 'index.html');
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {'Content-Type':mime[path.extname(file).toLowerCase()] || 'application/octet-stream','Cache-Control':'no-cache'});
    fs.createReadStream(file).pipe(res);
  });
});
const io = new Server(server, { cors: { origin: true, credentials: false }, maxHttpBufferSize: 1e5 });
const rooms = new Map();
function passwordHash(password, salt) { return crypto.scryptSync(String(password), salt, 32); }
function roomPassword(password) { const salt=crypto.randomBytes(16); return {salt:salt.toString('hex'),hash:passwordHash(password,salt)}; }
function roomPasswordMatches(password, record) { try { const got=passwordHash(password,Buffer.from(record.salt,'hex')); return crypto.timingSafeEqual(got,record.hash); } catch (_) { return false; } }
const roomCode = () => Math.random().toString(36).slice(2,8).toUpperCase();
function cleanName(v) { return String(v || 'Player').replace(/[<>]/g,'').trim().slice(0,16) || 'Player'; }
function publicState(s) { return {id:s.id,name:s.name,x:s.x,y:s.y,z:s.z,rot:s.rot,v:s.v||'',lift:s.lift||'',e:s.e||'',h:s.h||''}; }
function leave(socket) {
  const room = socket.data.room;
  if (!room) return;
  socket.to(room).emit('playerLeft', socket.id);
  socket.leave(room);
  const state = rooms.get(room);
  if (state) {
    state.players.delete(socket.id);
    if (!state.players.size) rooms.delete(room);
  }
  socket.data.room = null;
}
io.on('connection', socket => {
  socket.data.room = null;
  socket.data.name = 'Player';
  socket.on('createRoom', data => {
    const code = String(data && data.room || '').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
    const pass = String(data && data.password || '');
    const name = cleanName(data && data.name);
    if (code.length < 3) return socket.emit('roomError',{message:'Room ID must be 3–8 letters or numbers.'});
    if (pass.length < 4 || pass.length > 64) return socket.emit('roomError',{message:'Room password must be 4–64 characters.'});
    if (rooms.has(code)) return socket.emit('roomError',{message:'That room ID is already in use. Choose another ID or join it.'});
    leave(socket);
    rooms.set(code, {players:new Map(), completed:new Set(), password:roomPassword(pass)});
    socket.data.room = code; socket.data.name = name;
    rooms.get(code).players.set(socket.id,{id:socket.id,name,x:0,y:0,z:0,rot:0,lastMove:0});
    socket.join(code);
    socket.emit('roomCreated',{room:code});
  });
  socket.on('joinRoom', data => {
    const code = String(data && data.room || '').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
    const name = cleanName(data && data.name);
    if (code.length < 3) return socket.emit('roomError',{message:'Room ID must be 3–8 letters or numbers.'});
    const state = rooms.get(code);
    if (!state) return socket.emit('roomError',{message:'Room not found. Check the code or create a new room.'});
    if (!roomPasswordMatches(String(data && data.password || ''),state.password)) return socket.emit('roomError',{message:'Incorrect room password.'});
    if (state.players.size >= 8) return socket.emit('roomError',{message:'This room is full (8 players maximum).'});
    leave(socket);
    const existing = [...state.players.values()].map(publicState);
    socket.data.room = code; socket.data.name = name;
    state.players.set(socket.id,{id:socket.id,name,x:0,y:0,z:0,rot:0,lastMove:0});
    socket.join(code);
    socket.emit('roomJoined',{room:code,players:existing,completed:[...state.completed]});
    socket.to(code).emit('playerJoined',publicState(state.players.get(socket.id)));
  });
  socket.on('playerMove', data => {
    const code = socket.data.room, state = code && rooms.get(code);
    if (!state || !data) return;
    const p = state.players.get(socket.id), now = Date.now();
    if (!p || now - p.lastMove < 45) return;
    p.lastMove = now;
    p.name = cleanName(data.name);
    p.x = Math.max(-166,Math.min(166,Number(data.x)||0));
    p.y = Math.max(0,Math.min(8,Number(data.y)||0));
    p.z = Math.max(-64,Math.min(207,Number(data.z)||0));
    p.v = ['Sports Car','Sedan Car','Bike','Monster Truck','Cycle'].includes(data.v) ? data.v : '';
    p.e = ['wave','dance','laugh','sit'].includes(data.e) ? data.e : '';
    p.h = ['cap','top','glasses','crown'].includes(data.h) ? data.h : '';
    const room = rooms.get(socket.data.room), host = room && room.players.get(data.lift);
    p.lift = host && data.lift !== socket.id && host.v && !host.lift && ![...room.players].some(([id,o]) => id !== socket.id && o.lift === data.lift) ? data.lift : '';
    p.rot = Number.isFinite(Number(data.rot)) ? Number(data.rot) : 0;
    socket.to(code).emit('playerMoved',publicState(p));
  });
  socket.on('quickChat', data => {
    const code = socket.data.room, i = data && data.i, now = Date.now();
    if (!code || ![0,1,2,3].includes(i) || now - (socket.data.lastChat || 0) < 1500) return;
    socket.data.lastChat = now;
    socket.to(code).emit('quickChat', {id:socket.id, i});
  });
  socket.on('social', data => {
    const code = socket.data.room, state = code && rooms.get(code), now = Date.now();
    if (!state || !data || now - (socket.data.lastSocial || 0) < 1000) return;
    const msg = {type:data.type, id:socket.id, name:socket.data.name};
    if (data.type === 'five' && state.players.has(data.to)) socket.to(data.to).emit('social', msg);
    else if (data.type === 'race') { state.race = true; io.to(code).emit('social', msg); }
    else if (data.type === 'won' && state.race) { state.race = false; io.to(code).emit('social', msg); }
    else return;
    socket.data.lastSocial = now;
  });
  // shared mission: starts only when a player asks for it
  const roomNow = () => rooms.get(socket.data.room);
  const team = st => ({done:st.mission.done.size, names:[...st.players.keys()].map(id => io.sockets.sockets.get(id)?.data.name || 'Player')});
  const finish = (code, st) => {
    if (!st.mission || rooms.get(code) !== st) return;
    clearTimeout(st.mission.timer); io.to(code).emit('missionResult', team(st)); st.mission = null;
  };
  socket.on('startMission', () => {
    const code = socket.data.room, st = roomNow(); if (!st || st.mission) return;
    st.mission = {done:new Set(), end:Date.now()+600000, timer:setTimeout(() => finish(code, st), 600000)};
    io.to(code).emit('missionStart', {seconds:600, by:socket.data.name, done:[]});
  });
  socket.on('missionSync', () => { const st = roomNow(); if (st?.mission) socket.emit('missionStart', {seconds:Math.ceil((st.mission.end-Date.now())/1000), by:'Room', done:[...st.mission.done]}); });
  socket.on('endMission', () => { const st = roomNow(); if (st) finish(socket.data.room, st); });
  socket.on('teamDone', data => {
    const st = roomNow(), id = String(data?.id || '').slice(0,40);
    if (!st?.mission || !/^[a-zA-Z0-9_-]+$/.test(id) || st.mission.done.has(id) || st.mission.done.size >= 15) return;
    st.mission.done.add(id);
    socket.to(socket.data.room).emit('teamProgress', {id, by:socket.data.name});
    if (st.mission.done.size === 15) finish(socket.data.room, st);
  });
  socket.on('secret', data => {
    const code = socket.data.room, st = code && rooms.get(code), i = data?.i;
    if (!st || ![0,1,2,3,4].includes(i)) return;
    st.found = st.found || new Set(); if (st.found.has(i)) return;
    st.found.add(i); socket.to(code).emit('secret', {i, by:socket.data.name});
  });
  socket.on('secretSync', () => { const st = rooms.get(socket.data.room); for (const i of st?.found || []) socket.emit('secret', {i, by:'Room'}); });
  socket.on('missionComplete', data => {
    const code = socket.data.room, state = code && rooms.get(code);
    const id = String(data && data.id || '').slice(0,40);
    if (!state || !/^[a-zA-Z0-9_-]+$/.test(id) || state.completed.has(id)) return;
    state.completed.add(id);
    socket.to(code).emit('missionComplete',{id});
  });
  socket.on('disconnect', () => leave(socket));
});
server.on('error', err => {
  console.error('\nSERVER STARTUP ERROR:', err.code || err.message);
  if (err.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' is already in use. Close the other College Kalesh server window or change PORT.');
  } else if (err.code === 'EACCES') {
    console.error('Permission denied for port ' + PORT + '. Try another PORT.');
  }
  process.exit(1);
});
server.listen(PORT, HOST, () => {
  console.log('College Kalesh multiplayer server is RUNNING.');
  console.log('Open this address on this PC: http://localhost:' + PORT);
  console.log('Health check: http://localhost:' + PORT + '/ping');
  console.log('Keep this window open. Press Ctrl+C to stop.');
});
