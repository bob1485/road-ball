---
name: road-ball
description: Rules and test steps for working on the Road Ball browser game in this repo. Use before ANY change to index.html, avatar.js, the music, the leaderboard or the Supabase SQL – the game must always work well on BOTH mobile and desktop.
---

# Road Ball – sådan arbejder vi på spillet

Road Ball er et 3D-browserspil (Three.js) i én side: `index.html` + `avatar.js` + `avatar3d.js` + `organic.js` + `music/`.
Det udgives med GitHub Pages fra `main` i `bob1485/road-ball` → **https://roadball.online/** (ejerens eget domæne, dec. 2026; DNS hos Namecheap:
fire A-records for `@` til GitHub Pages' 185.199.108-111.153 og CNAME `www` → `bob1485.github.io.`; GitHub-indstillingen "Custom domain" = `roadball.online`,
filen `CNAME` i repoet – slet den ALDRIG). Den gamle adresse https://bob1485.github.io/road-ball/ sender videre dertil.
Gemte data (localStorage) hører til adressen: spillerne startede forfra på roadball.online (ejerens valg – ingen overførsel fra den gamle adresse).
Ejeren skriver dansk; al tekst **i spillet** er på engelsk.

## Den vigtigste regel: mobil OG desktop

Hver eneste ændring skal virke godt på både telefon (portræt, touch) og computer (tastatur/mus).
En ændring er først færdig, når den er tjekket i begge størrelser.

Mobil og desktop må gerne se forskellige ud – brug det, når det giver en bedre oplevelse:

- **Top-ramme (`#topFrame`):** mørk bjælke i hele bredden med gylden, glødende kant (ejeren foretrækker den mørke frem for hvid glas; intet scoreboard hænger ned fra den);
  fremskridt i midten (teksten over bjælken er KUN den aktuelle banes navn, fx "🎪 FRUIT CIRCUS" – ikke "→ næste bane"; `GOALS[].label`), pung til højre.
  - **Desktop:** avatar/score/mønter/best (`#bestChip`) til venstre, en lille fane under fremskridtet (kun under spil).
  - **Mobil (ejerens valg):** rammen har ÉN række – avatar · mønter (`#runCoins`, lige ved avataren, uden "→ pung") · fremskridt · pung – og vises kun under spil.
    Ingen best-chip på mobil. Scoren står i midten i en mørk pille (`#scorePill` om `#score`) med hvide tal, som hænger ned under rammen:
    pillen har INGEN top-kant og vokser ud af rammen – den gyldne kant bøjer ned rundt om den (`#scorePill::before`).
    For at der ikke ses en samling er rammen helt tæt på mobil, dens glød går kun nedad, og pillens baggrund er rammens egen gradient,
    forskudt så den passer præcist. Pillen står stille; kun tallene hopper (`#score.bump`). Der skal være god luft mellem bjælken og scoren.
    På desktop er `#scorePill` `display: contents` (usynlig). Tjek altid 390 og 360 px bredde med 7-cifret score, 3-cifrede mønter og 5-cifret pung –
    banenavnet må ikke røre mønterne eller pungen (bjælkens bredde: `min(300px, 36vw, calc(100vw - 270px))`; under 380 px er navnet 9 px).
- **Scoreboard-kortet (`#board`) er FJERNET** (ejerens ønske, dec. 2026) – det stod under banekortet. Alt fra det (spillerens avatar, "Your top 3" og
  knappen til World Scores) står nu på **Hall of fame-skærmen** (se nedenfor). "Your scores" (last score, coins, best) findes ikke længere nogen steder
  i menuerne (ejerens ønske); scoren og best står kun i spillets top-ramme.
  **Online-listen HEDDER "World Scores"** (ejerens navn – knappen siger "Online World Scores" (på én linje, også på 360 px), panelet har en sej overskrift `.wsHead`: glødende globus med satellit i kredsløb, "ONLINE" + stor "WORLD SCORES" i neon-gradient og en LIVE · TOP 10-pille; skriv aldrig "leaderboard" i spillet). Indlæsningen skal
  være sej, ikke "clunky": skimrende pladsholder-rækker i samme højde (panelet hopper ikke), rækkerne glider ind én ad gangen med
  optællende score, sidste liste vises med det samme næste gang (`scoresKey`), Refresh spiller kaskaden igen – den står der altid, også før
  hall of fame er hentet.
- **Hall of fame-skærmen** (`#famePanel`, ejerens ønske, dec. 2026): åbnes fra kortets Hall of fame-knap (`#mapFame` → `openPanel('fame')`), "← Back" → kortet
  (på store skærme sidder Back samme sted som kortets Menu-knap). Den ser ud som toppen af den GAMLE menu (ejerens ønske): ÉT glas-kort (`.fameCard`: hvidt
  glas, 542 px / 360 px på mobil; panelets egen mørke baggrund er slået fra) med – i denne rækkefølge –
  **spillerens avatar** i en stor cirkel, der stikker halvt op over kortets kant (`#fameAv`, lærred `#fameAvatar`, 256 px, i `saveAvatar()` – LEVENDE
  (ejerens ønske): `AV.animate(..., 'idle', { talk: false })`, trækker vejret, blinker og kigger rundt, men taler ikke), regnbue-ring (`.avRing`), der drejer
  langsomt (kun transform) – INGEN blyant-mærkat. Et tryk åbner avatar-menuen (`openAvatarMenu()`, Back → Hall of fame). Størrelsen er `--avd`
  (124 px desktop, 112 px mobil, 100 px under 380 px, 96 px på skrå telefon);
  **"Your top 3"** (`#fameTop`, tegnes af `renderBoard()`): flot hvid-blå overskrift `.topHead` (INGEN medaljer omkring eller i chipsene) – kun et enkelt
  tal 1, 2, 3 i et hvid-blåt bånd hen over toppen af hvert kort (`.rk`, ejeren valgte mock-up "D · Top band"; guld for en ny score), ikke "1st/2nd/3rd";
  tre chips på en række – `roadball-top5` gemmer stadig 5, kun 3 vises;
  en tynd streg og **Hall of fame**: de 3 bedste online (`loadHallOfFame()` → `showHallOfFame()`, hentes når kort-skærmen vises, højst én gang i minuttet,
  OG hvert `FAME_POLL_MS` (20 s), mens skærmen eller kortets Hall of fame-knap kan ses – ikke under spil eller i en skjult fane; World Scores' hentning
  opdaterer den også – ejerens ønske: andre spilleres nye avatarer skal dukke op). Overskriften skal skille sig ud (`.fameHead`: stor guldtekst med glød og
  👑 på hver side; INGEN undertitel). Et podie med STORE avatarer (fokus på avatarerne): guld i midten og størst (`li.r1`), sølv til venstre, bronze til
  højre, medalje på avataren, scoren under og "YOU" øverst. Avataren tegnes i 256×256, så den er skarp. Mens listen hentes står "Loading…", er den tom
  "No scores yet", og fejler hentningen "Could not load the Hall of fame" (`#fameEmpty`);
  til sidst en sej neon-knap til **World Scores** (`#fameScores.onlineBtn`: blå-lilla med 🌍 og en pulserende LIVE-prik; Back fra World Scores → Hall of fame).
- **Pladsen på World Scores på spillerens avatar (ejerens ønske, dec. 2026):** en lille guld-plade (`.rankTag`) forneden på ens EGEN avatar overalt
  (top-rammen, menuens Avatar-række, avatar-editoren, Hall of fame-kortet, forsiden, kortets nål og dødsskærmen) – "#12" i top 99, ellers "99+";
  ingen online-score endnu = ingen plade. Den må IKKE dække avataren (sidder på ringens nederste kant, uden for ansigtet), og den SMELTER SAMMEN med
  ringen og guld-pilen (ejeren): ingen mørk kant, pladen ender i pilens guld #ffd23f, og pilen kommer lige ud af dens bund (`body.hasRank` rykker
  forsidens `.pinTip` og kortets `#mapPin::after` ned under pladen og giver luft under avataren på dødsskærmen, i Hall of fame og i editoren).
  `loadMyRank()` henter ens egen online-score og højst 99 rækker med en højere score (plads = antal foran + 1; lige scorer deler plads) – ved start,
  efter hver sendt score og når kortet vises (højst én gang i minuttet); `showMyRank()` skriver pladerne. Tests: falsk svar på `username=eq.` og
  `score=gt.` (rank-test.mjs) – aldrig den rigtige liste.
