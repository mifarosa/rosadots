# Rosadots: Dots & Boxes

Mobile (iOS + Android) Dots and Boxes game built with React Native + Expo. Owner handle: mifarosa. Developer works on Windows/Linux (no Mac), tests with Expo Go.

## Working rules

- Talk to the user in Turkish. Code comments in English.
- Keep dependencies minimal. Prefer plain React Native views over extra libraries.
- Game rules live ONLY in `game.ts` (pure TypeScript, no React/RN imports). The same file will later run on the online server to validate moves.
- Run `npm test` after any change to the pure files (`game.ts`, `ai.ts`, `search.ts`, `campaign.ts`, `pickMove.ts`, `theme.ts`, `protocol.ts`, `server/src/rooms.ts`), and `npm run typecheck` after any change to UI files (`App.tsx`, `screens/`, `components/`, `look.tsx`, `online/`). After any change to `server/`, also run `npm test` and `npm run typecheck` inside `server/` (end-to-end tests over real sockets).
- Never change a message in `protocol.ts` without checking both `server/` and `online/session.ts`: an old app build talks to the new server.

## Game rules (implemented)

- Players take turns drawing one line between two adjacent dots.
- The player who draws the 4th side of a box owns it (the box fills with the player's color and the player's animal moves in) and plays again. One line can close two boxes at once.
- Game ends when all boxes are owned; most boxes wins.
- Board sizes in the menu: 4x4, 6x6, 8x8, 12x12 (square boards; `game.ts` supports any rows x cols).

## Files

Pure TypeScript at the repo root (no React / RN imports, so the online server can reuse them):

- `game.ts`: state, `newGame`, `applyMove`, `isLegal`, `isOver`, `winner`, `undo` (replays history), `undoTo` (undo until a given player's turn), `closingMoves`, `legalMoves`. State is immutable. `h` lines are (rows+1) x cols, `v` lines are rows x (cols+1). Each line stores which player drew it (0 | 1 | null).
- `ai.ts`: `chooseMove(state, level, rng?, slip?)` for the computer. `easy`: takes a box if it can, else random. `medium`: takes a box, else avoids giving the third side, else gives away as little as possible (`sacrificeCost`). `hard`: `search.ts`. `slip` (0..1) is the chance of playing carelessly like easy, so early hard stages of the adventure can be won.
- `search.ts`: the hard level. Alpha-beta with a transposition table on a compact mutable board; taking a box does not use up depth; iterative deepening under a node/time budget (600 ms), and once few lines are left it reaches the end of the game, so the endgame is perfect (checked against an independent brute force in `ai.test.ts`). Do not make it slower: it blocks the JS thread on a phone.
- `campaign.ts`: the adventure. `STAGES` (10 stages: board 3x3 to 10x10, computer easy to hard, each with a `slip`), `starsFor` (win = 1 star, clear win 2-3), unlocking, `parseProgress`. Tests: `campaign.test.ts`.
- `pickMove.ts`: turns a tap into a line (nearest free edge of the tapped box, ignores the middle of big boxes).
- `theme.ts`: light/dark themes (shown as "Gündüz" / "Gece": the same worlds by day and by night), player color palettes (deeper by day, brighter at night), each color's animal (`COLOR_ANIMALS`, `ANIMAL_NAMES`), `SUN` (the yellow of "do it" buttons, never a player color), `pickColor` (picking the other player's color swaps), `tint`, `mix`, `shade`, `textOn`, `parseSettings`.
- `worlds.ts`: the colorful places the game is played in (sky, three hills, four emojis). Every adventure stage has its own (`Stage.world`), every board size has one (`worldForSize`), online is space. `worldFor(id, theme)` gives the day or night version. Tests: `worlds.test.ts`.
- `protocol.ts`: messages between phones and the online server, and the validation of untrusted input. Shared by both sides.
- `config.ts`: `GameOptions` (opponent friend/cpu, level), `LOCAL_SIZES`, `SIZE_ANIMALS` (an animal per board size, for children who cannot read). The computer is always player 2 (top panel).
- Tests next to each file: `game.test.ts`, `ai.test.ts`, `pickMove.test.ts`, `theme.test.ts`, `worlds.test.ts`, `campaign.test.ts`, `protocol.test.ts`.

Online:

- `server/`: the online server (Node + `ws`, own `package.json`). `server/src/rooms.ts` is the room logic (rooms, reconnect via per-seat token, quick match, move clock, undo with consent, rematch). It has no sockets, so it is tested with a fake clock (`rooms.test.ts`). `server/src/index.ts` is only the WebSocket transport (heartbeat, rate limit). Every move is checked with `game.ts`: the server is the source of truth. Deployment: `server/install.sh` (one command: Node, code, deps, Caddy for TLS, firewall, systemd; tested with fake systemctl/caddy in `server/src/install.test.ts`) and `server/README.md`. Production host: `deploy@217.18.208.118`, domain `rosadots.mifarosa.com`.
- `online/session.ts`: the phone side. One WebSocket, automatic reconnect with backoff, rejoin by the saved room token (`online/storage.ts`, AsyncStorage), rebuilds the game from the server's move list. Framework-free; tested against the real server in `server/src/session.test.ts`.
- `online/config.ts`: server URL (`EXPO_PUBLIC_ONLINE_URL`, default `wss://rosadots.mifarosa.com`). iOS release builds need `wss://`.
- Screens: `screens/Online.tsx` (keeps the connection alive), `OnlineLobby.tsx` (create room, join by code, quick match), `OnlineGame.tsx` (waiting room, game, undo request, rematch, connection strip).

UI (React Native):

