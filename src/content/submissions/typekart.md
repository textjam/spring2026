---
title: TypeKart
creator: Tom Sitter
creatorLink: https://github.com/tom-sitter
using:
  - Rust
githubLink: https://github.com/tom-sitter/typekart
example: false
updated: 2026-06-06
---
# TypeKart

TypeKart is a terminal type racer with arcade elements. Race against friends or AI players, type bonus words to gain power ups or attacks that sabotage other typists.

When you see bonus words on the track, you can type them to trigger one of the following effects:
- Mushroom: Jump ahead 3 words
- Banana: Reset progress on another player's current word
- Cyclone: Reverse the current word of the player in first place
- Fog: Hide all upcoming words for nearby players
- Shield: Temporarily block any negative affects
- Focus: Ignore typos for a short duration

This project is written in rust and leverages ratatui for a nice terminal UI. Several multiplayer options exist including LAN, locally hosted wss, as well as a publicly hosted relay for easy online games. Single player works with up to 6 AI racers.

There is some support for modding (though it is largely experimental) including custom word packs and tweaking item frequency and affects.

This was a vibe-coded project written with GPT-5.5. See the typekart repo for more extensive docs and example usage.

## Demo

<img width="540" height="292" alt="multiplayer-demo" src="https://github.com/user-attachments/assets/bd63227f-0369-4786-b9b1-a6567356b858" />

## How to run

### MacOS

```bash
brew tap tom-sitter/tap
brew install typekart

typekart --help # for all options
typekart play # for a quick single player setup, adds AI racers with "A", change difficulty with "E"/"H"
```

### Windows

```powershell
iwr https://github.com/tom-sitter/typekart/releases/latest/download/typekart-x86_64-pc-windows-msvc.zip -OutFile typekart.zip
Expand-Archive typekart.zip -DestinationPath typekart
.\typekart\typekart.exe --help
```

You can move `typekart.exe` somewhere on your `PATH` if you want to run `typekart` from any terminal.

