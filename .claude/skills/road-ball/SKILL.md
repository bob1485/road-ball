---
name: road-ball
description: Rules and test steps for working on the Road Ball browser game in this repo. Use before ANY change to index.html, avatar.js, the music, the leaderboard or the Supabase SQL – the game must always work well on BOTH mobile and desktop.
---

# Road Ball – sådan arbejder vi på spillet

Road Ball er et 3D-browserspil (Three.js) i én side: `index.html` + `avatar.js` + `music/`.
Det udgives med GitHub Pages fra `main` i `bob1485/road-ball` → https://bob1485.github.io/road-ball/
Ejeren skriver dansk; al tekst **i spillet** er på engelsk.

## Den vigtigste regel: mobil OG desktop

Hver eneste ændring skal virke godt på både telefon (portræt, touch) og computer (tastatur/mus).
En ændring er først færdig, når den er tjekket i begge størrelser.

Mobil og desktop må gerne se forskellige ud – brug det, når det giver en bedre oplevelse:

- **Desktop:** det store scoreboard øverst til højre (score, coins, wallet, best, "Your top 5"),
  musikknapperne nederst til venstre, tastaturstyring (← → / A D, mellemrum, M).
- **Mobil (`max-width: 700px` / `max-height: 500px`):** kun en lille pille med mønter + best øverst til højre;
  scoreboard og HUD skjules i menuen (`body:not(.playing)`), så menuen får hele skærmen.
- **Touch (`pointer: coarse`):** to tommelfingre – ◀ ▶ side om side nederst til venstre, stor JUMP-knap (`#tpJump`)
  nederst til højre. Tryk andre steder styrer efter skærmhalvdel; et HURTIGT strøg opad hopper. Hver finger spores i
  `fingers`/`fingerInfo`, nyeste vinder. Hop går via `requestJump()` (husket kort før landing + `coyoteT` efter en kant).

### Tjekliste for hver ændring

- [ ] Ingen tekst eller knap bliver skåret af eller ligger oven på noget andet ved 390 px bredde.
- [ ] Knapper er store nok til en finger (ca. 44 px eller mere) på mobil.
- [ ] Menuen kan scrolles, hvis den bliver høj (`#overlay` scroller, indholdet ligger i `#overlayInner`).
- [ ] Nye paneler bruger klassen `.panel` og åbnes via `openPanel()` – kun ét panel ad gangen.
- [ ] Taster gør intet mærkeligt, mens man er i en menu (fx mellemrum på en knap).
- [ ] Ingen hover-only funktioner – alt skal kunne nås med et tryk.
- [ ] Respektér notch / safe-area (`env(safe-area-inset-*)`) for ting, der ligger i kanten af skærmen.
- [ ] Lyd: browsere (især iPhone) kræver et klik før lyd. Lyd startes fra et klik eller "låses op" i `playIntro()`.
- [ ] Ydelse: genbrug geometrier/materialer, opret ikke nye hver frame – telefoner er langsommere.
- [ ] Ingen fejl i konsollen.

## Sådan tester du

Kør testscriptet. Det tager skærmbilleder i mobil- og desktopstørrelse og viser fejl fra konsollen:

```powershell
powershell -ExecutionPolicy Bypass -File .claude\skills\road-ball\scripts\screenshot.ps1 -States menu,play,avatar
```

Mulige states: `menu`, `play`, `jungle` (starter i junglen), `avatar`, `style`, `music`, `scores`. Kig på **alle** billederne
(`mobile-*.png` og `desktop-*.png`) med Read-værktøjet, før du siger, at noget er færdigt.
Scriptet kan ikke efterligne touch, så fortæl ejeren, at touch-styring bør prøves på en rigtig telefon.

## Vigtige ting i koden

- **Gemte data i browseren (localStorage):** `roadball-coins`, `roadball-owned` (købte skins),
  `rullebane-bold` (boldens style), `roadball-avatar` (avatar-kode), `roadball-player` (spiller-id),
  `rullebane-best`, `roadball-top5`, `roadball-volume`, `roadball-jungle` ('1' = Jungle låst op),
  `roadball-level` (valgt startbane), `roadball-music` ('beat'/'track'), `roadball-wallet-tip`, `roadball-jump-tip`. Omdøb dem aldrig – så mister spillerne deres ting.