- **Ceremoni på World Scores (ejerens ønske, dec. 2026) – KUN top 10 (ejeren):** når turens score er ens nye online-rekord (`r.mine === run` –
  serveren gemmer den højeste) og giver en plads i top 10 – første gang man kommer ind, eller en BEDRE plads i top 10 – spiller `showRankFx()` en
  ceremoni på hele skærmen (`#rankFx`, z-index 70) ca. 1,2 s efter døden (dødsskærmen når at komme frem først, `deathAt`): stråler (to små lærreder,
  der skaleres op og drejer), avataren hopper glad i ringen (guld-ring + 👑 for #1, 🥈/🥉 for 2/3), den store guld-plade tæller op til den nye plads
  med trommehvirvel (har man ingen plads før, ruller den tilfældige tal), SLAM (messing-fanfare `sfxRankFanfare`, glimt, chokbølge, gnister,
  rystelse, konfetti foran via `body.rankFxOn .paper`), overskrift ("Top 10!", "New place!", "Hall of fame!", "World #1!") og "Up N places"/"Up from #23".
  Tryk/mellemrum spoler frem til SLAM og lukker derefter (lukker selv efter 5,6 s); pladen flyver ned på avataren bagved (`closeRankFx`), og først
  dér viser avatarernes `.rankTag` den nye plads (`loadMyRank(true, true)` = hold). Tasterne gør intet andet, mens den står der (fanges i capture-fasen),
  og banemusikken dukkes (`rankDuck`). Er en ny tur startet, før svaret kom, gemmes den (`rankFxQueued`) til næste dødsskærm. Tests: rank-fx.mjs og
  rank-fx2.mjs (falske svar – aldrig den rigtige liste).
- **Online leaderboard-panelet** (`#onlineList`): top 10 som kort med STORE avatarer (88 px for top 3 med guld/sølv/bronze-kant, ellers 72 px),
  "YOU" under ens egen avatar. Refresh-knappen er en gylden pille, hvis pil snurrer, mens listen hentes (`.loading`).
  Tastaturstyring (← → / A D, mellemrum, M = mute). Musen er skjult under spil (`body.playing`), synlig ved død og i menuen.
- **Mobil (`max-width: 700px` / `max-height: 500px`):** HUD skjules i menuen (`body:not(.playing)`), så menuen får hele skærmen.
  Øverste venstre hjørne har altid én knap: "☰ Menu" på kort-skærmen (`#mapMenu` – det ENESTE sted, Menu findes), "← Back" på forsiden og
  dødsskærmen (`#startBack`, tilbage til kortet), "← Back" (`#menuClose`, tilbage til kortet – før et ✕, ejerens ønske) i menuen og "← Back" (`.backBtn`) i en undermenu – pungen har højre hjørne,
  så intet ligger under den. Back, Close og Menu har ingen kant (ejerens ønske). (På desktop sidder Menu/Back-pillerne `.navPill` under top-rammen.)
- **Musik per bane:** "Level music" (standard, `roadball-music` = 'beat') spiller et eget Web Audio-nummer per bane (`LEVEL_MUSIC`):
  City = chill lo-fi (`playStep`; ejeren elsker det – rør det ikke; ovenpå: meget svage bil-dyt langt væk hvert 14.-32. sekund, `cityHorn`: forskellige biler og nogle gange flere dyt i træk; INGEN dybe lastbil-dyt – ejeren kunne ikke lide det lange, dybe dyt), Jungle = rum-calypso (`playJungle`, ejerens ønske: BEHOLD beatet – kick, kant, congas, shaker, calypso-bas; calypso-laget ovenpå skal være MEGET roligt: luftig steeldrum med lange toner og blødt ekko (`chillPan`), blødt guitar-tjak 2 gange per takt, ingen koklokke; + rum-flade og en blandet pose rumlyde – laser, bip, UFO-tone, teleport, sonar, robot), Ice = klokker (`playIce`), Candy = slik-pop (`playCandy`),
  Desert = darbuka-groove med oud-melodi (`playDesert`), Underwater = langsom undervands-dub (`playSea`, "Whale song dub").
  **Underwater må ikke ligne Isverdenen** (ejeren): Ice = klokke-spilledåse over bløde flader; Underwater = en glidende "hvalsang" (`seaLead`,
  filteret bølger, så den lyder dæmpet som under vand), dub-akkordstød med ekko på 2 og 4 (`seaStab`), dyb glidende bas (`seaBass`),
  "one drop"-beat, havstrøm (`wind`) og vandboblerne (`blip`) – boblerne er ejerens favorit, rør dem ikke. Egen melodi i E-dorisk, 8 takter
  (`SEA_TUNE`, egen takttæller `seaBar`, hver 3. runde uden melodi). Ingen flader eller klokke-arpeggio i Underwater.
  `scheduler()` skifter efter `levelAt(bz)` ved starten af en takt. Ny bane = nyt nummer i `LEVEL_MUSIC`.
  Ved målstregen må den gamle banes musik ALDRIG fortsætte ind i den nye (ejeren): `musicLevelChange()` toner musikken ud på
  `MUSIC_OUT` s via `musicFade` (GainNode mellem `master` og højttaleren; `applyVolume` styrer stadig `master`), `musicHoldUntil`
  stopper nye toner, mens fanfaren spiller, og så starter den nye banes nummer forfra og toner ind (`MUSIC_IN`).
  `snapMusic()` (i `reset()`) annullerer pausen med `cancelMusicHold()`, så en ny tur aldrig er tavs.
  Stjerne-tilstand STOPPER ved målstregen (ejerens ønske, dec. 2026 – før fortsatte den): `levelComplete()` sætter `starT = 0` og
  kalder `stopCrazy()` (uden "sluk"-lyd, kort `GRACE_TIME`-beskyttelse) FØR `musicLevelChange()`, så musikken skifter som ved enhver
  målstreg. Bruger man en ny stjerne lige efter målstregen, annullerer `startCrazy()` pausen, så stjernemusikken høres med det samme.
  **Stjerne efter hver målstreg (ejerens ønske):** gennemfører man en bane, ligger der ALTID en stjerne LIGE efter målportalen
  (`GOAL_STAR_AT` = 12 m, `goalStar` i `spawnSeg`): MIDT på den rolige, brede vej (ejerens ønske – man ser den gennem portalen og ruller
  lige ind i den; "STAR!"-teksten vises ikke oven i "COMPLETED!", men glimt, lyd, +100 og ⭐-tælleren kommer), uden
  mønter/æble/slim i samme vejstykke. Kun efter målstreger foran turens start (starter man en bane fra menuen, får den bane ingen) –
  også efter Psychedelic (den endeløse regnbue).
- **Musik og lyd** ligger kun i menuen: rækkerne Music (undermenu), Own music (`#btnOwnMusic`, vælg egen fil) og Sound on/off (`#btnSound`, kontakt). Ingen svævende knapper på skærmen.
- **Kamera på mobil:** `fitScreen()` zoomer ind på høje skærme (`camUp`/`camBack`/`camAhead`, smallere synsfelt), så banen er stor; desktop er uændret.
- **Ingen zoom på iPhone:** Safari ignorerer `user-scalable=no`. Derfor `touch-action: manipulation` på alt (intet dobbelttryk-zoom),
  `touch-action: none` på alt under spillet (`body.playing`), og i JS stoppes `gesturestart/change/end`, `touchmove` med to fingre
  og hurtige dobbelttryk under spillet. Styringen bruger pointer-hændelser og mærker intet til det. Kan kun prøves rigtigt på en iPhone.
  CSS `touch-action` er IKKE nok i Safari (ejeren fik siden zoomet og forskudt ved 13 hurtige tryk på kronen): hurtige tryk-steder
  (kronen, nøgle-skærmens baggrund) stopper selv `touchend` (`preventDefault`) og tæller trykket dér. Sikkerhedsnet: er siden alligevel
  zoomet (`visualViewport.scale > 1`), lægger `unzoom()` den tilbage i 1:1 ved at skifte viewport-tagget et øjeblik.
- **Touch (`pointer: coarse`):** tre lige store knapper i hele bredden nederst: ◀, ⭐ (stjerne), ▶. KUN ◀ ▶ styrer (`padSide()`) –
  ikke tryk eller træk på selve skærmen (ejeren har valgt det fra). En finger, der glider fra ◀ til ▶, skifter retning; glider den væk, stopper den.
  Hver finger spores i `fingers`, nyeste vinder, man kan glide fra side til side.
  Har man en stjerne klar, svæver en lille gylden "PRESS" (`#tpPress`, Luckiest Guy, hopper op og ned) over ⭐-knappen – UDEN pil
  (ejeren fjernede den). På langs ligger den inde i knappen til venstre for stjernen (bolden ruller lige over knapperne dér).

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
- [ ] **Ydelse (spillet skal køre helt glat):**
  - Alt fast i et vejstykke smeltes sammen af `bakeStatic()` (ét objekt per materiale, farver bagt ind som vertex colors).
    Nye ting, der skal bevæge sig/forsvinde, skal i `keep`-sættet (eller have `userData.keep = true`).
  - Bagningen fjerner farver, der sidder i formen (vertex colors) – den bruger materialets farve. En form med egne farver
    (fx diamant-klipper, donut-krymmel) må derfor ikke bages: i en forhindring `userData.keepVC = mesh`, i pynt `userData.keep = true`.
    Kald kun `compactObstacle()` ÉN gang per forhindring (to gange gør den sort – det skete i en test).
  - Geometri, der laves per vejstykke, skal have `userData.ownGeo = true` så `removeSeg()` frigiver den.
  - Rør ikke DOM'en hver frame – `updateHud()`/`updateStarUI()` opdaterer kun, når værdien ændrer sig.
  - Effekter skal være lette: få DOM-elementer, kun `transform`/`opacity`-animationer (ingen `filter` på hele skærmen).
  - **Menuen skal åbne glat:** ingen `backdrop-filter` på fliserne i menuen, stjernehimlen glider med `transform` (`#overlay::before/::after`),
    3D-scenen tegnes ikke, mens menuen dækker skærmen, `warmMenu()` forbereder menuen usynligt ved start, og hall of fame hentes i baggrunden
    (bygges kun om, hvis top 3 har ændret sig). Undgå tunge ting, der først sker, når man trykker Menu.
  - Opløsningen tilpasses automatisk (`adaptResolution`). Mål tegnekald med `renderer.info.render.calls` (mål: ~200 eller færre).
  - Vejstykker helt inde i tågen skjules (sidst i `loop`: `scene.fog.far + 15`). Vejstykker med lyssøjle eller målportal (`beacon`) skjules aldrig.
  - Husene i City deler ÉN tekstur (`buildingMat`, atlas med 6 farver; `buildingGeos` peger på hver sit felt), så de smeltes til ét tegnekald.
  - Stjerne-piggene er ét objekt. Undgå at lave nye arrays/objekter i `loop()` (fx `[a, b, c]` eller `forEach` med ny funktion hver frame).
  - **Opvarmning af grafikken (`warmJobs`/`warmTick`, sidst i scriptet – ejeren mærkede hak under en tur og ved pickups, dec. 2026):**
    første gang et nyt slags materiale tegnes, bygger grafikkortet et shader-program (20–120 ms = et hak). Det gøres nu i forvejen, i små
    bidder, KUN mens forsiden står stille eller menuen/dødsskærmen er fremme (aldrig under introen – dens bogstaver og lyde går på timere –
    eller mens man spiller): alt i scenen (også skjulte effekter), regnbuebolden, det gyldne æble, himmel-øerne og vejstykker fra hver
    bane (`warmSegs` bygger dem, `renderer.compile` + teksturer op, fjerner dem og lægger vej, tællere og planer præcis tilbage – testet).
    Nye ting, der bygges i `spawnSeg`, er dermed med af sig selv. **Laver du en ny effekt, der først oprettes, når den bruges** (ikke ligger
    i scenen fra start og ikke bygges i `spawnSeg`/`buildIsles`), så læg den i `warmGlobals`. Et materiale, der kasseres med `dispose()`,
    tager sit shader-program med sig – hold en kopi i live (som `isleKeep` for himmel-havet). Tjek med en test, at `renderer.info.programs`
    ikke vokser under en tur, efter opvarmningen er færdig (mål: 0 nye).
  - `bakeStatic` skriver formerne direkte ind i de færdige arrays (`bakeBucketFast`) – bit for bit det samme som den gamle vej
    (`bakeBucketSlow`, bruges stadig til usædvanlige former). Regnestykkernes rækkefølge og float32-afrundingen følger three.js – lav dem
    ikke om uden en sammenlignings-test (gammel mod ny på tusindvis af vejstykker).
  - CSS-effekter i spillet animerer KUN `transform`/`opacity` (slim-dryppet glider med transform; før blev `background-position` animeret,
    og hele skærmen blev malet om hver frame). Genstart en animation med Web Animations, ikke med en klasse + `void el.offsetWidth`.
  - Opløsningen (`adaptResolution`) vipper ikke op og ned: må den sænkes kort efter, den blev hævet, ventes der dobbelt så længe (op til ~36 s).
  - 3D-scenen tegnes ikke, mens introen dækker skærmen (`introCovers()` – den er uigennemsigtig, til den toner ud).

## Sådan tester du

Kør testscriptet. Det tager skærmbilleder i mobil- og desktopstørrelse og viser fejl fra konsollen:

```powershell
powershell -ExecutionPolicy Bypass -File .claude\skills\road-ball\scripts\screenshot.ps1 -States menu,play,avatar
```

Mulige states: `menu`, `fullmenu`, `play`, `dead` (dødsskærmen), `finish` (magien ved målstregen, midt i animationen), `jungle`, `ice`, `candy`, `desert`, `sea`, `spooky`, `circus`, `psych` (starter i den bane), `fame` (Hall of fame-skærmen), `avatar`, `style`, `music`, `scores`, `danger`. Kig på **alle** billederne
(`mobile-*.png` og `desktop-*.png`) med Read-værktøjet, før du siger, at noget er færdigt.
Scriptet kan ikke efterligne touch, så fortæl ejeren, at touch-styring bør prøves på en rigtig telefon.

## Vigtige ting i koden

- **Avatarerne er 3D (ejerens ønske, dec. 2026 – "samme look som resten af spillets grafik"):** `avatar3d.js` (ES-modul, importeres øverst i
  index.html med `?v=`) sætter `AV.render3d`, og `avatar.js`' `draw()` bruger den – ellers (ingen WebGL, fejl, mistet WebGL eller en meget langsom
  enhed: nødbremse ved > 12 ms per avatar) tegner avatar.js som før i 2D. Busten er bløde 3D-former lyst som spillet (kameraet ser ~10° oppefra,
  busten drejer en anelse); ANSIGTET (øjne, bryn, næse, mund, skæg, briller, pynt) er avatar.js' egen 2D-tegning (`drawFace`) malet på hovedet
  forfra – så blink, blik og munden, der følger lyden, virker uændret. Hår, ører, hatte og øreringe er 3D. Hår-/hatteskaller skæres til i selve
  formen (`clip`), så kanterne er glatte. **Hattene (ejeren bad om et tjek af dem alle):** de sidder på det, de har under sig (`hullOf`: hovedet,
  krøllerne …); højt hår (pigge, hanekam, knold, swoop) gemmes under hatte, der dækker toppen (`COVER`: kasket, baglæns kasket, hue, høj hat,
  festhat, cowboyhat; kronen gemmer kun piggene); en stor afro med hat (ikke høretelefoner) puster ud UNDER hatten i stedet (ellers sad hatten
  uden for billedet); kasketternes skærm peger skråt til højre som i 2D (baglæns: bagud til venstre) – kun skærmen drejes, kuplen følger hovedet
  (en drejet firkantet skal lod håret stikke igennem); glorien ses som en ring (forkanten tippet ned) og holdes i billedet; pigtails rykker ned
  under høretelefoner. Tjek ALTID alle hatte på flere frisurer/ansigtsformer, når du ændrer hår eller hatte (et ark: hatte × frisurer, 2D ved siden af).
  Ydelse: én fælles WebGL-flade (tegner i et hjørne og kopieres ind i avatarens lærred), former/materialer genbruges, ansigtsbilledet tegnes kun
  igen, når ansigtet ændrer sig (`faceKey`), de sidste 20 avatarer huskes (LRU), og avatar.js sænker billedraten (30 → 20/15), hvis tegningen
  bliver tung. Ændres avatar.js eller avatar3d.js: tæl deres `?v=` op i index.html.

- **Gemte data i browseren (localStorage):** `roadball-coins`, `roadball-owned` (købte skins),
  `rullebane-bold` (boldens style), `roadball-avatar` (avatar-kode), `roadball-player` (spiller-id),
  `rullebane-best`, `roadball-top5`, `roadball-volume`, `roadball-jungle` ('1' = Jungle låst op),
  `roadball-ice` ('1' = Isverdenen låst op), `roadball-candy` ('1' = Candy Land låst op), `roadball-desert` ('1' = Ørkenen låst op),
  `roadball-sea` ('1' = Undervandsverdenen låst op), `roadball-spooky` ('1' = Halloween låst op), `roadball-circus` ('1' = Frugt-cirkus låst op),
  `roadball-psych` ('1' = Psykedelisk låst op), `roadball-rank` (sidst kendte plads på World Scores: 0 = ingen, 1–99, 100 = 99+), `roadball-level` (valgt startbane: city/jungle/ice/candy/desert/sea/spooky/circus/psych), `roadball-music` ('beat'/'track'), `roadball-wallet-tip`, `roadball-coin-tip` (bruges ikke længere – mønt-tippet "Finish the level!" er fjernet efter ejerens ønske; vis det ALDRIG igen), `roadball-jump-tip`, `roadball-installed` ('1' = Chrome/Edge har meldt spillet installeret som app → installér-knappen skjules), `roadball-slime-default` ('1' = den gamle standardbold er skiftet til Toxic Slime én gang), `roadball-score-reset` (dato for sidste nulstilling af scores: World Scores blev nulstillet
  10. dec. 2026 efter ejerens ønske – `SCORE_RESET` glemmer ÉN gang per browser `rullebane-best`, `roadball-top5` og `roadball-rank`, intet andet;
  en ny nulstilling = ny dato i `SCORE_RESET` + `supabase/reset-world-scores.sql` køres i Supabase). Omdøb dem aldrig – så mister spillerne deres ting.
- **Baner – ét sted:** `LEVEL_ORDER` (rækkefølgen) og `LEVEL_LEN` (1000 m) styrer alt: `LEVEL_BEGIN`, `levelEnd(id)`, `levelAt(z)`,
  `LEVEL_START` (100 m inde) og `unlocked` (fra `roadball-<bane>`) udregnes af dem. `CITY…CIRCUS_END`-konstanterne er bare `levelEnd()`.
- **Tema per bane:** tabellen `THEMES` (himmel, lys, tåge, `night` = stjerner/måne, `fx(k)` = banens egne himmel-effekter, k = 0–1).
  `applyTheme(ws)` blander dem i rækkefølge, og loop'et udregner `themeW` med `themeAt()` ved hver banes start. Psykedelisk ændrer `THEMES.psych`'s farver over tid.
  Ændringer af temaerne kan tjekkes tal for tal med testscriptet `themeprobe.mjs` (sammenlign før/efter).
- **Bane 1 City Shine** (hedder "City Shine" alle steder, spilleren ser det – fliser, fremskridt, banner, musik, hints; den interne nøgle
  er stadig `city`, og CSS-klassen `.tile.city` er uændret) (dag) slutter med en målportal; derefter ruller man direkte ind i bane 2 Jungle (IKKE mørk nat – lys bane under en stjernehimmel
  med måne, UFO'er (`ufos`/`updateUfos`: 4 InstancedMesh = 4 tegnekald, følger kameraet, lys i ÉN lys farve – ikke flere farver (ejerens ønske) – løber rundt, lysstråle en gang imellem),
  vejen er LYST, frisk græs (ejerens ønske – kun vejen; jorden i siderne er mørkegrøn), forhindringer: rumvæsner, kæmperegnorme
  i klar regnorme-pink (`makeWorm`, ejerens ønske i stedet for bananerne: vrider sig på grafikkortet – `wormMat`/`wormU`, `userData.wiggle`;
  ansigtet kigger altid op mod spilleren) og junglebuske med store, svagt lysende hibiscus-blomster (`makeFlowerBush`)). Jungle kan kun vælges i menuen, når City er gennemført.
- **Bane 3 Isverdenen:** starter ved `JUNGLE_END`. Glat isbane (styringen reagerer langsommere), iskoldt vand i siderne
  (`waterMat`), sneklædte bjerge, graner, isflager; forhindringer er snemænd og iskrystaller. Banerne styres af `GOALS`
  (målstreg, oplåsning, fremskridtsbjælke) og `LEVEL_START`/`LEVEL_INFO` – en ny bane tilføjes ved at udvide dem og `levelAt()`.
- **Bane 4 Candy Land (den SVÆRE bane):** starter ved `ICE_END` (Isverdenens målstreg låser den op, `roadball-candy`).
  Lyserød glasurvej med krymmel (`frostMat`), polkagris-kanter, chokoladeflod i siderne (`chocoMat`), blå himmel med candyfloss-skyer
  (`flossClouds`, følger kameraet, fader ind via `THEMES.candy.fx`), lagkager, cupcakes,
  slikkepinde, slikstokke og gumdrops. Forhindringer: hoppende bolsjer i papir med snoede ender (`makeWrappedCandy`, sammensmeltet geometri)
  og donuts, der ruller fra side til side (`o.move`, `o.x` opdateres i loop) med store tegneserie-krymmel på glasuren
  (`sprinkleGeos`, 4 færdige mønstre, `userData.keepVC`), samt diamant-klipper (`makeDiamondRock`, ejerens ønske).
  Diamant-klipper: slik-sten med store slebne krystaller i én diamantfarve (isblå, lyserød, lilla, mynte); sten, krystaller og glimt
  er ÉN form med farverne malet ind per flade (`gemCluster`, 12 varianter deles) = 1 tegnekald. Meget store diamant-klipper
  (skala 5–8,5) står også langs vejen (`diamondRockMesh()` + `userData.keep`). Slik-blomster langs vejen (`makeCandyFlower`):
  vingummi-kronblade i slikfarver (hver anden ofte hvid), hvid/kirsebærrød midte, mynte-grøn stilk; CANDY_R-glans, så de smeltes
  med resten (få trekanter – der er mange). Candyfloss-skyerne er rigtige tegneserie-skyer (ejerens ønske – før en
  række ens kugler): flad-agtig bund, en række pust forneden og store pust i midten foroven, tegneserie-skygge i tre bløde trin malet
  ind i formen (næsten hvid top, slikfarvet midte, dybere underside), lyserød/lyseblå/lilla og nogle blandet. Alle skyer = ÉN form
  (`MeshBasicMaterial` + vertexColors, 1 tegnekald). De hænger lavt (højde 12–40, halvdelen lige foran) og endnu lavere på
  mobil (`cloudDrop` i `fitScreen`), ellers skjuler top-rammen dem på telefonen (ejerens ønske). Svær via `hard` i `spawnSeg`: smallere vej,
  flere sving og forhindringer, af og til et ekstra bolsje, og farten stiger lidt hurtigere. (Gjort ca. 30 % lettere i dec. 2026 – ejeren syntes, den var for svær.) INTET slik må være gult/guldfarvet (ejerens ønske – det lignede mønterne for meget; gælder også pynt, slikkepinde og krymmel).
  Slik-materialer deler
  `CANDY_R`-glans, så de kan smeltes sammen (hold tegnekald ~200-250).
