const express = require('express');
const http = require('http');
const socket = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socket(server);

app.use(express.static('public'));

let numeriEstratti = [];
let giocatori = []; // {id, nome, card: [nums], wins: {ambo:false,...}}
let presentatoreId = null;

function checkAndEmitWins() {
  // For each player compute marked count
  giocatori.forEach(g => {
    if (!g.card) return;
    const marked = g.card.filter(n => numeriEstratti.includes(n)).length;
    const winsMap = [
      {name: 'ambo', count: 2},
      {name: 'terno', count: 3},
      {name: 'quaterna', count: 4},
      {name: 'cinquina', count: 5},
      {name: 'tombola', count: 15}
    ];
    winsMap.forEach(w => {
      if (marked >= w.count && !g.wins[w.name]) {
        g.wins[w.name] = true;
        io.emit('vincita', {nome: g.nome, tipo: w.name});
        console.log(`🏆 ${g.nome} ha fatto ${w.name}`);
      }
    });
  });
}

io.on('connection', socket => {
  console.log('👤 Connessione:', socket.id);

  // send current extracted numbers and presenter info
  socket.emit('numeri_passati', numeriEstratti);
  socket.emit('lista_giocatori', giocatori.map(g => g.nome));
  socket.emit('presentatore', presentatoreId === socket.id);

  socket.on('nuovo_giocatore', (data) => {
    const nome = data.nome || ('Giocatore_' + socket.id.slice(0,4));
    const card = data.card || null;
    const player = {id: socket.id, nome, card, wins: {ambo:false,terno:false,quaterna:false,cinquina:false,tombola:false}};
    giocatori.push(player);
    // if no presenter, set this player
    if (!presentatoreId) {
      presentatoreId = socket.id;
      io.to(presentatoreId).emit('presentatore', true);
    }
    io.emit('lista_giocatori', giocatori.map(g => g.nome));
    console.log(`🎯 ${nome} entra con carta: ${card ? card.join(',') : 'nessuna'}`);
  });

  socket.on('chat', msg => {
    // msg: {nome, text}
    io.emit('chat', msg);
  });

  socket.on('estrai', () => {
    if (socket.id !== presentatoreId) return;
    if (numeriEstratti.length >= 90) return;
    let numero;
    do {
      numero = Math.floor(Math.random() * 90) + 1;
    } while (numeriEstratti.includes(numero));
    numeriEstratti.push(numero);
    io.emit('nuovo_numero', numero);
    checkAndEmitWins();
  });

  socket.on('richiedi_presentatore', () => {
    // Request to become presenter (only if no presenter)
    if (!presentatoreId) {
      presentatoreId = socket.id;
      io.emit('presentatore', false);
      io.to(presentatoreId).emit('presentatore', true);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ Disconnessione:', socket.id);
    // remove player
    const idx = giocatori.findIndex(g => g.id === socket.id);
    if (idx !== -1) {
      const nome = giocatori[idx].nome;
      giocatori.splice(idx,1);
      io.emit('lista_giocatori', giocatori.map(g => g.nome));
      console.log(`🚪 ${nome} lasciato la partita`);
      // if was presenter, assign new one
      if (presentatoreId === socket.id) {
        presentatoreId = giocatori.length ? giocatori[0].id : null;
        io.emit('presentatore', false);
        if (presentatoreId) io.to(presentatoreId).emit('presentatore', true);
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