- **Baner:** Bane 1 City (dag) slutter ved `LEVEL1_LEN` meter med en målportal; derefter ruller man direkte
  ind i bane 2 Jungle (nat, stjerner, måne, jordsti, rumvæsner og kæmpebananer). `isJungleZ(z)` bestemmer
  temaet per vejstykke, og `applyTheme(t)` skifter blødt fra dag til nat. Jungle kan kun vælges i menuen,
  når City er gennemført. Nye baner: tilføj et nyt tema efter junglen på samme måde.
- **Æble-power-up:** dukker af og til op på vejen (svæver, gylden ring, lysstråle – skal altid tydeligt se ud
  som noget man samler op). Giver et stort hop (`JUMP_TIME`, `JUMP_H`), hvor bolden styres ind over vejen
  og lander sikkert, efterfulgt af kort beskyttelse (`GRACE_TIME`). Forhindringer må aldrig ligne et æble.
- **Hop:** mellemrum / ↑ / W, på touch ⤒-knappen (#tpJump) eller stryg opad (doJump(), ca. 2 m højt).
  Man kan hoppe over huller og lave forhindringer (oh = forhindringens højde). Æblet giver et meget større hop.
- **Huller i vejen:** `seg.hole = [nærmeste z, fjerneste z, venstre x, højre x]` dækker kun den ene side af vejen,
  så man kan styre udenom. Aldrig to i træk, aldrig ved målportalen, ingen ting i et hul-stykke.
- **Pung og mønter:** mønter man samler (`runCoins`) er IKKE gemt, før man samler en pung (`makeWallet3D`, grøn glorie)
  op på vejen – så kalder `lockInCoins()` en animation, hvor mønterne flyver fra tælleren over i pungen.
  Dør man først, er de tabt. Pung-ikonet `WALLET_ICON` (SVG) bruges overalt i interfacet – men aldrig i `showBanner()`,
  som bruger `textContent` (brug 👛 dér).
- **Shop:** pungen (`#walletPill`) står ALTID synligt øverst til højre – opdatér den kun via
  `showWallet()`. Alt, der koster mønter, købes i shoppen (`#shopPanel`, `SHOP_ITEMS`, `tryBuy()`); køb giver
  `coinBurst()` (mønter springer ud fra knappen) og `sfxPurchase()`. "Style your ball" viser kun det, man ejer.
- **Menuen** er et gitter af fliser (`#grid`, `.tile`): 4 kolonner på desktop, 2 på mobil.
  Alle paneler har et luk-kryds (`.closeX`), og Escape lukker dem også.
- **Skins** har danske interne navne (`Striber`, `Prikker` …) og engelske visningsnavne i `LABELS`.
- **Avatar** (`avatar.js`): én kode-karakter per kategori i `FIELDS`. Tilføj kun nye kategorier/muligheder
  til **sidst**, ellers ændres gamle avatarer. Spillere kan ikke skrive tekst – kun vælge.
  Avatarer har **ingen navne** – online-listen viser kun placering, avatar, score og "YOU".
- **Online leaderboard:** Supabase (`SUPABASE_URL`/`SUPABASE_KEY` i `index.html`, den offentlige publishable key).
  Scores sendes med `rpc/submit_score_v2` (spiller-id + score + avatar). SQL ligger i `supabase/`.
  Databaseændringer skal ejeren selv køre i Supabase SQL Editor – skriv en ny `.sql`-fil og forklar trinnene.
  Brug aldrig/bed aldrig om service_role- eller secret-nøglen.
- **Sikkerhed:** Tekst fra databasen indsættes altid med `textContent`, aldrig `innerHTML`.

## Udgivelse

Commit med en dansk besked, push til `main`, og vent på at GitHub Pages er bygget:

```powershell
& "C:\Program Files\GitHub CLI\gh.exe" api repos/bob1485/road-ball/pages/builds/latest --jq .status
```

Tjek derefter at https://bob1485.github.io/road-ball/ indeholder ændringen.