- **Bane 5 Ørkenen:** starter ved `CANDY_END`. Sandvej med klitriller (`sandRoadMat`), sandstens-kanter, mørkt kviksand i siderne
  (`quickMat`, hvirvler langsomt – skal tydeligt se farligt ud), klitter, kaktusser, klipper, vandmelon-marker og en stor sol (`desertSun`).
  Pyramider (`makePyramid`, `addPyramid`): sandsten med murstensskifter (`pyramidTex`) og guldspids (`goldCapMat`), af og til tre sammen.
  Små cowboy-gader (`makeWestBuilding`, `westTown`): 2-4 træhuse i træk på samme side med falsk facade, skilt (SALOON/SHERIFF/BANK …,
  `westSignMats`), veranda, plankegang og tønde – kun nu og da.
  Forhindringer: brune kampesten (`makeDesertRock`, 'a boulder') og stikkende aloe vera med rødbrune torne (`makeAloe`),
  hummere, der glider fra side til side (`makeLobster`, `move`, `userData.glide` svajer og `userData.pinch` knipser med kløerne),
  faraoer med stribet hovedklæde, krogstav og plejl (`makePharaoh`) og kaktusser (ejeren vil have kaktusser på vejen).
  Ingen vandmeloner på vejen (hverken åbne skiver eller rullende) – ejeren valgte sten, aloe vera og hummere i stedet. Hele meloner
  ligger stadig som pynt i siderne (`makeMelonPatch`).
  **Bevægelige dele i en forhindring** (`glide`, `pinch`, …) skal sidde direkte på en gruppe, der selv beholdes – lægges de inde i en
  gruppe, der smeltes sammen, går `mergeGeometries()` i stykker.
  Død i kviksandet: GULP! (`kind 'sand'`).
- **Bane 6 Undervandsverdenen:** starter ved `DESERT_END` og slutter ved `SEA_END` (målstregen låser Halloween op). Havbund med muslingeskaller (`seabedMat`),
  **Tropisk, IKKE grumset grå/grøn** (ejerens ønske): klart turkis vand og længere udsyn (`THEMES.sea`), varmt sollys og lyst kast fra sandet,
  lys sandvej, der lyser lidt selv (`seabedMat` emissive), lyst sand langt ude, klare koraller og friske grønne tang, lys kalksten (sten
  og borgruiner, `castleTex`), klar dyb blå havgrav. Koraller uden glød (en glød per farve gav et tegnekald per farve).
  Vejkanter af varm sandsten (`coralCurbMat` – ejeren kunne hverken lide lyserøde koral-kanter eller grumset grågrøn sten), en dyb havgrav i siderne (`abyssMat`), turkis "tåge", bobler (`bubbleMat` – ét tegnekald, beregnet i shaderen) og lysstråler (`seaFx`).
  **Store fisk i "luften" over vejen (ejerens ønske, dec. 2026):** fem forskellige – hvalhaj, manta, stribet kejserfisk, kuglefisk og
  papegøjefisk (`BIGFISH_KINDS`, bygges af `bfWhaleShark` … `bfParrot`: én form per slags med farverne malet ind, ét InstancedMesh per
  slags = højst 5 tegnekald). Svømningen sker i shaderen (`bigFishMat`: kroppen slår en bølge mod halen = `aSwim.x`, mantaens vinger
  flapper = `aSwim.y`, fase/takt per fisk = `aFish`). 6 ad gangen (`BIGFISH_N`, `updateBigFish`) svømmer i verden 7,5–15 m over vejen:
  de kommer frem af disen langt fremme og krydser vejen, svømmer imod én hen over hovedet eller samme vej (man ruller ind under dem);
  bag kameraet kommer de igen langt fremme som en ny fisk (højst 2 store ad gangen, aldrig samme slags tre gange i træk). Tones ind/ud med
  `THEMES.sea.fx`. Test: fish-test.mjs (starter i banen, billeder på telefon/liggende/desktop).
  Pynt: sunkne skibe (`makeShip`), koraller, tang, sten, borgruiner (`makeRuin`), sjældne skattekister og en gang imellem et kæmpe
  hvalskelet (`makeWhaleSkeleton`, ejeren ville have FLERE: højst hvert 10. vejstykke, 12 %) og en stor, ÅBEN skattekiste ved vejen
  (`makeTreasure`: guldbunke, mønter, ædelsten, perlekæde, krone og guld på sandet; pulserende gylden glorie i `seg.glows`, sprite med
  `userData.keep`). Forhindringer: SELVLYSENDE neon-vandmænd (`JELLY_COLORS`, lys kerne + glorie-sprite, der sættes på EFTER compactObstacle),
  der svæver (`o.jelly`), kogt RØDE krabber (ejerens ønske – før limegrønne), der tripper sidelæns (`makeCrab`, `walk` + `pinch`, `move.off` = tilfældig plads på vejen), sten med søstjerne
  (`makeSeaRock`), klovnefisk, der svømmer hen over vejen og vender sig mod spilleren ved enderne (`makeFish`, `userData.swim`/`tail`),
  og søheste, der svæver op og ned (`makeSeahorse`, `userData.bob`). Ingen ankre og rullende tønder – ejerens ønske.
  **Kæmpe skakbrikker, der falder ned** (`makeChessPiece`, sjældne: 12 % af forhindringerne, højst hvert 7. vejstykke, aldrig ved en borg):
  bonde/tårn/springer/løber/dronning/konge i hvid elfenben eller sort. Faldet styres af afstanden til bolden (`DROP_FROM` → `DROP_TO`),
  så brikken ALTID er landet ~15 m før bolden; den starter lige over skærmens overkant (`screenTopY()` måler med kameraet – telefonen ser
  højere op) og falder lodret (`dropUp`). En skygge på vejen vokser under faldet. Landing: dunk (`sfxChessLand`), sand (`burstDebris`),
  lille sammentrykning. Kan ikke rammes i luften (`oh` = 0, sættes ved landing). `userData.drop`/`shadow` er bevægelige dele i `compactObstacle`.
  **Sunkne borgruiner på tværs af vejen** (højst hver 5. vejstykke, aldrig lige efter et æble – hoppet ville gå gennem stenen; vejen er lige og bred der):
  borgport med ÉN åbning og et hejst faldgitter (rul igennem), borgbro med søjler på vejen (rul under broen gennem en bue) og en væltet søjle,
  der ligger skråt hen over vejen (den lave ende spærrer – rul under den høje ende). Mønterne viser vejen igennem. Flere kollisions-kasser deler én mesh
  (`o.links`, så stjernen smadrer hele ruinen). **Kameraet bliver i samme højde hele vejen igennem** – det må IKKE dykke ned/vippe
  (ejerens ønske). I stedet bliver muren/søjlen næsten gennemsigtig, mens den står mellem kameraet og bolden (`seg.over`, `setGhost()` i `updateCamera()`).
  Styringen er lidt blødere under vandet. Død i graven: BLUB! (`kind 'deep'`).
- **Bane 7 Halloween** (`spooky`, starter ved `SEA_END`): lilla nat med stjerner, en stor gylden FULDMÅNE med kratere (`moonTex`) og glorie
  (`moonGlow`), der står lavt til højre, så den SES under spillet (`moonSpooky` flytter den – før stod den over skærmkanten), flagermus (`bats`).
  Ejeren syntes, den var for mørk: lyset er skruet op, tågen starter senere, og forhindringerne lyser en anelse (`SPOOKY_OB`, ens glød = smeltes stadig sammen).
  Gør den aldrig mørkere igen – forhindringerne skal kunne ses tydeligt mod vejen.
  brostensvej (`spookyRoadMat`), giftig grøn sump i siderne (`swampMat`). Pynt: spøgelseshuse, døde træer, gravsten, græskarlygter, smedejernshegn.
  Forhindringer: zombier, der vralter fra side til side (`move` + `userData.walk`), skeletter, svævende spøgelser (`userData.float`), grave og græskar.
  **Græskar i tre størrelser** (ejerens ønske): lille (1,5 – den oprindelige), stort (2,1) og en bunke (`makePumpkinPile`: kæmpegræskar 2,7 + to
  mindre, det mindste 1,05 – mindre end det lille). Bunken har ekstra kollisionskasser (`userData.extra` → `links`) og holdes på vejen (`userData.span`).
  **Døde træer** (ejerens ønske: MØRKEBRUNE og mange grene): `deadBranches()` lader hver gren dele sig i mindre grene og kviste (også i de væltede
  træers krone og uglens træ). Brun glød (`deadWoodMat`/`spookyLogMat` emissive), så de ses som brune i natten – ikke grå/sorte.
  **Grave** (`makeGrave`, ejerens ønske: kors og gravsten hører til hver sin grav): jordhøj + gravsten ELLER jordhøj + kors, hovedenden mod −z.
  **Væltede døde træer** (`deadLog` i `spawnSeg`, bruger borgruinernes opsætning `castle`/`over`/`castleCoinX`): knækket ved stubben i sumpen,
  ligger skråt over vejen – rul under den høje ende, kronen spærrer. **Få bakker** langt ude (`makeSpookyHill`, 4,5 % per side per vejstykke).
  **Kæmpeuglen** (`makeOwl`): kun ÉN per tur (`owlDone`/`owlAt`), sidder i kløften på et stort, dødt træ ved vejen (ejerens ønske), drejer hovedet efter bolden, blinker og siger
  "uhu" (`sfxHoot`), når man kommer forbi (`seg.owl`, `updateOwl`).
  Død i sumpen: GLOOP! (`kind 'swamp'`). Musik (ejerens ønske: HYL og forskellige uhyggelige lyde – IKKE en kørende melodi med tangenter/spilledåse):
  `playSpooky` er et lydbillede – dyb drone og hylende vind (`wind` med høj Q) og hvert 2.–4. sek. en ny lyd fra en blandet "pose" (`SPOOKY_FX`):
  ulvehyl (oftest, `wolfHowl`), spøgelser, der jamrer, knirkende dør, krager, heksegrin, torden, kæder, hvisken, kirkeklokke,
  hjerteslag og spøgelseskor. **Ét ad gangen** (ejerens ønske): ét ulvehyl (ingen ulveflok, intet ekko-hyl), ÉT dybt klokkeslag (ikke tre),
  aldrig den samme lyd to gange i træk (`spookyShuffle()`), en lang lyd er færdig før den næste (`SPOOKY_LEN`), og ét vindstød ad gangen
  med pause imellem (`windNextT`) – fra forskellige sider (`spookyOut`, stereo). Lydstyrke som de andre baner (RMS ~0,025).
  Under det ligger et DISKRET detektiv-tema (ejerens ønske, `playNoir`): film noir i D-mol – listende pizzicato-kontrabas (`pizzBass`),
  kost-trommer og bækken med swing, et svagt vibrafon-anslag hver 4. takt og hver anden runde en dæmpet saxofon-frase med ekko (`noirSax`,
  egen melodi, `NOIR_SAX`). Det skal forblive SUBTILT: ca. 7 dB under hylene/effekterne (alene RMS ~0,011) – effekterne er hovedsagen.
- **Bane 8 Frugt-cirkus** (`circus`, starter ved `SPOOKY_END`): klar blå himmel med hvide tegneserieskyer (`circusClouds`) og STORE heliumballoner,
  bjerge i det fjerne (ejerens ønske): en lav bjergkæde i horisonten (`circusRange`, følger kameraet, ÉT tegnekald, få brede tinder, grøn fod
  der toner op i blåviolet klippe og snetop) og FÅ, STORE bjerge langt ude langs vejen (`makeCircusMountain`, `lastMountSeg`, græsset toner
  op ad dem; én færdigfarvet form med `keep` = ét tegnekald – IKKE flere materialer per vejstykke; snetoppen ligger lidt uden på klippen,
  ellers flimrer den),
  der stiger op fra jorden som partikler (`riseBalloons`: én InstancedMesh, få men meget store – ejerens ønske, `updateRise`).
  Kongeblå/creme striber PÅ TVÆRS af vejen (ejerens ønske; mere kontrast – de varme frugter og klovne springer frem mod blåt).
  Vejkanten er rød med guldstriber og runde lyspærer i et løbelys (`circusCurbGeo` + `circusBulbTex.offset`), frugtpunch i siderne (`punchMat`).
  Pynt: cirkustelte, karruseller, der drejer (`makeCarousel`: delt, sammensmeltet drejende del = ét tegnekald, + `makeCarouselBase`, der
  smeltes ind i vejstykket), store tegneserieheste (`buildHorse`), kæmpeananas/-jordbær, frugtbjerge (`makeFruitMountain`) og frugtbunker,
  balloner, glade blomster (`makeCircusFlower`), vimpelsnore, store flyvende bananer i ægte banan-form (`flyBananaGeo`) og en gang imellem et
  banner over vejen (`makeBanner`, tekst på engelsk) båret af en stor papegøje i hver side, der flapper med vingerne.
  Frugterne er tykke og tegneserieagtige med ansigter (`toonFace`: store øjne, glimt, smil, kinder). Ting med egen animation ligger i `seg.anims`
  (`userData.anim(time)`). Ensfarvede dele skal bruge `toon(farve)` (= `CIRCUS_SOLID`), så de smeltes sammen – også flag og flagstænger.
  Klare farver (ejerens ønske): ting med mønster bruger `circusLit()` (lyser i deres egne farver via `emissiveMap`), ensfarvede `CIRCUS_SOLID`
  (fælles lille hvid glød, så de stadig smeltes sammen). Ananas er klart gule.
  Forhindringer: jonglerende klovne (`userData.juggle`), klovne på ethjulet cykel (`walk` + `wheel`), rullende appelsiner (`spin`, ansigtet ruller med),
  ananas, jordbær og frugtbjerge (kun på brede veje) – alle STORE (`sc` i spawnSeg forstørrer en forhindring
  efter `compactObstacle`; husk at skalere hitboksen og `move.r`/`move.wr`, så rullen/hjulet passer). Død: SPLOOSH! (`kind 'punch'`). Musik: `playCircus` (oom-pah + kalliope, egen melodi).