- `App.tsx`: the screen flow and the shared state. menu -> adventure map -> stage; menu -> setup (board, difficulty, theme, colors) -> game (vs computer or two people); menu -> online. Loads and saves settings and adventure progress (`storage.ts`, AsyncStorage) before showing anything.
- `storage.ts`: small JSON helpers on AsyncStorage; `feedback.ts`: the sound and the vibration of every event (button, line selected / drawn, box won, star, game over); game events are fired from `GameView`, button taps by `tapped()` in `components/Buttons.tsx`.
- `sounds.ts`: plays the sounds (`expo-audio`), respects the silent switch, mixes with other music. `components/SoundButton.tsx` is the on/off switch (`Settings.sound`). The WAV files are made by `tools/makeSounds.ts`: change a note there and run `npm run sounds`, never edit the files. Boxes won in one turn climb `box1`..`box5`.
- Children's app: `expo-audio` is configured in `app.json` WITHOUT microphone, recording or background playback. Keep it that way (check with `npx expo config --type introspect`).
- `components/Scene.tsx`: the scenery behind every screen, drawn with plain Views (`App.tsx` picks the world). `components/Txt.tsx`: ALL text goes through `Txt` (font Baloo 2 from `fonts.ts`; it has every Turkish letter, Fredoka and Lilita One do not have ğ, ş, İ). The weight is in the font name: never set `fontWeight`; use `big` for the heavy one. Plain `Text` is only for emojis.
- `motion.ts`: `useLoop` (endless animations, still when the phone asks for reduced motion) and `usePop`. `components/DotFace.tsx`: a dot with blinking eyes (the "o"s of `Logo`, the ends of a selected line, the waiting room). `Confetti`, `Cheer` ("Süper!" for 2+ boxes in one turn), `Stars`.
- `look.tsx`: `LookContext` (theme + per-player colors). Colors are never hard-coded; read them with `useLook()`.
- `screens/Menu.tsx` (four modes), `screens/Campaign.tsx` (adventure map: winding path, stars, locks), `screens/Setup.tsx` (board, difficulty, animals), `screens/Game.tsx` (turn logic, computer timers, undo, game-over card; also plays adventure stages via the `campaign` prop).
- `components/Board.tsx`: a transparent `Pressable` overlay sits on top of a `pointerEvents="none"` visual layer, so tap coordinates are exact. `components/PlayerPanel.tsx`: score + own confirm button; kinds `local` / `cpu` / `remote`. `components/GameView.tsx`: the game screen shared by local, computer and online play (panels, board, banner, footer); the parent owns the state. The top panel is rotated 180 degrees for face-to-face play on one phone (not against the computer or online). `components/Fields.tsx`: `Field`, `ColorField`. `components/Buttons.tsx`: `PrimaryButton`, `QuietButton`, `ConfirmButton`, `Segmented` (chunky buttons with a thick darker edge). `components/ResultCard.tsx`: the game-over card.
- The look is meant for children: full-color worlds instead of white screens, white rounded cards on top, chunky buttons, candy tiles on the board, won boxes get the winner's animal with a burst of sparks. The player to move has a panel full of color and a hopping animal. On the map the whole stage block (balloon and name) must stay one button.
- iPhone details: never make a button's thick edge with a one-sided border (it does not follow round corners), use `edge()` (a hard `boxShadow`). Scrolling screens (map, setup, lobby) are full screen with `TopBar` + `useBarSpace`, so nothing is cut off at the clock or the home bar; check them with safe-area insets, not only in a plain browser. Day/night (`ThemeButton`) and sound live on the menu.
- Line drawing is select-then-confirm: first tap highlights a line, tapping it again (or the player's own "Çiz" button) draws it.

## Setup

```
npx create-expo-app@latest rosadots
cd rosadots
npx expo install react-native-safe-area-context
# replace App.tsx, add game.ts, game.test.ts, CLAUDE.md
npx expo start
```

### app.json values

```json
{
  "expo": {
    "name": "Rosadots: Dots & Boxes",
    "slug": "rosadots",
    "ios": { "bundleIdentifier": "com.mifarosa.rosadots" },
    "android": { "package": "com.mifarosa.rosadots" }
  }
}
```

The bundle id / package cannot change after store release.

## Naming and store decisions

- Final name: Rosadots (brand mifarosa + "dots"), store title Rosadots: Dots & Boxes (22 chars, under the 30 limit).
- The game is public domain (Dots and Boxes, described by Lucas in 1889), so differentiation comes from quality: smooth online play, clean design, free and ad-free, Turkish UI.
- Store keywords: dots and boxes, pen and paper game, 2 player strategy, pass and play, connect the dots, box capture, territory game, extra turn, local multiplayer, turn-based strategy, classic paper game, brain game, casual puzzle, online multiplayer, offline game
- Before release: check App Store, Google Play, rosadots domain and social handles.

## Roadmap

1. Test on a real phone via Expo Go. Check tap comfort on 12x12.
2. Preview-then-confirm mode (first tap highlights the line, second tap confirms), keep Undo.
3. Haptics (`expo-haptics`) and sound effects (`expo-audio`) are done.
4. Play vs computer: easy, medium and hard are done, plus a 10-stage adventure.
5. Online multiplayer: code is written and tested (room codes, reconnect, quick match, move clock, undo with consent, rematch). The server is live at `wss://rosadots.mifarosa.com` (update it by running `server/install.sh` again on the host). Still to do: try it on two real phones. Settings and adventure progress are saved on the phone. Not done yet: push notification when it is your turn. Check the live server with `cd server && npm run smoke`.
6. Store prep: icon, splash, privacy policy, EAS Build for iOS/Android.

## Known notes

- Undo replays the whole history from an empty board (fine at max ~312 moves).
- UI strings are Turkish and hard-coded in `App.tsx`; extract to a small i18n map when adding English.
