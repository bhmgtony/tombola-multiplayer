# Tombola Multiplayer - Express + Socket.io

Versione inclusa: semplice app multiplayer per giocare alla tombola in locale o su hosting.

## Come usare (locale)
1. Assicurati di avere Node.js installato.
2. Estrai la cartella.
3. Apri terminale nella cartella `tombola-multiplayer` e esegui:
   ```
   npm install
   node server.js
   ```
4. Apri il browser su http://localhost:3000 e apri più schede/dispositivi per testare.

## Funzionalità incluse
- Generazione automatica della cartella (15 numeri)
- Nickname all'accesso
- Lista giocatori
- Chat in tempo reale
- Solo il presentatore può estrarre i numeri (il primo connesso è presentatore)
- Rilevazione automatica di ambo, terno, quaterna, cinquina e tombola (annunciata globalmente)

## Note
- Questo è un prototipo: non è persistente e non gestisce casi di frode.
- Se vuoi, posso aggiungere: salvataggio partita, interfaccia migliore, suoni, timer, ruoli, autenticazione.