- **Bane 9 Psykedelisk** (`psych`, starter ved `CIRCUS_END`, sidste bane – fortsætter i det uendelige efter målstregen): himlen er en KÆMPE regnbue-spiral,
  der drejer langsomt (`psySpiralMat`, en shader på én stor skive i `psySky`, glider over i himmelfarven ved horisonten), regnbuevej, der flyder (`psyRoadMat`),
  regnbue-tomrum i siderne (`voidMat`), himmelfarven glider LANGSOMT hele farvehjulet rundt (ca. 50 sek., ingen blink – `THEMES.psych` sættes i loop).
  Spiralen må ALDRIG have sort (ejeren): kun regnbuefarver og hvide striber, med en modsat spiral vævet ind (tripet), stadig uden blink.
  Pynt: kæmpesvampe, store øjne halvt nede i jorden (`makeEyePlant` – ikke på stilke), blomster, regnbuer, svævende former (`seg.spinners`),
  knækkede DNA-stykker, der svæver og drejer HØJT over vejen (`dnaGeos`, 4 færdige stykker, ét tegnekald hver, `seg.dnas`) og regnbuedrager
  (`makeDragon`: én færdig geometri, kroppen bølger i vertex-shaderen via `dragonT`; flyver hen over vejen styret af boldens afstand og brøler, `sfxRoar`). Brølet skal være STILLE i baggrunden (ejeren: det var alt for højt) –
  `ROAR_VOL = 0.25` (ca. -12 dB i forhold til før); skru ikke op igen.
  Forhindringer: STORE øjne på vejen (`makeEyeball`: følger bolden med blikket og blinker – `gaze`/`eyeball`/`lid`), snurrende former (`userData.twirl`),
  rullende diskokugler, hoppende svampe, KÆMPE-svampe (`makeMegaShroom`: stok på vejen, hatten over kameraet – man ruller ind under den) og
  syrehuller (`makeAcidHole`, `o.acid`): bobler i klare farver (`acidBubbles`, ÉN InstancedMesh for alle huller), FIZZ! (`kind 'acid'`), stjernen
  ruller hen over. (Syrehullerne er ejerens eget ønske – de er farer, man styrer udenom, ikke huller man hopper over.)
  Død i tomrummet: WHOOOA! (`kind 'void'`). Musik: `playPsych` (drone, trommer, arpeggio med ekko).
- **Ny bane – sådan:** tilføj den sidst i `LEVEL_ORDER` og i `THEMES` (resten af bane-geografien følger automatisk), et mål i `GOALS`,
  `LEVEL_NAMES`, `LEVEL_PRICES`/`SHOP_LEVELS`/`LEVEL_INFO`, en ø på kortet (`.node.x` i `#grid` + `--glow`-farve, en opskrift i
  `map-bake-hook.js` (`LOOK` + `PROPS`) og `map/x.webp` bagt med `map-bake.mjs`), materialer i `spawnSeg()`'s
  vej/kant/jord/"lava"-kæder, en pynt-gren og en forhindrings-gren, `SMASH_COLORS`, dødsbesked + `#deathHead.k-x` + `showDeathScreen()`, og et nummer i `LEVEL_MUSIC`.
  Forhindringer smeltes sammen af `compactObstacle()` – dele, der bevæger sig, skal ligge i `userData` (`body`, `float`, `walk`, `spin`, `wheel`, `juggle`, `twirl`).
  Materialer, der skal smeltes sammen, skal have samme glans/glød (fx `PSY_GLOW`, `CIRCUS_SOLID`, `CANDY_R`).
- **Baner til salg:** Ørkenen, Undervandsverdenen, Halloween, Frugt-cirkus og Psykedelisk kan købes (`LEVEL_PRICES`, `SHOP_LEVELS`, `buyLevel()`) – eller låses op ved at gennemføre banen før.
  De købes DIREKTE på kortet (Buy-pillen / 2. tryk på øen, `mapBuy()`) og på forsiden (Start bliver "Buy · pris", `slLockedTap`) – der er ingen shop. Køb vælger banen som startbane med det samme.
  Alt fast i de nye baner deler materiale-indstillinger (`DESERT_P`/`SEA_P`), så hvert vejstykke smeltes til få tegnekald (~150-200 i alt).
- **Målportalen** (`makeFinishGate`): stort ternet racerflag-banner med "FINISH" i Luckiest Guy (guld → orange, tyk sort kant) og ternede stolper.
  Samme tekstur til alle baner (`finishTex`, tegnes igen, når skriften er hentet) – ingen banenavn på portalen (ejerens ønske).
- **Dødsskærm (alle baner):** `showDeathScreen()` – spillerens avatar STOR øverst (`#dAvatar`, dødsmådens ikon 🔥/💦/☠️ som mærke, `#dBadge`),
  stort udråb efter dødsmåde (BANG!/SIZZLE!/SPLASH!/SPLAT!, `#deathHead`),
  beskeden i en pille og statistik i et kort (`#deathCard`: banens fremskridt, score, best + NEW!). Vises med `body.dead`.
  Nederst i kortet er der IKKE gemte/tabte mønter og IKKE længere en "Select level"-knap (ejerens ønske) – i stedet "← Back" øverst til venstre
  (som på forsiden), der fører til kort-skærmen (også Escape). Under kortet står kun Restart (ingen Menu-knap – Menu findes på kortet).
- **Logoet** (intro og forside): super fed skrift Luckiest Guy (gemt i `fonts/`, Apache 2.0 – ingen opslag hos Google), en mørkerød 3D-klods bagud
  (`--graffiti`, flere drop-shadows) og ordene lidt på skrå. INGEN sort kant (ejeren valgte den fra). Forsidens logo er stort (`.mlWords`).
- **Introen:** bogstaverne smækker ned, det store brag giver en orange chokbølge (`shockwave()`) og et varmt glimt (`#flash`, ikke hvidt),
  og så hopper bogstaverne i en glødende bølge (`#logo.wave`, `hop`), mens gløder stiger op fra vejen (`ember()`). Ingen hvid "glans" hen over ordene.
