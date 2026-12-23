# The Unbreakable Ledger

**A Near-Future Bengaluru Thriller • 3D Stealth‑Detective Game • Transmedia Narrative**

<p align="center">
  <img src="https://img.shields.io/badge/Made%20with%20NVIDIA%20Nemotron-7F7FFF?style=for-the-badge&logo=nvidia" alt="Made with NVIDIA Nemotron">
</p>

---

## 🕵️‍♀️ **Story Overview**

*The Unbreakable Ledger* is a near‑future thriller set in **Nava‑Sima (The Glass Frontier)**, a hyper‑connected Bengaluru township where every streetlamp, kiosk, and patrol SUV is tracked by the **Sakshi** distributed safety ledger. Players embody **Kavya**, a Policy Auditor armed with her aluminum laptop, flashlight, and burner phone, navigating a city where *light itself is surveillance*. The core fantasy: navigate blind spots hidden behind legal "utility permits", expose RF‑jammer dead‑zones, and make real‑time choices that decide fates.

The narrative unfolds across **four chapters**:

- **Chapter 1 – Node 412**: Kavya discovers that 37‑second gaps between panic‑bar triggers and self‑clears are no accidents; they mark abductions. Blue‑tin occlusion exemptions, a white SUV, and a dragged thumb smear lead her into a conduit of corruption.
- **Chapter 2 – The Electricity Bill**: Wattage trails (`40W → 110W`) reveal that streetlamps are being used to map solo night‑walkers. An 18.4 kW continuous load at an uncommissioned pump house (Plot 9‑E) powers a hidden server rack.
- **Chapter 3 – The Dark Mirror**: Inside the pump house, fourteen silicon thumb‑molds, a satellite phone, and dead server racks expose the scheme: Nair’s team molds victims' thumbs, forges biometric trails, and funnels them to **Banyan Ridge Wellness & Agricultural Retreat**.
- **Chapter 4 – Clause 11(c)**: A Whitefield data‑center runs **Kaveri Civic Cloud**, which via a managed‑hosting waiver automatically flips 21/42 validator nodes at midnight, gifting a quorum to the Directorate. The math is pure, but the *trust* was manufactured.

---

## 🎮 **Signature 3D Gameplay Mechanics**

| Input | Action | World Feedback |
| :--- | :--- | :--- |
| `W A S D` | Camera‑relative movement | Footsteps shift between **wet granite** and **mud/gravel** |
| `Shift` | Sprint | Widens lamp detection cone |
| `C` / `Ctrl` | Crouch | Lowers profile behind blue tin, hedges, pipes |
| `Mouse` | Camera look | Aims flashlight, reveals diagonal thumb smears |
| `F` | Toggle Flashlight | Reveals evidence; cuts through rain‑slicked surfaces |
| `Tab` | Toggle Audit Vision | Switches to **raw hex + BESCOM wattage** overlay; highlights 110W power‑draw paths; reveals `STATUS_RESOLVED` timestamps |
| `E` | Interact / Sabotage | Panic‑bar smash, laptop‑smash QTE, yank orange UPS cable |
| `Space` | Dodge / Laptop Smash | Quick evade or contextual physical action during QTEs |

---

## 🗺️ **Playable 3D World Zones**

1. **Sector 4 Command Post & Boulevard** – Hub/tutorial; six reactive streetlamps (warm amber → surgical white); Public Audit Terminal.
2. **Node 412 & The Blue Tin Corridor** – Encounter & stealth; corrugated hoarding casts a pocket‑shadow; Node 412 monolith with panic bar & optical scanner; Nair’s SUV patrol; 90‑second countdown.
3. **Service Spine 7 & Plot 9‑E** – Uncommissioned pump house; mud, gravel, drainage pipes; 110W power‑draw ghost trail; orange UPS cable yank QTE; two NVMe drive sleds.
4. **Highway Escape & Finale** – Timed climax between Tumakuru office & Vidhana Soudha quorum; activate rural validator keys (`NODE 19, 24, 31, 37`) to flip `22/42 → 26/42` crimson lock before the 09:00 AM Sovereign Bond Signing.

---

## 📁 **Project Structure**

```text
The-Unbreakable-Ledger/
├── src/
│   ├── core/                # SakshiLedger, EnergyGrid, GameState
│   ├── world/               # StreetLamp, SceneManager, NavaSimaBuilder
│   ├── player/              # KavyaController, CameraRig, AuditVision
│   ├── entities/            # KioskNode, PatrolSUV, ServerRack
│   ├── ui/                  # MinimalHUD, TerminalModal
│   └── utils/               # AudioManager
├── 3d-game/
│   └── index.html           # Minimal HTML entry point (loads /src/main.js)
├── package.json
├── vite.config.js
└── README.md
```

---

## ▶️ **Getting Started**

```bash
npm install
npm run dev      # starts Vite dev server at http://localhost:3000
```

**Controls (in‑game):**
- `WASD` – move
- `Shift` – sprint
- `C` – crouch
- `F` – flashlight toggle
- `Tab` – audit vision on/off
- `E` – interact/panic‑bar/QTE
- `Space` – dodge/laptop smash

**Audio:** Placeholder sounds loaded from `AudioManager`. Replace example URLs with `.mp3`/`.wav` or base‑64 data for the full soundscape.

---

## 🛠️ **Tech Stack**

| Layer | Library / Tool |
|-------|----------------|
| **3D Engine** | `three@0.164` (CDN or npm) |
| **Post‑Processing** | `EffectComposer`, `ShaderPass` (Audit‑Vision hex/wattage shader) |
| **Audio** | Web Audio API (`AudioManager.js`) |
| **Build / Dev** | `vite@5` |
| **UI** | Vanilla HTML/CSS + minimal JS |

---

## 🙏 **Credits**

- **Narrative & Design:** Inspired by the *3D Game Upgrade Blueprint: The Unbreakable Ledger* and the full story chapters.
- **AI & Prototyping:** Made with **NVIDIA Nemotron**.
- **Art Direction:** Neo‑urban Bengaluru realism – rain‑slicked granite, 4,000K LEDs, corrugated blue tin, eucalyptus‑framed outskirts.

---

<p align="center">
  <em>In a city where every lamp watches, the only blind spot is the one you carve yourself.</em>
</p>