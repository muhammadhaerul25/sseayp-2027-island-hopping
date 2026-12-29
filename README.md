# Dis(h)cover Indonesia — Island Hopping Nusantara

Unified **5-Island Interactive Culinary Heritage Game** (Web + **100% Offline Windows Desktop App**) built for **Garuda 50 • 50th SSEAYP 2027 — Peer Learning Seminar (`IPLS3`: Indonesia Gastrodiplomacy)**.

## Repository Structure

```text
sseayp-2027-island-hopping/
├── island-hopping-nusantara/          # Unified 5-island app (Phaser 3 + TypeScript + Vite + Electron)
│   ├── electron/                      # Offline Windows kiosk wrapper (main.cjs + icon.ico)
│   ├── public/assets/
│   │   ├── shared/                    # Indonesia archipelago map, 3D cookware, Garuda 50 brand & 30 spice icons
│   │   ├── sumatra/                   # Sumatra map, 2 dishes, Pixar 3D Suri & Ainal avatars, Songket/Flora/Fauna
│   │   ├── java/                      # Java map, 3 dishes, Pixar 3D Fiki & Ricky avatars, Batik/Flora/Fauna
│   │   ├── kalimantan/                # Kalimantan map, 3 dishes, Pixar 3D Avillia & Hafizha avatars, Dayak/Flora/Fauna
│   │   ├── sulawesi/                  # Sulawesi map, 5 dishes, Pixar 3D Haerul avatars, Lipa Saqbe/Flora/Fauna & 4 folk .m4a tracks
│   │   └── east-indonesia/            # NTT, Maluku & Papua map, 5 dishes, Pixar 3D Jesica & Putu Elsy avatars, Batik/Flora/Fauna
│   ├── src/
│   │   ├── audio/                     # RegionalMusic.ts (auto-rotating folk + WebAudio ensemble) & SoundManager.ts
│   │   ├── islands/                   # Modular 5-island configs (types, index, sumatra, java, kalimantan, sulawesi, east-indonesia)
│   │   ├── scenes/                    # Boot, IslandSelect (Stage 0), Explore (Stage 1), Kitchen (Stage 2), Reward (Stage 3)
│   │   ├── state/                     # GameStore.ts (Nusantara Culinary Passport + localStorage persistence)
│   │   └── ui/                        # HudController.ts & icons.ts
│   ├── dist/                          # Compiled web bundle (deployed to Vercel & GitHub Pages)
│   └── dist-desktop/                  # Portable offline Windows .exe (gitignored)
├── print-materials/                   # Printable A5 booth posters, recipe cards & slides (all 5 islands)
│   ├── sumatra/
│   ├── java/
│   ├── kalimantan/
│   ├── sulawesi/
│   └── east-indonesia/
├── docs/reference/                    # IPLS3 seminar reference materials
├── vercel.json                        # Auto-builds & serves island-hopping-nusantara/dist
└── .github/workflows/deploy-pages.yml # Auto-builds & deploys to GitHub Pages
```

## 5-Island Culinary Lineup (18 Heritage Dishes — 100% Live)

| Island | Hosts (Pixar 3D Baju Adat) | Signature Dishes |
|---|---|---|
| **Sumatra** | Suri & Ainal | Rendang, Kerupuk Tulang Ikan Tenggiri |
| **Jawa** | Fiki & Ricky | Bakso Cuanki, Jamu, Keripik Pisang |
| **Kalimantan** | Avillia & Hafizha | Amplang (Rasa Kepiting), Mantau Kepiting, Teh Bajakah |
| **Sulawesi** | Muhammad Haerul | Coto Makassar, Sarabba, Kacang Disko, Coklat Macoa, Abon Ikan |
| **Nusa Tenggara, Maluku & Papua** | Jesica & Putu Elsy | Jagung Titi, Kue Rambut, Gula-Gula Asam, Sagu Cookies, Keripik Keladi |

## Quick Commands

```bash
cd island-hopping-nusantara
npm install             # Install dependencies
npm run dev             # Run local web dev server (http://localhost:5173/)
npm run build           # Typecheck + build static web bundle (./dist/)
npm run desktop:dev     # Launch offline Electron desktop window locally
npm run build:desktop   # Build portable Windows offline executable (./dist-desktop/Island-Hopping-Nusantara-Offline.exe)
```
