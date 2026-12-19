# SHADOW CLASH 2.0 — Browser 3D Fighting Prototype

## Run locally
Install Node.js 20+, then run:
```bash
npm install
npm run dev
```
Open the localhost URL printed by Vite.

## Controls
- WASD / arrow keys: move in eight directions
- Shift: dodge
- X: jump
- Space: jump\n- C: guard
- J: punch
- K: kick
- 1–0: ten elemental attacks
- Q / E / R / F / T: quick-cast first attack for Fire / Ice / Earth / Water / Bone
- Mobile: use the on-screen controls

## Ten elemental techniques
1. Ember Fang — fire projectile
2. Inferno Uppercut — fire burst
3. Glacier Shard — ice projectile
4. Frost Crescent — ice wave
5. Faultline Breaker — earth wave
6. Stone Titan Fist — earth burst
7. Tidal Spear — water projectile
8. Maelstrom Arc — water wave
9. Marrow Lance — bone projectile
10. Ribcage Rupture — bone burst

## Current scope and honest limitations
This is an improved procedural 3D prototype, not a finished AAA game. Fighters are built from layered Three.js meshes and animated procedurally. They are not yet custom sculpted, motion-captured or skeletal GLB character assets. The elemental attacks are prototype visual effects and simple combat hit checks. Next production step: import original rigged GLB fighters with authored animation clips, then implement animation blending, hitboxes, combo cancel windows, sound, and polished VFX.

## GitHub Pages
The included workflow deploys the Vite `dist` folder when you push to `main`. In repository Settings → Pages, set Build and deployment to GitHub Actions.
\n\nCharacter select: choose one of VEX (Fire), KAIRA (Ice), ROOK (Earth), MIRA (Water), or OSS (Bone) before entering the arena. Fill the energy meter to 100% and press L for that fighter's ultimate.\n
## Visual upgrade
- Higher-resolution soft shadows, cinematic key/rim lighting and improved arena contrast.
- More detailed procedural faces, tailored armor/clothing layers, glove and boot details.
- More expressive idle breathing, movement, punch, kick, guard, hit-react and victory/defeat poses.
- Character selection previews now idle and turn slightly before the match.
- This remains a procedural prototype; authored motion-capture and external high-detail character assets are still needed for AAA realism.