- **Stjerner på desktop** vises også midt for neden under bolden (`#starDock`: stjerner + SPACE, og regnbue-nedtælling med bjælke, når den er aktiv).
  Samme farver som stjerne-pillen i top-rammen (gul→lyserød; regnbue, når den er aktiv) – ligesom ⭐-knappen på mobil. Pillen viser kun "⭐ ×n".
  **Stjernernes tal og tekst er hvide** (ejerens ønske, dec. 2026): Luckiest Guy med mørk lilla kant (#6a145f, `paint-order: stroke fill`)
  på stjerne-chippen (`#starPillN`), ⭐-knappen (`#tpStarN`) og desktop-boksen (`.sdN`, SPACE, "use star"). Emojien står i sit eget
  element (ingen kant på den), og "×" er et lille `<i>` (`starNum()`) – ellers flød det sammen med kanten til en klat.
- **Startbanen følger med (ejerens ønske, dec. 2026):** gennemfører man en bane, bliver den nye bane startbanen (`levelComplete()` sætter
  `startLevel` og gemmer `roadball-level`): dør man og trykker Restart, starter man i den bane, man er nået til – og den er valgt i menuen.
  Psychedelic er endeløs, så dér bliver den.
- **Hop ind:** ved Start/Restart hopper bolden blødt ind på vejen (`hopT`, `hopInPose()`, kun det visuelle via `ballRoot` – fysik og kamera er uændrede).
- **Musik skifter med det samme**, når bolden flyttes til en anden bane (`snapMusic()` i `reset()`); ruller man selv ind i næste bane, skifter den blødt på takten.
  Ved skiftet skifter `cutMusic()` musikbussen (`master`) ud: det gamle nummers toner – også dem, der klinger i flere sekunder (kor, hyl, flader) –
  toner ud på 0,06 s. Uden det fortsatte den gamle musik ind i den nye bane (ejeren: "not instant and swift").
- **Installér som app (ejerens ønske):** på "CLICK TO START"-skærmen står en guld-knap nederst (`#installBtn`, samme look som
  den gamle "Select level"-knap, med spillets ikon): "Add to Home Screen" på telefon/tablet, "Add to Dock" i Safari på Mac, ellers "Install game".
  Chrome/Edge/Samsung (Android og computer) viser browserens egen installér-dialog (`beforeinstallprompt` gemmes i `installEvt`,
  browserens egen bjælke undertrykkes) – men først når browseren synes, man har brugt siden lidt; indtil da åbner knappen en kort
  vejledning (`#instGuide`, `installSteps()`: 2 korte trin med små ikoner og en gylden pil `#igArrow`, der peger på browserens egen knap –
  Safaris værktøjslinje forneden (iOS 26: ••• nederst til højre), menuen ⋮ øverst til højre, Samsungs ≡ forneden, installér-ikonet i
  adresselinjen, File-menuen på Mac). **iPhone/iPad** (Apple tillader ikke, at en knap installerer): altid vejledningen. Del-menuen fra
  en hjemmeside (`navigator.share`) er prøvet og valgt fra – ejeren så på sin iPhone, at den IKKE har "Add to Home Screen" (det har kun
  Safaris egen Share-knap); prøv det ikke igen. I en app's indbyggede browser (fx et link i en chat-app) findes "Add to Home Screen"
  slet ikke, og den kan ikke skelnes fra Safari – derfor noten under trinene (`#igNote`): "Only Open in Safari in the menu? Tap that
  first". Safaris knapper flytter sig med iOS-versionen (`SAFARI_VER` fra "Version/NN" i UA): iOS 27 = side-menuen (lille
  ikon til venstre i adressefeltet, ejerens iPhone dec. 2026) → Share, iOS 26 = ••• → Share, før = Share midt i bjælken; fra iOS 26 ligger
  handlingerne bag "View More". Pilen peger derhen (ingen pil på langs – så ligger adressefeltet foroven). I Instagrams/Facebooks browser starter vejledningen med
  "Open in Safari"; Chrome/Firefox på iPhone kan selv (via deres Share-knap).
  Knappen vises ikke, når spillet kører som app (`runningAsApp()`), i Firefox på computer, eller når `roadball-installed` er sat.
  Et tryk på knappen eller i vejledningen må ALDRIG starte introen (`stopPropagation`, tasterne fanges, mens vejledningen er fremme).
  `manifest.json` (display fullscreen → standalone, ikoner 192/512 + maskable) og `apple-mobile-web-app-status-bar-style` **black**
  (sort statuslinje, spillet starter under den). Brug ALDRIG black-translucent: iOS 26+ giver så hjemmeskærms-appen forkert højde med
  et lyseblåt bånd foroven og forneden (ejerens iPhone, dec. 2026; WebKit-fejl 301108/301994). Efter en ændring af disse tags skal
  appen fjernes og lægges på hjemmeskærmen igen, før det virker. iOS 26+ maler statuslinjen OG området om Safaris værktøjslinje
  forneden i sidens baggrundsfarve (både i Safari og som app) – derfor er `html, body` altid mørke som top-rammen (#0b0f18). Gør dem
  aldrig himmelblå igen (det gav lyse bånd foroven og forneden på ejerens iPhone). Chrome kræver
  ingen service worker (tjekket med CDP `Page.getInstallabilityErrors`) – tilføj ikke en, den kan låse spillerne fast i en gammel version.
  NB: app'en hører til adressen – skifter spillet domæne, skal folk installere igen, og på iPhone har app'en sine egne gemte data (ikke Safaris).
- **Intro-logoets bold** (ejerens ønske, dec. 2026): ruller ind og STOPPER i midten (`introRoll()`), vejen står stille. (Prøvet og valgt fra:
  en bold, der ruller videre i midten – først med glidende streger, så på en stille vej.) Boksen `#introBallBox` glider, lærredet `#introBall`
  (128 px, som `#mlBall`) drejer med CSS, `.mlShade` ligger fast ovenpå. En organisk bold er den LEVENDE 3D-bold (ejerens valg – ikke det
  færdige billede): `introBallDraw()` → `orgViewDraw(..., ground = true)`, den drejer i 3D, mens den ruller ind (efter hvor langt den er kommet),
  og bobler videre på stedet, når den står stille, indtil logoet er væk. 3D-lærredet laves allerede, mens "CLICK TO START" står der.
  Reducér bevægelse: det færdige billede.
- **Intro (ejerens ønske):** "CLICK TO START" → logo-animationen (ROAD BALL) → **Hall of fame** (`#introFame`: de 3 bedste online på et
  podie – 3'eren, 2'eren og til sidst vinderen med lysstråler og gnister; avatarer, medaljer, scores der tæller op, "YOU" hvis
  man selv er med, og en guldstreg der viser tiden, `FAME_MS` ≈ 9,5 s – ejeren ville have den til at stå længere) → forsiden. INGEN krone-ikon på Hall of fame-skærmen (ejeren
  valgte den fra). Klik/mellemrum/Enter/Escape går et trin frem (`introNext()`), men der står INGEN "Click to skip"/"Click to continue"-tekst (ejeren valgte den fra). Ingen data (offline/ingen scores/ikke hentet inden
  ca. 1,5 s) = direkte til forsiden. Rækkerne kommer fra `loadHallOfFame()` (`fameRows`, `fameBoot`). Kun tal og avatarer fra databasen (textContent).
  **Lyd:** Hall of fame har sin EGEN lyd, ikke logo-introens slag/stinger (ejerens ønske): en filmisk orkester-fanfare inspireret af
  de store filmselskabers logo-fanfarer som Universal – men en egen melodi (`fameFanfare()`: strygere, pauker, messing, bækken og
  rumklang på sin egen bus, `fadeFameFanfare()` toner den ud ved klik). Ejeren kan lide fanfaren frem til de tre podier; temaet SLUTTER
  på vinderens lange tone (hele orkestret, der klinger ud) – ingen melodi eller outro bagefter. Titlen: hvert BOGSTAV bølger blødt ind på plads
  (`ifWave`, venstre → højre, tidsplan i `FAME_LETTERS`/`FAME_LAND`) og glimter med små gnister, når det lander, med en magisk klokke per
  bogstav op ad D-dur-pentatonen, små høje glitter-pling om hvert bogstav (`ping`), et tæt klokketræ, et klart "kling" og et glitter-drys,
  der falder bagefter. Ejeren ville have den lidt LAVERE og mere klingende glitter – skru ikke klokkerne op igen. Ejeren syntes, de hårde slag/sus/messing-
  toner var for hårde – ingen slam/braam på titlen. Overgangen
  Hall of fame → forside: alt toner HELT i sort først (`#intro.dark`, `DARK_MS`), så toner forsiden frem (ejerens ønske) – også ved klik. Banemusikken starter først, når forsiden kommer.
- **Hemmelig funktion (ejerens ønske):** 13 tryk i træk (højst 1,5 s imellem, intet andet tryk ind imellem) på den HØJRE krone
  (`#fameCrownR`) i Hall of fame-skærmens overskrift åbner et fuldskærms-felt til en hemmelig nøgle (`#secret`, rum-tema). Den rigtige
  nøgle låser ALLE baner og alle bolde op (Glow er gratis) – men ALDRIG de sjældne (`RARE`, fx 💎 Mystic Opal) – med en rum-animation
  (hyperspring, hængelås der springer op, "EVERYTHING UNLOCKED!", baner og bolde popper frem, så "Awesome!"-knappen – INGEN forklarende
  tekst nederst, ejeren valgte den fra) og skøre rumlyde (`sfxUnlockShow()`).
  Nøglen står IKKE i klar tekst i koden eller i commits (repoet er offentligt) – kun som hash (`SECRET_HASH`, `secretHash()`); ejeren
  kender den. Skriv den aldrig i filer i repoet. Mønter røres ikke. Mens feltet er åbent, styrer tasterne ikke spillet/menuen.
  Skift af nøgle (ejeren har gjort det én gang): beregn den nye hash lokalt med samme `secretHash()` (node, små bogstaver – input
  trimmes og laves til små bogstaver), erstat `SECRET_HASH`, og tjek at den gamle nøgle afvises. Nøglen må hverken stå i filer,
  commit-beskeder eller test-scripts (giv den til testen via en miljøvariabel, fx `KEY=… node secret.mjs`).
  Kronen står altid i Hall of fame-skærmens overskrift.
  Mens nøgle-skærmen er fremme (ejerens ønske): INGEN avatar-lyde – `AV.quiet(true)` i `openSecret()` stopper dem, der taler, og
  `speak()` siger intet, før `closeSecret()` kalder `AV.quiet(false)` (avatarerne i Hall of fame bagved tæller ellers som "synlige").
  Skærmen kan IKKE scrolles eller trækkes: `#secret` har `touch-action: none` + `overscroll-behavior: none`, `touchmove`/`wheel`
  stoppes (`preventDefault`), og skubber telefonens tastatur siden, rulles den tilbage (`scrollTo(0, 0)`). Feltet fokuseres med `preventScroll`.
  Skærmen ZOOMER aldrig: kronens tryk tælles i `touchend` (stoppet, intet ekstra klik; mus = klik; et træk fra kronen tæller ikke),
  tryk på nøgle-skærmens baggrund stoppes, et hurtigt tryk nr. 2 på samme knap tæller ikke, og feltet virker som normalt.
  `openSecret()`/`closeSecret()` kalder `unzoom()`.
- **Skærmenes rækkefølge (ejerens ønske, dec. 2026):** intro → Hall of fame → **kort-skærmen** (`body.mapOpen`, `showMapScreen()`, sættes i
  `finishIntro()`) → tryk på en bane → **forsiden** med den bane (`showStartScreen()`) → Start. Forsidens "← Back" fører tilbage til kortet (også Escape).
  Kort-skærmen: menuens stjernehimmel, logoet, Hall of fame-knappen under logoet, kortet, "☰ Menu" og pungen – intet andet. Logoet er forsidens (`#title`: ROAD BALL + vejen med den
  rullende bold, ejerens ønske) – lidt mindre på kortet og med god luft over logoet og mellem vejen og kortet (ejerens ønske; `body.mapOpen #title`,
  endnu mindre på skrå telefon, så den øverste række øer kan ses). Efter introen starter kort-skærmen helt oppe (ejerens ønske); kommer man tilbage fra en
  bane (forsidens eller dødsskærmens Back / Escape → `showMapScreen(true)`), rulles den valgte bane (med nålen og navnet) ind midt på skærmen (ejerens ønske). Mellemrum/Enter starter IKKE en tur derfra. 3D-scenen tegnes ikke bag
  kortet (`overlayCovers()`). Menuen, Ball-menuen og Hall of fame kan åbnes oven på kortet; Back fører tilbage til kortet (samme sted, `mapScrollY` – det er IKKE at "komme ind" på kortet). Dødsskærmens "← Back" → kortet. Intet under kortet (scoreboard-kortet er fjernet).
- **Logoet** (`#title.miniLogo`, kun på kort-skærmen nu): ROAD BALL + en vej, hvor spillerens egen bold står stille og ruller – mønstret drejer, vejstriberne
  glider forbi, og farten skifter tilfældigt; animationerne står stille, når logoet ikke kan ses. For ejeren ER logoet teksten + bolden + vejen samlet;
  vejen er lige så bred som ROAD BALL-teksten og stikker kun lidt ud i siderne (`.mlRoad`: `align-self: stretch; margin: 0 -8px`).
  **Et tryk på logo-bolden åbner "Ball style"** (ejerens ønske, dec. 2026): bolden er en knap (`button#logoBall.mlBallWrap`, `openStyleMenu()` – samme som
  menu-rækken `#btnStyle`; Back → kortet). Den trykkes ned mod vejen (skaleres fra bunden), vokser lidt ved hover på desktop, og tryk-fladen er 10 px
  større end bolden hele vejen rundt (bolden er kun 36 px på en liggende telefon). `role="img"`/"Road Ball" sidder på `.mlWords`, ikke på `#title`.
- **Forside** (ejerens ønske, dec. 2026): nattehimlen med stjerner som kortet og menuen (`body:not(.playing):not(.dead) #overlay`; 3D-scenen tegnes IKKE bag
  den – `overlayCovers()`), og i stedet for logoet den valgte banes STORE ø fra kortet (`#startLevel`: `#startIsle` = `map/<bane>.webp`, svæver langsomt,
  med banens navn i en guld-pille `#startName` under; `showStartIsle()` i `loadStartLevel()`). "← Back" og Start – INGEN Map- og Menu-knap (Menu findes på
  kortet). Efter død: "← Back" (til kortet) og Restart; dødsskærmen viser stadig banen bagved (ikke stjerner).
  **Spillerens avatar på forsiden** står OVEN PÅ øen som nålen på kortet (ejerens ønske): `#startAv` (lærred `#startAvatar`) i regnbue-ringen (`.avRing`)
  med en lille guld-pil ned (`.pinTip`), inde i `.slStage` sammen med øen (de svæver sammen) – cirklen stikker lidt op over billedets kant, pilen peger ned
  i øens øverste tredjedel. LEVENDE (`AV.animate(..., 'idle', { talk: false })`, taler ikke). Et tryk åbner avatar-menuen; dens Back fører tilbage til
  forsiden. Størrelse 96/88 px, 54 px på skrå telefon (øen er mindre dér, så Start kan ses). Ikke på dødsskærmen (den har sin egen avatar).
  **Skift bane på forsiden** (ejerens ønske, dec. 2026): stryg til venstre = næste bane, til højre = forrige (øen og navnet følger fingeren, `changeLevel()`);
  på desktop (`pointer: fine`) runde pile ‹ › ved siden af øen (`#slPrev`/`#slNext`, skjules i enderne) og piletasterne ← →. ALLE baner – også de låste
  (ejerens ønske, `stepLevel()`); i enderne giver øen lidt efter og glider tilbage. **Avataren hopper med** (ejerens ønske): `slAvHop(dir)` – op, mens
  den gamle ø glider væk, læner sig mod den nye og lander med et squash (0,56 s); i enden ryster den på hovedet (`slAvNope`); under et træk læner den
  sig med (CSS `rotate` i `slSet`). Den er ikke med i `slEls()` – den bliver i midten. En åben bane gemmes som valgt, så kortets nål følger med.
  **Låste baner på forsiden:** `slLevel` = banen, forsiden viser (kan være låst; `startLevel` er altid en åben bane). `showStartIsle(lvl)` gør øen grå med
  en stor lås (`.slLock`, `#startLevel.locked`), viser "🔒 Finish X to unlock" (+ " – or buy it") i stedet for styrings-pillen (`#slNeed`, `#msg.need`), og
  Start bliver "Buy · pris 🪙" – som de andre Buy-knapper (`.buyBtn`), ingen indkøbsvogn. Et tryk på Buy KØBER banen med det samme (ejerens ønske – før åbnede den shoppen): `slLockedTap(true)` → `buyLevel(it, btn, slSay)`, mønterne flyver, øen hopper, knappen bliver Start, og pillen siger "🎉 X unlocked!" (eller "You need N more 🪙 for X" + ryst) i 2,6 s. Mellemrum/Enter køber ALDRIG (kun ryst), og et dobbelttryk lige efter købet starter ikke banen (`slBoughtAt`) eller en grå "🔒 Locked", der ryster (`slLockedTap()`; også mellemrum/Enter
  via `start()`). Musikken spilles som smagsprøve, 3D-banen bygges ikke. Køber man banen, får den Start med det samme (`updateLevelUI()` → `showStartIsle`).
  Back til kortet står på den viste bane (også en låst), nålen på den valgte (`mapCenter(lvl)`). Forsidens `#overlay` har
  `touch-action: pan-y` (vandrette strygninger når frem til siden, lodret rulning virker stadig); et tryk, der blev til en strygning, trykker ikke på noget
  (avataren/Start). Pilene `blur()`'es efter et klik, så mellemrum stadig starter. 3D-banen bygges først 0,5 s efter sidste skift (`reset()`; Start bygger den alligevel).
- **Back går tilbage til dér, man kom fra (ejerens regel):** `openPanel()` husker for hver undermenu, hvor den blev åbnet fra (`panelTrail`: 'out' = uden
  for menuen – forsiden, kortet eller dødsskærmen –, null = menuen, ellers en anden undermenu), og `panelBack()` (Back-knappen, tryk på baggrunden,
  Escape) går dertil. Fx: forsidens avatar → avatar-menuen → Back → forsiden; kortets Hall of fame → Back → kortet; logo-bolden/pungen → Ball-menuen → Back → kortet; dødsskærmens avatar (`#dIco`, en knap – ejerens ønske, dec. 2026; INGEN blyant/edit-knap på avataren, ejeren fjernede den) → avatar-menuen → Back → dødsskærmen med Restart.
  Nye veje ind i en undermenu skal bare kalde `openPanel()` – så virker Back af sig selv.
  Styringen vises i et lille mørkt kort (`#msg .ctlHint`) med kopier af de rigtige knapper: mobil "[◀][▶] Hold to steer  [⭐] Star power",
  desktop "[←][→] Steer  [Space] Star power". Ingen lange sætninger; kortet holder sig på én linje fra 360 px (ombrydes pænt på mindre skærme).
  Pungen (`#walletPill`) åbner Ball-menuen, når man ikke spiller (dér bruger man sine mønter – shoppen er fjernet; Back fører tilbage til dér, man trykkede).
- **Menu** (`body.menuOpen`, `openMenu()`/`closeMenu()`, "← Back" (`#menuClose`, samme sted og stil som alle andre Back-knapper) eller Escape lukker): en enkel overskrift (`#menuTitle`: kun "MENU" i en kølig blå gradient med glød – INGEN ikoner, ejerens ønske); hverken Hall of fame eller banekortet er i menuen – de står på kort-skærmen (shoppen er fjernet helt),
  og resten som en liste i interface-stil (`#menuList`, `.mRow`: mørke rækker, ingen guldkant – KUN den valgte bane har guldkant).
  Hver række åbner en **undermenu**, der får hele skærmen (`openPanel()` sætter `body.subOpen`; "← Back" går tilbage). Ball-rækken viser ens egen bold (`#menuBall`).
  Vælger man en (åben) bane på kortet, vises forsiden med den bane klar i baggrunden (`showStartScreen()`/`loadStartLevel()` – ingen gammel dødsskærm/score).
- **Låste baner:** øen er grå og mørk med en stor 🔒 midt på. Baner, der kan købes, er lidt lysere og viser en gylden "Buy · pris 🪙"-pille under navnet (INGEN indkøbsvogn på Buy-knapperne – ejerens ønske),
  og et tryk KØBER banen (`mapBuy()`). Baner, der ikke kan købes, ryster bare (`nope`).
- **Danger zone** (ALTID det sidste punkt i menuen, efter Sound – ejerens ønske, `#dangerPanel`): "Reset game" sletter ALT spillet har gemt i browseren (nøgler, der starter med
  `roadball-` eller `rullebane-`) og genindlæser. Knappen kræver to tryk (første tryk "spænder" den i 4 sek.). Online-scores bliver liggende.
  Udseende (ejerens ønske): INGEN ikoner i panelet – heller ikke i knappen ("Reset game" / "Tap again to delete everything") eller listen
  (røde prikker i stedet). Kun overskriften har et ikon: en stylet SVG-advarselstrekant (`.dzHead`/`.dzTri`, gul→orange, mørk kant, rød
  glød der pulserer bag den og et lille ryk af og til) med "DANGER / ZONE" i rød-orange `.pTitle`.
- **Ball-menuen** (`#style`, ejerens ønske 12. dec. 2026 – før "Style your ball"): overskriften er KUN "BALL" (ingen "Style your"). Stor bold på soklen
  (`#preview`), der ruller lidt ved hver ændring (`applyBallStyle(spin)` → `stylePreview()` → `rollPreview()`) og kan drejes med fingeren/musen.
  Afsnittet hedder **"Styles"** (ikke "Patterns"): ét kort per bold (`#styleRow .stCard`, `STYLE_KEYS`: standardbolden først, så efter pris) med et
  BILLEDE af bolden (`balls/<navn>.webp`), navnet og – er den låst – 🔒 og prisen; den valgte er guld. **Alt købes HER** (ejerens ønske – shoppen er
  fjernet): et tryk på en låst bold viser den på soklen (`styleTry`, hvid ring, `shownBall()`) og en Buy-knap under rækken (`#styleBuy`, "Buy X · pris");
  først Buy køber (`tryBuy()` – to tryk, så man aldrig køber ved et uheld, mens man scroller), og bolden tages i brug med det samme. Mangler der mønter,
  ryster knappen, og `#styleMsg` siger hvor mange (`styleMsg()`). Åbnes menuen igen, står ens egen bold på soklen. Mobil: én række, der ruller sidelæns
  (den valgte i midten); desktop: 2 rækker á 4. **Glow er GRATIS** (ejerens ønske): en kontakt i en pille (`.glowSwitch` med `.toggle`), der tændt gløder
  i boldens egen glød-farve (`--gc`). "Get more styles in the Shop"-knappen, farvevælgerne og mønsterstørrelsen er FJERNET (de runde mønster-bolde er væk).
- **Bolden i spillet er mat** (`roughness: 0.72`) – ejeren ville ikke have den blank.
- **Point for alt, man smadrer i stjerne-tilstand (ejerens ønske):** hver ting giver `SMASH_PTS` (50) via `smashPoints()` i `smash()`,
  og det skal kunne SES: et orange "+50" (`.cpSmash`, større end de andre tal, 38 px på desktop) stiger op over bolden. Smadrer man flere
  inden `SMASH_COMBO` (1,2 s), tæller tallet op som en combo (+100, +150 …). Ligger højere end mønt-/pickup-tallene.
- **Udødeligheds-stjerne:** pickup (`makeStarPickup`, lyserød ring). **Hvor mange og hvor (ejerens regel, dec. 2026):** hver bane – og hver
  1000 m af den endeløse Psychedelic – har ALTID én stjerne, sjældent to og endnu sjældnere tre (`STAR_ODDS` = 75/20/5 %). Den FØRSTE
  ligger et tilfældigt sted i banens 3. sjettedel, mellem 2/6 og 3/6 (`STAR_FROM`/`STAR_FIRST_TO`, ejerens ønske); de ekstra kommer efter
  den og før 4/6 (`STAR_TO`), mindst `STAR_GAP` (40 m) fra hinanden. Planlægges per bane i `starPlanFor()`
  (samme nøgle som det episke æble, `planFrom()`), aldrig omkring det episke æble, og stjernens vejstykke får ingen borgruin/væltet træ,
  æble, slim eller mønter; stjernen lægges på tværs der, hvor der er mest plads fra forhindringerne. INGEN tilfældige stjerner derudover
  og INGEN stjerner i himmel-bonussen (ejerens ønske). Stjernen efter en målstreg (`goalStar`) kommer oven i. Når den samles op (ejerens ønske – ENKELT): kun ⭐ + et stort "STAR!"
  (`starPop()`, `.starPop`, samme sted/stil-familie som "COMPLETED!") – INGEN forklarende tekst under. Lyden (`sfxStarPick`, ejeren valgte
  "D" / "4 D yeah"): en hurtig magisk spil-pickup (glitrende C-dur-arpeggio op + klart "ding" + glitter), og så råber en flok børn
  "YEAH!" (`sfx/kids-yeah.wav`, spillet ÉN gang, 3 halvtoner op = lidt højere/gladere, som et "Roblox-yay"). Hentes i `loadStarVoices()`.
  Ejeren syntes, "yeah" var for høj – to gange: styrken er skruet ned fra 0,55 til 0,32 og så til 0,18 (ca. 10 dB i alt); resten af stjerne-lyden er uændret.
  Mønt-lyden (`sfxCoin`, når man samler en mønt op) er også skruet lidt ned (ejerens ønske): 0,055 i stedet for 0,08 (ca. 3 dB).
  Ejeren prøvede "Fix S1" (et lille barn jubler først + "YEAH!" lagt 3 gange som en stor flok) og ville tilbage til D – hold det enkelt.
  Brug KUN CC0-lyde (fri brug) og skriv kilden i README. ALDRIG lyde fra andre spil (fx "fnaf yay" fra myinstants – ophavsret).
  Pas på gamle lydbiblioteker: craigsmiths "G29-61 Children Cheering" starter med en mand, der læser nummeret op ("...sixty-one") –
  ejeren hørte det. Tjek nye optagelser for oplæste numre/voksenstemmer (lav, stabil tonehøjde under ~170 Hz), før de bruges.
  Syntetiske stemmer ("ju-BIII", "wu-HUUU", "weee") er prøvet og lød ikke som rigtige stemmer – brug optagelser til stemmer.
  Prøve-sider til ejeren: lav en HTML-side med <audio>-afspillere (lyden gengivet offline) og send den – ejeren vælger ud fra at lytte. Bannere venter altid, til "STAR!"/"COMPLETED!" er væk (`bannerWait`), så tekst aldrig ligger oven i hinanden. Gemmes (max `STAR_MAX`, kun på denne tur) og
  bruges med MELLEMRUM på desktop / ⭐-knappen (`#tpStar`) midt i touch-knapperne. `STAR_TIME` sekunder med pigge
  (`spikes`) og regnbue-aura: forhindringer smadres (`smash()`, stumper + lyd), og kanterne virker som vægge.
  I hele stjerne-tiden er bolden OG piggene en vild, glødende regnbue (`starBallMat`, teksturen hvirvler) – uanset spillerens style. Ingen blink på bolden.
- **Æble-power-up:** dukker af og til op på vejen (svæver, gylden ring, lysstråle – skal altid tydeligt se ud
  som noget man samler op). Giver et stort hop (`JUMP_TIME`, `JUMP_H`), hvor bolden styres ind over vejen
  og lander sikkert, efterfulgt af kort beskyttelse (`GRACE_TIME`). Forhindringer må aldrig ligne et æble.
  Tager man et nyt æble oppe i luften, starter det nye hop fra den højde, bolden har (`startJump()`: `jumpPhase`/`jumpPeak`) – bolden
  får et nyt skub opad (højst 2 over et almindeligt hop) og falder blødt ned. Hoppet må aldrig starte forfra fra jorden.
- **Episk æble (ejerens ønske):** ét per bane – men IKKE i de to første baner, City og Jungle (`EPIC_SKIP`; det første er i
  Isverdenen) – og hver 1000 m i den endeløse Psychedelic (`epicPlanFor()`, nøgle = banens start).
  Et stort, gyldent æble med baskende vinger og gyldne ringe svæver højt over vejen (`EPIC_H`). Det har INGEN lyssøjle (ejerens ønske) –
  kun en aura: en blød gylden glorie, der ånder, en varm kerne og små gnister, der kredser og glimter (`animEpic`). Guide-æblets lyssøjle
  er lav (scale.y 0,4), så den set fra kameraet ikke går op gennem det episke æble. Det ligger et TILFÆLDIGT sted efter 2/5 og før
  den sidste 1/5 af banen (ejerens ønske; guide-æblet `EPIC_FROM`–`EPIC_TO` = 40–76 % inde, så det episke æble er højst ~80 % inde).
  Det kan KUN nås med et æble-hop: der ligger altid et almindeligt "guide-æble" lige før
  (`apple.guide`), og gyldne prikker viser buen derop (`makeEpicArc`). Tager man guide-æblet, glider det episke æble blødt hen, hvor
  hoppet topper (`aimEpic()`), og følger med til siden, hvis man styrer lidt i hoppet – så det altid kan lade sig gøre. Det er BLANDET
  IND i den almindelige bane (ejerens ønske – INGEN lang, tom og rolig vejstrækning): sving, bredde, forhindringer og mønter som ellers.
  Kun omkring det (`epicNear`, guide-æblet til ~110 m efter): ingen borgruiner/væltede træer og ingen andre æbler, slim eller stjerner;
  guide-æblets eget vejstykke har ingen mønter, og guide-æblet lægges uden om forhindringen dér. Det episke æble giver +250 (`PICK_PTS.epic`).
- **Himmel-bonus (ejerens ønske, stil "Starry night"):** det episke æble skyder bolden op gennem skyerne (`enterIsle()`, fase `'rise'`;
  kameraet vipper op efter bolden, `camTilt`), et skytæppe (`#skyVeil`, kun transform/opacity) dækker skiftet, og bolden kommer op i sin
  egen scene (`isleScene`): stjernenat med nordlys, måne, skyhav og svævende krystaløer. Banen nedenunder kan ikke ses og står stille.
  Man ruller fra ø til ø (`buildIsles()`: 9 øer + en præmie-ø, hver med et æble for enden, der kaster bolden over til næste ø – samme
  `JUMP_TIME`/`JUMP_H`), og samler mønter på øerne og i luften langs hoppene. Æble-hoppene styres IKKE af spillet (ejerens ønske):
  spilleren styrer selv i luften ind over næste ø, og lander man ved siden af, falder man (ingen "snap" ind på øen). Mønterne i luften
  ligger på en lige linje fra æblet ind over næste ø og viser vejen. Kun turen op fra vejen til den første ø er styret (`guide: true`),
  for den ø kan man ikke se. Det kan nås: højst ca. 9,5 m til siden, og bolden styrer ca. 12 m/s i 1,6 s. Man kan ikke dø heroppe,
  og stjernen kan ikke bruges (stjerne-tilstand slutter, når man flyver op).
  SVÆRERE (ejerens ønske, to gange – sidst dec. 2026): 9 øer + præmie-øen af forskellig størrelse (`ISLE_KINDS`: small 19–23 × 3,8–4,6 m,
  medium 30–36 × 5–6,4 m, big 40–50 × 7–8,6 m; sjældent to små i træk), og der ligger STEN på øerne (`isleBoulder`, lav-poly klippe med
  krystaller): ingen på små øer, 1 på mellem, 2–4 på store, 2–3 på præmie-øen (mindst `ISLE_ROCK_GAP` 6,5 m imellem). Stenene ligger
  skiftevis i siderne og efterlader altid en fri bane (mindst `ISLE_LANE` 2,4 m), som KAN NÅS i tide (`placeRocks`/`reachIn`: fra
  landingen, fra stenen før og hen til æblet/diamanten – ellers lægges stenen længere ud eller i den anden side). Tre mønter ligger i
  den frie bane, dér hvor man skal være. Rammer man en sten (uden at være i et hop), bliver bolden skubbet ud over kanten (`knockOff()`,
  "bonk" + fald, `sfxSkyBonk`) og falder ned i banen.
  **Bittesmå øer** (`kind: 'tiny'`, 2–3 per tur, `ISLE_TINY_LEN` 11 m × 3–3,6 m): man lander og tager æblet med det samme – æblet ligger
  præcis dér, hvor mønterne i luften peger hen. **Æbler i luften** (`isl.chain`, ejerens ønske): 1 række (2–4 æbler, fra d ≥ 0,5 to rækker)
  hænger frit i luften uden øer, hvor bolden er `ISLE_AIR_P` inde i hoppet; tager man et, starter et nyt hop fra den højde (som på vejen),
  misser man, falder man. Opsamling i luften: |Δx| < 1,15, |Δy| < 1,4 (`a.air`). De har samme lyssøjle som alle æbler (ejerens ønske), er lidt
  større (1,2), og mønter viser vejen. Positionerne regnes ud fra, at bolden tager et æble ca. `ISLE_TAKE` 1 m før midten – rør det ikke uden at køre autopilot-testen.
  Sværhedsgraden `d` = (baneindeks − 1)/6 (Isverdenen ≈ 0,17 … Frugt-cirkus/Psychedelic = 1) og farten v = 20 + 4d.
  **Skyerne må ALDRIG ligge foran øerne** (ejerens ønske – gerne ind imellem): kameraet er altid over øernes overflade (y = 0), så en
  sky, der rækker op over `CLOUD_TOP` (−1,2) inden for banens bredde, flyttes ned mellem øerne eller ned om klippen under en ø.
  Testet med sigtelinjer fra kameraet til øernes overflade (80 ture, telefon + desktop: 0 ramt). Gør det samme, hvis du tilføjer pynt heroppe.
  Præmien er ÉN stor diamant (`makeSkyDiamond`: brillantslebet, blå glød og gnister), der svæver MIDT på præmie-øen helt ude for
  enden (ejerens ønske; `ISLE_PRIZE_FROM_END` 8 m før kanten) – stenene før den tvinger én ud i siden, så man skal styre tilbage og TAGE den. Bagefter
  triller man ud over enden med et lidt længere fald (`fallEnd` 1,1 s), så "+1000" kan ses (`ISLE_TREASURE_PTS` 1000 point + `ISLE_TREASURE_COINS` 25 mønter, stort "+1000", mønter der
  springer ud, `sfxDiamond`). Diamanten EKSPLODERER, når man tager den (ejerens ønske, dec. 2026): `skyGemBurst()` – den svulmer et øjeblik og springer
  i 32 små diamanter (samme slibning, isblå/hvid/lyserød/lilla/mynte, lyser svagt i deres egen farve via `onBeforeCompile`, ÉT InstancedMesh =
  ét tegnekald, genbruges), der flyver ud, snurrer, falder og blinker væk og følger med fremad (`s.base`), så de ses, mens man ruller videre;
  hvidt glimt, en tynd chokbølge-ring mod kameraet, gnisterne skydes udad og glas-knas (`sfxGemShatter`). Test: sky-burst.mjs (sætter bolden lige før diamanten).
  **HELT GLAT (ejeren mærkede et hak, dec. 2026):** INGEN slow-motion og INTET kamera-ryst (det føltes som lag). De små diamanter og ringen laves med
  øerne (`skyShardsMake` i `buildIsles`), så `warmIsles` bygger deres shadere i menuen; de ligger usynligt i skala 0, og første billede i himlen
  (skyerne dækker) tegner dem én gang i normal størrelse foran kameraet (`skyShardsPrime`, tegnes straks over) – før blev materialet lavet i
  selve øjeblikket, man tog diamanten: et frys på 370–550 ms i test-grafikken. Lav aldrig nye materialer/shadere midt i spillet. Mål hak med
  sky-perf7.mjs (billedtider omkring diamanten, `NOWARM=1` = uden opvarmning i menuen; `GPU=1` = Macens grafikkort, men det er for hurtigt til at vise hak). Bagefter ender øen. Misser man et æble eller ruller ud over kanten, falder man ned gennem skyerne
  (`backToLevel()`) – i BEGGE tilfælde "droppes" man ned på vejen i banen lige efter, hvor man tog det episke æble (fase `'drop'`),
  LIGE NED I EN SLIM (ejerens ønske, så man starter langsomt – derfor behøves ingen tom vej): `skyLandingSlime()` lægger en slim midt
  på vejen, hvor bolden lander, og fjerner forhindringer og andre ting lige dér (bag skytæppet, så det ses ikke). Bolden falder lige ned
  i den og bliver slimet (`hitSlime()`): himlens fart (ca. 19–23 m/s) → ca. 9 m/s i `SLIME_TIME`, så tilbage til himlens fart, og derfra
  blødt op til farten fra før man fløj op (`skyBack`, `SKY_BACK_RATE` 2 m/s²). Kort beskyttelse efter landingen (`ISLE_GRACE`). Himlens mønter GEMMES med det samme (ejerens valg): når bonussen slutter,
  flyver de over i pungen (`lockInCoins(n)`) – også selv om man dør senere. Fremskridtsbjælken viser "🌌 SKY BONUS" og hvor langt man er.
  Eget nummer: `LEVEL_MUSIC.sky` (`playSky`, svævende rum-synth: Cmaj7–Am7–Fmaj7–G6, stjerne-klokker med ekko, stjerneskud);
  banens musik toner ud på vej op (`musicAway()`), og nummeret skifter i `scheduler()`. Egne lyde: `sfxEpicApple`, `sfxSkyArrive`,
  `sfxSkyFall`, `sfxSkyBonk`, `sfxDiamond`. Alt i himlen er smeltet sammen (ca. 55 tegnekald); øerne bygges bag skytæppet (ca. 10–20 ms).
- **Ingen almindeligt hop og ingen huller** – ejeren har prøvet det og valgt det fra. Kun æblet får bolden til at hoppe.
  (Undtagelse efter ejerens eget ønske: syrehullerne i Psykedelisk – farer, man styrer udenom.)
- **Point for æble, slim og stjerne** (ejerens ønske): `pickupPoints()` – æble +50, slim +30, stjerne +100 (`PICK_PTS`); tallet stiger op over
  bolden i tingens farve (`.cpApple`/`.cpSlime`/`.cpStar`, ét genbrugt element per slags – samme lette animation som mønternes).
- **Magi ved målstregen (ENKEL – ejerens ønske, det var "messy" med tekst oven i hinanden):** `levelMagic()` viser KUN ét stort guld
  "COMPLETED!" (`.lvDone`/`.ldTitle`, Luckiest Guy, samme look som Hall of fame-titlen, bogstaverne popper ind) med "+500" under (`.ldPts`)
  og én blød guldring bag. Titlen toner ud først, SÅ flyver "+500" op til scoren, som tæller op (`pendingBonus`). INGEN banner-tekst
  ("X COMPLETE!", "coins saved · +50 bonus …", "unlocked!"), ingen ★/✦-tegn og ingen stjerner, der flyver. `flushBonus()` i `gameOver()` sikrer, at alle point tæller, selv hvis man dør midt i animationen.
  Derudover en sejrs-fanfare (`sfxWin()`: dur-arpeggio op, holdt akkord, glimmer) og konfetti (`confettiBurst()`: 44 genbrugte
  `.paper`-stykker skudt op fra de nederste hjørner, baner udregnet med tyngde/luftmodstand, WAAPI med px-værdier).
  Konfettien bygges på forhånd i `start()` (idle) og startes over 4 frames – målstregens frame er i forvejen tung.
  `showBanner()` må ikke tvinge layout (`void offsetWidth`) – det kostede ~5 ms og gav et hak ved målstregen.
- **Tal i top-rammen** har fast bredde (`#score` min-width + tabular-nums, `#runCoins` min-width på desktop), så chips ikke hopper. På mobil vokser score-pillen med tallet (centreret), så den aldrig skubber noget.
- **Mønter giver point – flere, jo flere man samler:** +10 for de første 10 på turen, så +20, +30 … op til +50 (`COIN_POINTS`, `COIN_STEP`, `COIN_MAX_MULT`,
  `runCoinTotal` nulstilles kun ved en ny tur). To små tal dukker op over bolden, over hinanden: hvide point ("+20", øverst) og gyldne mønter
  (mønt + antal = samme tal som mønt-tælleren, nederst). **De skal føles LETTE:** de stiger med det samme hurtigt op og toner ud på ~½ s
  (`coinPop`/`rise`, `POP_MS`, `POP_RISE`, 4 genbrugte par), og tællerne giver ét lille hop per række mønter. Mønter i en række tæller bare
  teksten op – bevægelsen genstartes ALDRIG. Når mønterne stiger i værdi, står et lille "×2" ved pointene.
  Ejeren har prøvet og valgt fra: tal, der hopper og hænger over bolden, tal der samles/tæller op på stedet, zoom-pop mod skærmen og
  tal der svinger op i tællerne – alt det fik bolden til at føles, som om den bremsede. Ingen stor hvid/rød tekst midt i spillet.
  **Ydelse (ejeren mærkede hak, da tallene var CSS-animationer):** tallene animeres med Web Animations API (`el.animate`) og faste
  pixel-værdier – ALDRIG CSS-variabler i keyframes (Safari kan så ikke køre dem på grafikkortet), ingen `void el.offsetWidth` for at
  genstarte, ingen nye elementer per mønt (kun tekstnoden ændres), kun transform/opacity, og tællerne hopper med transform alene.
  Mønt-tælleren (`#runCoins`) bygges én gang; kun `#rcN` ændres. Mål med `coinlag.mjs`-tanken: layouts/style-genberegninger per mønt.
- **Mønterne** er guld med et ₿ (bitcoin-tegn, ejerens ønske – tegnet som figur i `coinFaceCanvas`, ikke skrift). `coinGeo`s UV'er er sat,
  så tegnet står lodret og IKKE spejlvendt fra begge sider, når mønten drejer. De små mønt-ikoner i interfacet (`.coin`) er stadig rent guld.
- **Mønter låses inde ved målstregen:** mønter man samler (`runCoins`) er IKKE gemt, før man gennemfører en bane
  (`levelComplete()` → `lockInCoins()`: mønterne flyver fra tælleren over i pungen). Dør man først, er de tabt.
  Der er INGEN punge på banen længere. Isverdenen har også en målstreg (`GOALS`), så mønter der kan gemmes.
  Pung-ikonet `WALLET_ICON` (SVG) bruges i interfacet – men aldrig i `showBanner()`s titel (gradient-tekst; brug ren tekst).
- **Rolig start på hver bane:** sværhedsgraden (`ls`/`diff` i `spawnSeg`) starter forfra på hver bane; de første ~80 m er
  bred, lige vej, og der er ingen forhindringer de første ~100 m. Farten nulstilles også (`slowDown`).
- **Bannertekst på skærmen:** vises aldrig efter død (`showBanner()` gør intet, når man ikke spiller, og `gameOver()` fjerner det med det samme). Kun for INVINCIBLE! (når stjernen bruges – KUN overskriften, ingen forklarende tekst under, ejerens ønske) og tips første gang – IKKE ved ankomsten til himmel-bonussen (ejeren fjernede "✨ SKY BONUS!"-overskriften, dec. 2026; fremskridtsbjælken viser stadig "🌌 SKY BONUS") – IKKE når stjernen samles op (der står kun ⭐ "STAR!") – IKKE ved målstregen (der står kun "COMPLETED!") – IKKE for æble eller slim.
- **Lyssøjler:** æble, slim og stjerne kan tages i HELE deres lyssøjle (op til `BEAM_TOP` over vejen), også midt i et hop.
  Søjlerne er lette og ret gennemsigtige (ejerens ønske): `appleBeamMat`/`walletBeamMat` (slim) 0,12, `starBeamMat` 0,14 (additiv).
  Søjlerne (`appleBeamGeo`, delt) har en stor, blød "candyfloss"-udtoning foroven (ejerens ønske – ingen hård kant): 9 m høj, lidt
  bredere foroven, lang hale og snoede bløde striber. Tonen sidder i formen som farve (materialerne har `vertexColors`, AdditiveBlending).
- **Slim (bremse):** grøn slim i en grøn lyssøjle (`makeSlime`). Kører man ind i den, bliver bolden slimet i `SLIME_TIME`
  sekunder: farten falder til under det halve, og bagefter kommer den hurtigt tilbage til den gamle fart (`slimeBack`).
  Lyden (`sfxSlime`): som en STOR VANDDRÅBE, der rammer vand – IKKE et slag (ejerens ønske, dec. 2026): lille sprødt plask, et hult
  "ploop", der glider hurtigt op (som `blip` i Underwater-musikken, som ejeren elsker), små dråber, der falder tilbage, og et kort vådt ekko.
  Derefter den boblende hale fra den ORIGINALE slimlyd (gurglende, vibrerende tone + små "blub" – dem kan ejeren lide), men UDEN den
  dybe dunk og støj-plasket (en tone, der falder fra 260 til 55 Hz = en kick-tromme = "et slag"), og gurglen toner blødt ind.
  Ejeren har prøvet (og valgt fra): våd/klistret, boblende og langsom "shlooop", et vådt støj-"squelch" (skarpt og rundt), et blødt "blup"
  og et vand-blub med den gamle dunk bagefter (lød stadig som et slag). Skift den ikke uden at ejeren beder om det.
  Sporet er et SNEGLESPOR (ejerens ønske): ét blankt, halvgennemsigtigt bånd, lige så bredt som bolden ved bolden og spidst i enden,
  ca. `TRAIL_LEN` m (1,9 m – ejeren bad om halvdelen af 3,8). Det SNOR sig og er KLATTET (bredden svulmer som perler) med en lys spiral-stribe hen over en hævet, blank ryg;
  mønstret hænger fast på vejen (`trailDist`). Trækker sig ind, når slimen er væk (`slimeTrail`, én Mesh, `TRAIL_ROWS`×5 punkter
  i faste buffere, `trailPath` med genbrugte punkter, `updateSlimeTrail`, `clearSlimeTrail` ved ny tur). Ikke længere eller tykkere.
- **Ingen shop (ejerens ønske, 12. dec. 2026):** shoppen (`#shopPanel`), kortets Shop-knap og menuens Shop-række er FJERNET – alt købes direkte i
  interfacet: bolde i Ball-menuens Styles, baner på kortet og forsiden. Pungen (`#walletPill`) står ALTID synligt øverst til højre – opdatér den kun
  via `showWallet()`. Køb giver `coinBurst()` (mønter springer ud fra knappen) og `sfxPurchase()`.
- **Banekortet** (`#grid.lvlMap` på kort-skærmen, ejerens ønske, dec. 2026 – afløste banefliserne): banerne er svævende 3D-øer i nattehimlen på en KARRUSEL, der drejer (se nedenfor).
  Hver ø er banen "opsummeret" som et lille tegneserie-diorama bygget af spillets EGNE modeller (vej, kanter og "lava" fra banen, og dens kendetegn:
  huse/biler, palmer/rumvæsen/UFO, snemand/bjerg, slik, pyramide/hummer, krabbe/vandmand, spøgelseshus/zombie, cirkustelt/karrusel, svampe/regnbue)
  og mønter på vejen. Øerne er færdige billeder (`map/<bane>.webp`, 512 px, ~20-27 KB, gennemsigtig baggrund) – de laves med
  `node .claude/skills/road-ball/scripts/map-bake.mjs` (opskrifterne står i `map-bake-hook.js`: `LOOK` = farver/materialer, `PROPS` = tingene; scriptet
  advarer, hvis noget rører billedets kant). Ændres en banes udseende meget, så bag dens ø igen. Intet 3D tegnes bag kortet (ydelse).
  **Karrusellen** (ejerens ønske, dec. 2026 – afløste stien i zigzag): øerne står på en usynlig ring, der drejer – INGEN prikker eller streg (ejeren
  fjernede den prikkede ring). Den valgte bane står STOR i midten lige under Hall of fame; naboerne er mindre, lidt højere og bagved (ude i kanten,
  klippet af skærmen), og længere ude toner de ud – kun den midterste viser navn og Buy. `layoutMap()` (ved ny bredde/højde) sætter `--n` = den
  midterste øs størrelse – den FYLDER skærmhøjden ud (ejerens ønske, dec. 2026): hele pladsen under Hall of fame-knappen ned til 22 px fra bunden
  (karrusellen er `.8N + 108` høj – Buy-pillen slutter ved ca. `.8N + 104`), øens tegning (ca. 72 % af billedet) holder mindst 20 px fra siderne,
  højst 560 px, mindst 150 px; skrå telefon: der rulles, og karrusellen fylder skærmhøjden, når den er rullet frem (16 px luft). På en smal skærm står
  naboerne tættere på (`step` = min(.78N, halv bredde + .218N − 44)), så de stadig titter ca. 44 px ind fra kanten. Øernes billeder er 1024 px
  (`map-bake.mjs`, `SIZE`), så den store ø er skarp. `placeMap()` flytter øerne efter `mapPos`
  (banen i midten, et kommatal mens den drejer; vinkel `MAP_A` = 40° mellem øerne) – KUN transform/opacity. Kortet starter fra toppen
  (`body.mapOpen #overlayInner { justify-content: flex-start }`), og karrusellen går fra kant til kant (`overflow: hidden`).
  **Drej den:** stryg/træk til siden (følger fingeren/musen, et hurtigt svirp drejer et par øer videre, i enderne giver den kun lidt efter), tryk på en
  nabo-ø, pilene ‹ › ud for navnet (kun med mus/trackpad, `#mapPrev`/`#mapNext`, skjules i enderne) eller piletasterne. **1. tryk på en ø drejer den ind
  i midten, 2. tryk (på den midterste) åbner den** (ejerens ønske): åben bane → forsiden med banen, låst bane → ryster (`nope` – på billedet og navnet,
  ikke på selve øen, som karrusellen flytter), bane til salg → KØBES med det samme (ejerens ønske, dec. 2026 – også et tryk på dens Buy-pille; `mapBuy()`: mønterne flyver,
  låsen forsvinder, nålen hopper derover, og "🎉 X unlocked!" står et øjeblik under navnet; mangler der mønter, ryster øen, og pillen siger hvor mange – `mapSay()`). Drejer karrusellen hen til en åben bane, bliver den
  valgt MED DET SAMME (`roadball-level`, guld-navnet – i `mapGo()`); en låst bane kan stå i midten uden at blive valgt. Når kortet vises, står den valgte bane i
  midten (`mapCenter()`); kommer man tilbage fra en bane, og skærmen er for lav, rulles karrusellen frem. Et træk er aldrig et tryk.
  Under den midterste ø står navnet i en mørk pille (guld for den valgte bane) og evt. Buy-pillen (`.sub`). Spillerens avatar står som en hoppende nål
  (`#mapPin`, lærred `#mapAvatar`, står stille – `AV.draw`) over den valgte bane – i SAMME drejende regnbue-ring som forsidens avatar (`.avRing` inde i nålen, ejerens ønske; ringen 4 px som forsiden på en liggende telefon). Nålen er sit EGET element i karrusellen (ikke inde i øen):
  `placeMap()` flytter den med `translate`/`scale` efter `pinPos` (dens bane, et kommatal), så den følger sin ø – og når en ny bane vælges, HOPPER den
  over til den, mens ringen drejer (ejerens ønske – den må ikke bare springe; `pinHop`). Hoppe-animationen `pinBob` bruger `transform`, så de ikke
  slås. Står en låst bane i midten, bliver nålen på den valgte bane ude i siden.
  **Musikken** (ejerens ønske, dec. 2026): banen i midten af karrusellen – og banen på forsiden, når man stryger – spiller sin musik MED DET SAMME
  (`pickMusic()` → `musicPick` → `snapMusic(true)`), også en låst bane (man kan høre den). Skiftet er hurtigt, men IKKE et hårdt klip (ejerens ønske):
  `swapMusic()` – det gamle nummer bliver mørkt (lowpass lukker ned) og toner ud på ~0,4 s, det nye starter med det samme og åbner sig fra mørk til fuld
  lyd på ~0,3 s – og en blød sus (`sfxSwoosh(dir)`, lydeffekt-bussen) glider forbi fra den side, den nye bane kommer fra. Start/Restart klipper stadig
  hårdt (`cutMusic()`). Hver musikbus kan have et filter bagefter (`master._tail`), og gemte ekko-effekter skal laves igen, når `master` skiftes
  (`panEchoOut`/`skyEchoOut !== master`) – ellers forsvinder ekkoet. `start()` nulstiller
  `musicPick`, så under spil følger musikken altid banen, man ruller på (`musicWant()`).
  Stadig: KUN banens navn, Buy-knappen og låsen (ALDRIG "Level N" eller "Finish …"; hvad der skal til, står i `title`/hints). Knapperne hedder stadig
  `lvlCity` … `lvlPsych`. Test: et tryk på en ø, der ikke står i midten, åbner IKKE forsiden – tryk to gange.
  **Knappen under logoet** (ejerens ønske, dec. 2026): Hall of fame – en rektangulær 2D-knap (`.mapBtn` i `#mapBtns`) i HELE rækkens bredde
  (før delte den rækken med Shop, som er fjernet – ejerens ønske 12. dec. 2026: samme højde, IKKE højere). Rækken er præcis lige så bred som logoets vej
  (`#logoBox` er lige så bred som logoet; rækken er `width: 0; min-width: calc(100% + 16px)`, ét felt `1fr`; `#logoBox` er `display: contents` på andre skærme).
  Højden er `--bh` (128 px desktop – så karrusellen kan ses uden at rulle, 118 mobil, 108 under 380 px, 96 på skrå telefon).
  INGEN kant eller farvet glød om knappen – heller ikke om kortets "☰ Menu" (`#mapMenu`, samme stil som Back-knapperne) (ejerens ønske).
  **Hall of fame** (`#mapFame`, lilla baggrund): guld-titel og et 2D-podie 2 · 1 · 3 (`.podium`/`.step`: sølv, guld, bronze med tallet i Luckiest Guy) med de 3
  bedste spilleres avatarer SMÅ og STILLE (`AV.draw`, 96 px) oven på trinene – `showHallOfFame()` fylder `.famers i` i rækkefølgen 1., 2., 3. (1. plads er
  først i DOM'en; CSS `order` sætter den i midten). De gamle 3D-øer til shop/fame er fjernet (opskrifterne `SPECIAL` i `map-bake-hook.js` kan stadig bage dem).
- **Menuens rækker:** Nye menupunkter er rækker i `#menuList`
  (INGEN overskrifter i listen længere – "Your stuff" og "Music & sound" er fjernet efter ejerens ønske; rækkerne: Avatar, Ball style, Music,
  Own music, Sound, Danger zone – der er ingen shop), og nye undermenuer er `.panel` med en `.backBtn` – registrér dem i `openPanel()`. Escape går også tilbage, og et klik/tryk
  på baggrunden uden for en åben undermenu er det samme som Back (både store og små skærme; tryk-ned OG slip skal ske på baggrunden).
- **Boldene:** de gamle, runde mønster-bolde (Stripes, Dots, Checkers, Solid, Rainbow, Galaxy og 💎 Pure) er FJERNET (ejerens ønske, 12. dec. 2026) – kun de
  organiske bolde er tilbage. ÉN gang (`roadball-balls-v2`) fik spillerne de mønter tilbage, de havde betalt for noget, der blev fjernet eller gratis
  (Dots 50, Checkers 100, Rainbow 250, Galaxy 500, Glow 300, Galaxy Goo 1.200), og ejede man 💎 Pure, fik man Mystic Opal i stedet. `PATTERNS` er nu kun en
  flad nødfarve per organisk bold (`ballMat`/`tc` bruges kun som nødløsning); `ballStyle.c1/c2/size` gemmes stadig, men bruges ikke.
  **Standardbolden er Galaxy Goo MED glød** (`DEFAULT_BALL`, ejerens ønske 12. dec. 2026 – gratis, alle ejer den, ligesom Toxic Slime). Spillere, der
  aldrig havde ændret deres bold (Toxic Slime uden glød, eller de gamle gule/røde striber), fik Galaxy Goo med glød ÉN gang (`roadball-goo-default`).
  **Sjælden bold (ejerens ønske):** Mystic Opal (`Opal`, `rare: true` i `ORG`) til 10.000 mønter – afløste 💎 Pure. En sort opal: mørkeblåt glas med opalens
  lysende "ild" (regnbuepletter, der glider og blinker), funklende glimt, `iridescence` (regnbuehinde) og svag guldglød i kanten (valgt frem for en hvid
  perlemor-opal, som lignede krymmel). Sjældne bolde står i `RARE` (fra `ORG[k].rare`) og får et gyldent kort med "💎 RARE"-mærke. Priser vises med
  tusindtalsskilletegn (`fmtN`).
  **Organiske bolde (ejerens ønske, 11. dec. 2026):** 8 bløde, levende bolde, der bobler og vrikker – `organic.js` (ES-modul, importeres
  som `./organic.js?v=N` – tæl N op ved ændringer): Galaxy Goo (`GalaxyGoo`, GRATIS og STANDARDBOLDEN med glød), Toxic Slime (`Slime`, GRATIS),
  Gummy Jelly (`Jelly`, 500), Living Cell (`Cell`, 600), Molten Lava (`Lava`, 750), Plasma Core (`Plasma`, 900), Liquid Metal (`Metal`, 1.500),
  Mystic Opal (`Opal`, 10.000, sjælden). `ORG` (navn, pris, flad nødfarve, glødens farve, evt. `rare`) føder `PRICES`, `LABELS`, `RARE`, `PATTERNS` og
  Ball-menuens kort (`STYLE_KEYS` – kortene kommer af sig selv). Bolden bøjes på grafikkortet (3D-støj i vertex-shaderen, normaler ved små skridt) og
  farves per style i ÉN `sPrep()` per pixel (`MeshPhysicalMaterial` + `onBeforeCompile`, spejler `orgEnv()` = en PMREM-nattehimmel, laves
  én gang). I spillet: `orgSkin()` skifter `ball.geometry` (`orgBallGeo` 96×72) og `skinMat`; loop'et bruger `skinMat` – men STJERNEN er
  uændret (ejerens ønske: under stjernen er bolden den sædvanlige regnbuebold, også for de organiske). `sfxLand` sparker en fjeder (`orgJ`) →
  overfladen ryster (`uJig`) og bolden klemmes lidt (`orgSquash`, bunden bliver på vejen; kun visuelt). Shaderen bygges i forvejen:
  `warmGlobals` (ved start), `orgSkin(true)` med `compileAsync` (når man vælger/køber en), og `warmIsles` + `orgSkin` bygger den også med
  himlens lys (`isleScene`) – ellers hakker det, når man kommer op i himlen. Logoet og "Style your ball" tegnes LEVENDE i et lille ekstra
  WebGL-lærred (`orgView`, laves først, når det skal bruges) og kopieres ind i `#mlBall`/`#preview`: logoets CSS-drejning og `.mlShade`
  er slået fra for en organisk bold (`.orgBall`), den ruller i 3D i logoets egen løkke (kun mens logoet kan ses), forhåndsvisningen kun
  mens menuen/panelet er åbent; "reducér bevægelse" = stillbilleder. Ball-kortenes/menuens/introens billeder er færdige billeder
  (`balls/<navn>.webp`, 256 px, lavet med organic.js, kamera 5,4) – lav dem igen, hvis en style ændres eller kommer til. Glow gløder i boldens egen
  farve (`glowCol()`; `orgViewDraw` bruger den tegnede bolds glød, så soklen også kan vise en låst bold rigtigt).
  **Formen (ejerens valg, 11. dec. 2026 – "D · Extra lopsided blob" ud af 4 eksempler):** FÅ, STORE, skæve buler, der langsomt ændrer
  sig – fælles `lump()` i organic.js (lav frekvens, radius ca. ±18 %); hver style lægger kun lidt af sin egen overflade ovenpå (Lavas
  revner, Metals krusninger, Slimes dryp). Ikke tilbage til de mange små vorter (ejeren valgte dem fra). Fordi bolden er så skæv, flyttes
  den i shaderen, så punktet nederst rører jorden (`uGround`/`uDown`, `orgSetDown()` hvert billede med boldens rotation) – den synker
  ikke ned i vejen, men vipper op og ned, mens den ruller. Logoet står også på sin vej (`orgViewDraw(..., ground = true)`, kameraet lidt
  højere/længere væk), forhåndsvisningen svæver i midten (kamera 5,3), kort-billederne laves med kamera 5,4 – så bulerne ikke klippes.
  Målt: 60 fps på GPU for alle styles; på swiftshader næsten som en mønster-bold (19,8 mod 19,5 ms), ingen nye hak.
- **Undermenuernes fælles udseende** (ejerens ønske – Avatar og Ball style er "pimpet" med det samme som World Scores):
  overskrift med en glødende "scene" øverst og en satellit i kredsløb (`.pHead`, `.pStage`, `.pOrbit`; Avatar = avataren i en neon-pink
  ring, Ball style = bolden på en varm glødende sokkel), lille tekst + stor gradient-titel ("YOUR / AVATAR"; Ball-menuen KUN stor "BALL"). INGEN
  "Drag to spin"-pille i Ball style (ejeren valgte den fra – `.pTag` er fjernet); guld-afsnitsoverskrifter med guldstreger i siderne (`.secHead`) og
  skillelinjer (`hr.mDiv.pDiv`) mellem afsnittene; piller som knapper, hvor den valgte er guld (som Buy-knapperne); neon-knap
  (`.fancyBtn`, fx Randomize) og guld-knap (`.goldBtn`). Avatarens guld-overskrift over mulighederne
  viser den valgte kategori (`#avSecName`), og den valgte fane scrolles til midten. Nye undermenuer skal have samme stil.
- **Ball style på telefonen** (ejerens ønske: man skal kunne SE bolden, mens man vælger): panelet er højst skærmens højde, bolden + titlen
  står fast øverst (`.stHead`), og kun valgene (`.stBody`) scroller under den. Styles er ÉN række,
  der ruller sidelæns som avatarens faner (det valgte scrolles til midten, når panelet åbnes). På langs: bolden til venstre, valgene til højre.
  Desktop er uændret (alt synligt, siden scroller).
- **Avatar** (`avatar.js`): én kode-karakter per kategori i `FIELDS`. Tilføj kun nye kategorier/muligheder
  til **sidst**, ellers ændres gamle avatarer. Spillere kan ikke skrive tekst – kun vælge.
  Avatarer har **ingen navne** – online-listen viser kun placering, avatar, score og "YOU".
- **Levende avatarer (ejerens ønske):** `AV.animate(canvas, avatar, mode)` i `avatar.js` tegner avataren igen og igen: kroppen trækker
  vejret, hovedet vipper, øjnene blinker og kigger af og til til siden (stjerne-/hjerteøjne pulserer), og MUNDEN lever (ejerens ønske):
  den siger af og til noget (2 lyde, latter-munden "ha-ha-ha" = 3), "Oh!" pulserer, tungen vipper, i Hall of fame siger den noget glad
  i hoppene, og på dødsskærmen slingrer munden. **MUNDEN FØLGER LYDEN (ejerens ønske):** den åbner sig præcis så meget, som der lyder
  lige nu, og står lukket i pauserne. `sfxMouth()` vælger klippene, spiller dem og giver et SPOR tilbage til avatar.js
  (`{ fps, end, parts: [{ at, len, rate, env, open }] }`); `trackOpen()` læser klippets lydstyrke-kurve (`MOUTH_ENV`, 40 billeder/s,
  regnet ud fra `sfx/mouth-voices.wav` – regn den ud igen, hvis et klip skiftes) i klippets egen tid (hurtigere ved højere tone), og
  `e.mo` glatter den blødt (åbner hurtigt, lukker lidt langsommere), så munden ikke flimrer. `MOUTH_OPEN` = hvor meget munden højst
  åbner sig per klip (nynnen "hm" = næsten lukket, "ooh"/"aww"/"hah" = helt åben). Munden venter på højttalerens forsinkelse
  (`outputLatency`). Uden spillets lyd (fx en gammel index.html) falder avatar.js tilbage til rolige sin²-åbninger (`sineTrack`). Tungen ca. hvert 3. s.
  En åben mund er ÉN SOLID SORT form (ejerens ønske – ingen mørkerød overlay-halvmåne): smil/sur/hugtænder folder stregen ud til en sort
  mund (hugtænderne hænger fra overlæben), flad/smirk bliver en tykkere sort streg, grinets tænder vokser ikke. Latter beholder sine farver.
  Mund-lyde (ejerens ønske): RIGTIGE korte menneskestemmer – mumlen, "hm", "uuh", "ooh", "heh", "aww", "grrr" – som ejeren selv har
  valgt (CC0 fra Freesound, kilder i README). Syntetiske stemmer "gav ikke mening" for ejeren – lav dem ikke igen. Myinstants-lyde må
  IKKE bruges (ingen licens, ofte fra tv/spil). De 12 klip ligger i ÉN fil `sfx/mouth-voices.wav` (`MOUTH_CLIP` = start/længde/
  stærkeste sted), hentes sammen med stjernens "yeah" (`STAR_VOICES.mouth`). Klippene er fordelt på mund-typerne i `MOUTH_POOL`
  (flad = hmm/uuh/huh, smirk = heh, oh = ooh, sur = aww, hugtænder = grr, smil = hm …); samme mund siger aldrig samme klip to gange
  i træk, og tonehøjden varierer lidt hver gang (avatarens stemme `voiceOf` 0,9–1,12 × mund-type × glad/svimmel × lille tilfældig
  forskel, holdt inden for 0,85–1,3 – aldrig "Mickey Mouse"; lange klip klippes blødt af ved `MOUTH_MAX` 1,3 s). Dødsskærmen (ejerens ønske):
  det FØRSTE, avataren siger efter hver død, er altid "uuuh" (lyd nr. 2 af de 12, `DEATH_FIRST = 'uuh'` – ejeren valgte den frem for "ooh")
  uanset mund-type (`deathFirst` sættes i `showDeathScreen()` og bruges op af det første klip); derefter vælges klippene som normalt. Avatarerne taler
  PÅ SKIFT: `speak()` i avatar.js giver ordet til én synlig avatar ad gangen (sporets slutning + 0,9 s pause); de andre venter med
  lukket mund (i Hall of fame hopper de så med lukket mund). Munden må aldrig åbne sig uden om `speak()`/sporet, ellers kommer der
  en åbning uden lyd. En avatar taler KUN, når den rent faktisk ses (ejerens ønske – Hall of fame-introens avatarer sagde noget,
  før de var faldet ned på podiet): `shown()` kræver, at den samlede gennemsigtighed op gennem siden er mindst 0,9 (IntersectionObserver
  ser ikke opacity). Avatarer, der toner/falder ind, siger derfor først noget, når de er fremme. ALLE tre på Hall of fame-podiet
  siger noget – men kun ÉN lyd hver, i takt med sekvensen (ejerens ønske): podiets avatarer laves med `AV.animate(..., 'happy', { talk: false })`
  (ingen glade hop-lyde eller snak af sig selv), og `toFame()` kæder stemmerne: de begynder først EFTER vinderens lange tone, lige når
  den slipper (`FAME_VOICE_FROM` = 5,4 s efter start; ejerens ønske) – altid 3'er → 2'er → vinder, og først når den forrige er færdig
  + `FAME_VOICE_GAP` (0,25 s); 3'eren og 2'eren et kort udbrud
  (`AV.say(cv, 1, { prompt, short })` giver et løfte, der opfyldes, når lyden er slut; `prompt` = venter ikke den ekstra tur-pause,
  `short` = munden vælger et kort klip, ellers sit korteste). Kan en avatar ikke nå at sige noget inden 4 s, tier den helt. Lyden STOPPER med det samme,
  når avataren ikke vises længere (panel lukket, scrollet væk, spillet starter): avatar.js `hush()` → `AV.onHush` → `hushMouth()`.
  Hall of fame-introen: avatarerne på podiet tier i SAMME øjeblik, som den begynder at tone ud i sort (ejerens ønske) –
  `finishIntro()` kalder `AV.silence(canvas)`: stemmen stopper, munden åbner sig ikke mere, men de bevæger sig ellers videre.
  IKKE for høje (ejerens ønske): klippene er udjævnet (også målt gennem et "telefon-filter", highpass 400 Hz), og `MOUTH_LEVEL`
  lægger dem 1–4 dB under den gamle mønt-lyd (omtrent som den nye, dæmpede mønt-lyd). Mål igen, hvis et klip skiftes. Kun fra synlige avatarer, følger mute/lydstyrke; lyd kræver,
  at man har trykket én gang (browserens regel).
  **Gemt til senere (ejerens ønske):** `sfx/funny-kids-yeah.wav` (børn råber "yeah!", phantastonia, CC0) – ejeren kunne lide den
  til Hall of fame-hoppet, men vil bruge den senere i banerne. Den bruges ikke endnu; spørg ejeren, hvor den skal ind. Modes: `'idle'` (World Scores,
  den store avatar i avatar-menuen `#bigAvatar`), `'happy'` (små glade hop: Hall of fame i introen og på Hall of fame-skærmen), `'dizzy'` (hovedet
  slingrer: dødsskærmen `#dAvatar`). IKKE på valg-knapperne i avatar-menuen (`#avOptions` – de skal stå stille, ejerens ønske) og ikke
  de små i menu-knappen/top-rammen. Ydelse: kun synlige lærreder tegnes (IntersectionObserver), max 30 fps, løkken hviler, når intet
  er synligt; under spil animeres intet (`AV.liveOnScreen()` = 0). "Reducér bevægelse" = kun blink.
  Når `avatar.js` ændres: tæl `?v=` op i `<script src="avatar.js?v=…">`, ellers kan browseren bruge en gammel kopi.
  Ens egen avatar tegnes flere steder (`menuAvatar`, `bigAvatar`, `hudAvatar`, `dAvatar` på dødsskærmen) – alle gentegnes i `saveAvatar()`,
  så et nyt sted, der viser avataren, skal med dér (ellers står den gamle, når man kommer tilbage fra menuen).
- **Online leaderboard:** Supabase (`SUPABASE_URL`/`SUPABASE_KEY` i `index.html`, den offentlige publishable key).
  Scores sendes med `rpc/submit_score_v2` (spiller-id + score + avatar). SQL ligger i `supabase/`.
  Databaseændringer skal ejeren selv køre i Supabase SQL Editor – skriv en ny `.sql`-fil og forklar trinnene.
  **Tests må ALDRIG sende til den rigtige online-liste:** hver testside skal besvare alle `/rest/v1/`-kald selv (screenshot.ps1 gør det
  i testkopien; Playwright: `page.route`). En test uden det sendte engang 29 falske scores (se `supabase/cleanup-test-scores.sql`).
  Avataren sendes med det samme, når spilleren ændrer den (`avatarChanged()` → `submit_score_v2` med `best`, serveren beholder den
  højeste score), og ens egen række i listerne tegnes altid med den nuværende avatar.
  Brug aldrig/bed aldrig om service_role- eller secret-nøglen.
- **Sikkerhed:** Tekst fra databasen indsættes altid med `textContent`, aldrig `innerHTML`.

## Deling af linket (forhåndsvisning)

`<head>` har Open Graph/Twitter-tags, så linket viser et billede i SMS, iMessage, WhatsApp, Messenger, Discord osv.
`og-image-2.jpg` (1200×630, under ~300 KB) er "Cosmic" (ejerens valg blandt fire stjernenat-forslag): farverig rumtåge med stjerner og
stjerneskud, logoet øverst, bolden som en planet med en gylden ring i midten, en lille ringplanet i hjørnet og "9 WORLDS · ROLL · DODGE · COLLECT".
Det er tegnet i en HTML-side (canvas: stjerner, tåge, ringen foran/bag bolden) med logoet og spillets egen kugle-tegning som billeder.
Logo og bold står i den midterste firkant, fordi WhatsApp beskærer til kvadrat. (Det gamle `og-image.jpg` med fire baner er fjernet.) Ikoner: `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `favicon-32.png`.
`og:image` skal være en fuld URL. Tjenesterne gemmer forhåndsvisninger længe – ved et nyt billede: giv filen et nyt navn (fx `og-image-2.jpg`).

## Udgivelse

Commit med en dansk besked, push til `main`, og vent på at GitHub Pages er bygget:

```powershell
& "C:\Program Files\GitHub CLI\gh.exe" api repos/bob1485/road-ball/pages/builds/latest --jq .status
```

Tjek derefter at https://roadball.online/ indeholder ændringen.
