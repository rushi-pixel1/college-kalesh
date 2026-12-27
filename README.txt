COLLEGE KALESH v21 — ONLINE CO-OP EDITION

WHAT'S NEW
- Online multiplayer rooms: create a room and share its 6-character code.
- Up to 8 players can join one room.
- Live player movement and floating player names.
- Cooperative mission completion: when one room member completes a campus mission, it is marked complete for the other room members too.
- Procedural campus ambience/music generated in the browser (no music files required).
- Master volume, music volume, music on/off and mute controls.
- Existing campus, missions, NPCs, combat, save system and controls are retained.

RUNNING ON WINDOWS
1. Install Node.js LTS from https://nodejs.org/ (npm is included).
2. Extract the entire ZIP to a writable folder.
3. Double-click RUN_MULTIPLAYER.bat (or RUN_GAME.bat).
4. The first run installs Socket.IO; allow it to finish. A browser opens at http://localhost:8000.
5. Keep the black server window open. Open http://localhost:8000 if the browser does not open, then click ENTER COLLEGE. In FRIENDS / CO-OP, enter a player name and click Create room.
6. Share the room code with friends. They must open the publicly hosted game URL (see HOSTING below), enter the code and click Join room.

LOCAL SINGLE-PLAYER
- Double-click RUN_LOCAL.bat to run the original Python local server. Online multiplayer is not available in this mode.

HOSTING FOR FRIENDS OUTSIDE YOUR NETWORK
- localhost only works on your own computer. For friends in other homes/cities, deploy this folder to a Node.js host that supports persistent WebSocket connections (for example a VPS or Node hosting service).
- Run: npm install
- Run: npm start
- Set PORT if the hosting provider requires it.
- Share the public HTTPS URL with friends.
- Do not expose a personal computer directly to the public internet unless you understand the firewall/router security implications.

NOTES / LIMITATIONS
- This is an initial cooperative multiplayer implementation: player movement and mission completion are synchronized. NPC state, individual combat hits, health, money and reputation are still local to each player's save and are not authoritative/shared online.
- Use a trusted host for public sessions. The server limits rooms to 8 players and clamps player coordinates.
- Music is a generated ambient synth bed; existing punch/mission/etc. sound effects continue to use the game's procedural Web Audio effects and optional sound files.
- Requires internet access for the Three.js CDN and for the first npm dependency install.

TROUBLESHOOTING
- If the game says the Socket.IO client could not load, check internet access and reload the game page.
- If it says it cannot reach localhost:8000, make sure RUN_MULTIPLAYER.bat is still running and open the game at http://localhost:8000 (not by double-clicking index.html or using RUN_LOCAL.bat).
- If npm install fails, allow Node.js/npm through Windows Firewall and retry RUN_MULTIPLAYER.bat.

V23 CONNECTION FIX
- Multiplayer now tries HTTP polling first and upgrades to WebSocket when available. This avoids some Windows firewall/router WebSocket handshake failures.
- If the status says EADDRINUSE, another app/server already uses port 8000. Close the old server window and try again.
- Run CHECK_MULTIPLAYER.bat to test whether http://localhost:8000/ping responds.
- The server window must remain open while the game is running.


V24 MOBILE + PRIVATE ROOM UPDATE
--------------------------------
- Mobile browser layout and touch controls are included.
- Multiplayer login: create an account with a username and a password (at least 6 characters), or login to an account created while this server is running.
- Create a private room with a room password (at least 4 characters). Share the room code and room password only with friends.
- Friends must connect to the host PC's server address, then login/create an account on that server and enter the room code + room password.
- Account records and rooms are stored in server memory for this prototype. Restarting the server clears accounts and rooms; do not reuse an important password.
- The host PC and mobile devices should be on the same Wi-Fi for local-network play. On the phone, open http://HOST-PC-LAN-IP:8000 (replace with the host PC's IPv4 address).
- The online/account/room controls appear on the title screen and are hidden after entering the game.


V25 MULTIPLAYER / MOBILE NOTES
==============================
- No player account or login is required. Enter a nickname only.
- Create Room: enter a room ID (3-8 letters/numbers) and a password (4-64 characters).
- Join Room: enter the same room ID and password. Room IDs must be unique while a room is active.
- A successful create/join automatically enters the campus.
- Mobile touch controls are smaller and the game HUD is compact on narrow screens.

PLAY ON THE SAME WI-FI
---------------------
1. Start RUN_MULTIPLAYER.bat on the host laptop.
2. On that laptop, open http://localhost:8000.
3. Find the laptop's local IPv4 address with: ipconfig
4. On the phone or second computer on the SAME Wi-Fi, open http://LAPTOP-IP:8000
   (replace LAPTOP-IP with the host laptop's IPv4 address, e.g. 192.168.1.25).
5. Allow Node.js on Private networks in Windows Firewall if Windows asks. Do not turn off the firewall.
6. Create/join using the same room ID and password.

PLAY ACROSS DIFFERENT NETWORKS
------------------------------
The host must deploy this Node.js app (server.js + package.json + index.html) to a
public Node.js hosting service that supports persistent WebSocket/Socket.IO connections.
Then everyone opens the same public HTTPS address. Localhost is not reachable from
another internet connection. A public hosting account/server is not included in this ZIP.
The current room list and players are held in server memory; restarting/redeploying the
server clears active rooms. Use a strong room password and only share it with friends.

KNOWN PROTOTYPE LIMITS
----------------------
This remains a playable prototype. Network movement and shared mission completion are
relayed by the server, but this has not been load-tested on every mobile/browser/network.
A successful room creation on one device does not by itself prove public hosting works;
for different networks, deploy the server first and test with two devices.

Quick chat (multiplayer): press 6, 7, 8 or 9, or tap the Chat button.

v31: I = More (shop, food, rest, achievements). Z wave, X dance, Y laugh, U sit. Find 5 gold secrets.

v32: monsoon weather, new sounds, smoother driving. I > Graphics switches Low/High.
