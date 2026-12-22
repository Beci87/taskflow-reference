# Követelményspecifikáció – TaskFlow

## 1. Stakeholder- és szerepkörtérkép

| Szerepkör / Stakeholder | Típus | Fő cél | Fontos kockázat / igény |
| :--- | :--- | :--- | :--- |
| **Projekt tag** | Tényleges végfelhasználó | Saját feladatok kezelése, státusz frissítése és megjegyzések írása. | Bonyolult vagy lassú kezelőfelület esetén a csapat nem fogja naprakészen tartani az állapotokat. |
| **Projekt owner / admin** | Tényleges végfelhasználó | Átlátás a projekten, feladatok kiosztása, prioritások és határidők kezelése. | Jogosultsági hibák vagy hiányos státuszfrissítések miatt torzulhat a projekt valós állapota. |
| **Oktató / reviewer** | Támogató stakeholder | Követelmények, dokumentáció és a fejlesztési munkafolyamat minőségének ellenőrzése. | Átláthatatlan dokumentáció vagy hiányos nyomonkövethetőség esetén nehéz az értékelés. |
| **Üzemeltető / fejlesztő** | Támogató stakeholder | A rendszer karbantartható felépítése, tesztelhetősége és biztonságos futtatása. | Nem egyértelmű hibakezelés, naplózás hiánya vagy titkos adatok (secrets) véletlen kiszivárgása. |

## 2. Scope rögzítése

### In scope (Féléves vállalások)
1. Projektek és a hozzájuk tartozó feladatok (Taskok) átlátható listázása.
2. Új feladatok létrehozása címmel, leírással és prioritással.
3. Feladatok státuszának módosítása a munkafolyamat szerint (Backlog, In Progress, Review, Done).
4. Feladatok hozzárendelése felelős csapattagokhoz.
5. Címkék (labels) és szűrési lehetőségek használata a gyors kereshetőségért.
6. Szöveges megjegyzések (kommentek) írása a feladatok kontextusában.

### Out of scope (Féléven kívüli elemek és indoklásuk)
- **Natív mobilalkalmazás fejlesztése:** A reszponzív webes felület minden eszközön elérhető, külön iOS/Android kliens fejlesztése meghaladná a féléves keretet.
- **Valós idejű (WebSocket alapú) élő chat és értesítések:** A feladatok alatti kommentelés lefedi az aszinkron kommunikációt, a valós idejű infrastruktúra kiépítése túl nagy technikai komplexitást hozna.
- **Külső naptár- és e-mail-integrációk:** A harmadik féltől származó API-k bekötése és tesztelése elvonná a fókuszt az alapvető feladatkezelési funkcióktól.
- **Vállalati szintű jogosultságkezelés (SSO / LDAP):** A projekt alapértékéhez elegendő az egyszerű projekt- és szerepkör-alapú hozzáférés-kezelés.

## 3. Funkcionális követelmények (Functional Requirements)

- **FR-01 – Projektek és feladatok megtekintése:** A bejelentkezett felhasználó képes a saját projektjeinek és az azokhoz tartozó feladatoknak (Taskoknak) a listázására és részletes megtekintésére.
- **FR-02 – Feladat létrehozása:** A felhasználó képes új feladatot létrehozni kötelező cím, opcionális leírás, prioritás (`High`, `Medium`, `Low`) és határidő megadásával.
- **FR-03 – Feladat módosítása és törlése:** A felhasználó képes meglévő feladatok adatait szerkeszteni, illetve a jogosultsági szabályoknak megfelelően törölni.
- **FR-04 – Státuszkezelés:** A felhasználó képes a feladat állapotát módosítani a definiált munkafolyamat lépései között (`Backlog`, `In Progress`, `Review`, `Done`).
- **FR-05 – Felelős hozzárendelése:** A felhasználó képes egy feladathoz felelős projekt tagot rendelni vagy a felelőst módosítani.
- **FR-06 – Megjegyzések (kommentek) kezelése:** A projekt tagjai szöveges megjegyzéseket fűzhetnek a feladatokhoz a munkavégzés kontextusában.
- **FR-07 – Szűrés és keresés:** A rendszer lehetővé teszi a feladatok szűrését státusz, felelős, prioritás vagy címke alapján.
- **FR-08 – Projekt tagok és szerepkörök kezelése:** A projekt adminisztrátora új tagokat adhat a projekthez, eltávolíthatja őket, és beállíthatja a szerepkörüket.

## 4. Nem-funkcionális követelmények (Non-Functional Requirements)

- **NFR-01 – Válaszidő (Teljesítmény):** Az alapvető lekérdezések (pl. feladatlista betöltése 200 tételig) 95%-ban **500 ms** alatti válaszidővel teljesülnek normál terhelés mellett *(TODO: végleges küszöbérték pontosítása az architektúra kiválasztása után)*.
- **NFR-02 – Hitelesítés és jogosultságkezelés (Biztonság):** Minden védett végpont csak érvényes munkamenettel vagy tokennel érhető el; jogosulatlan hozzáférés esetén a rendszer HTTP 401/403 hibakóddal utasítja el a kérést.
- **NFR-03 – Adatvédelem és titkok kezelése (Biztonság):** Jelszavak kizárólag biztonságos kriptográfiai hash formájában tárolhatók, és egyetlen környezeti kulcs sem kerülhet be a verziókezelőbe.
- **NFR-04 – Használhatóság és tanulhatóság (Usability):** Egy új felhasználó külön betanítás nélkül, legfeljebb **3 kattintással** és **30 másodpercen** belül képes létrehozni egy új feladatot a projekt nézetből.
- **NFR-05 – Karbantarthatóság és tesztelhetőség:** Az üzleti logika fő útvonalai automatizált egység- és integrációs tesztekkel fedettek, minimum **70%-os** kódlefedettség (code coverage) mellett.
- **NFR-06 – Megfigyelhetőség (Observability):** Minden kritikus állapotváltozás és szerveroldali hiba strukturált naplóbejegyzést generál időbélyeggel, felhasználói azonosítóval és hibakóddal.

## 5. Üzleti szabályok (Business Rules)

- **BR-01 – Státuszátmeneti szabályok:** Egy feladat csak érvényes állapotok (`Backlog`, `In Progress`, `Review`, `Done`) között mozoghat. A `Done` állapotba helyezéshez kötelező, hogy a feladatnak legyen legalább címe és kijelölt felelőse.
- **BR-02 – Jogosultsági korlátok:** Projekt tagokat hozzáadni, eltávolítani, illetve a projektet törölni kizárólag **Projekt owner / admin** szerepkörrel lehet. Normál **Projekt tag** csak a projekt feladatainak tartalmát és státuszát módosíthatja.
- **BR-03 – Kötelező mezők:** Új feladat létrehozásakor a cím (`title`) nem lehet üres, és hossza **3 és 120 karakter** között kell legyen.

## 6. INVEST Review és Story Splitting

### 6.1 Három kiválasztott user story INVEST-értékelése

| Story | I (Independent) | N (Negotiable) | V (Valuable) | E (Estimable) | S (Small) | T (Testable) | Megjegyzés / Teendő |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **#4 Új feladat létrehozása** | Igen | Igen | Igen | Igen | Igen | Igen | Jól körülhatárolt, egy lépésben megvalósítható és tesztelhető. |
| **#5 Feladat státuszának módosítása** | Részben (függ a #4-től) | Igen | Igen | Igen | Igen | Igen | Elfogadható függőség; az állapotátmenetek egyértelműen tesztelhetők. |
| **#10 Feladat szerkesztése és törlése** | Igen | Igen | Igen | Részben | **Nem (túl nagy)** | Igen | Két külön műveletet és eltérő jogosultsági/megerősítési logikát tartalmaz -> **bontásra szorul**. |

### 6.2 Dokumentált Story Split (`Feladat szerkesztése és törlése`)
- **Eredeti túl nagy story:** *Mint projekt tag vagy admin, szeretném módosítani egy meglévő feladat adatait vagy törölni a felesleges tételeket, hogy a backlog mindig pontos és naprakész maradjon.*
- **Bontási pont és indoklás:** A bontást **műveleti / üzleti szabály (CRUD) alapon** végeztük el, nem technikai rétegek mentén. A szerkesztés gyakori, alacsony kockázatú művelet, míg a törlés visszafordíthatatlan adatvesztéssel járhat és megerősítést / szigorúbb jogosultsági ellenőrzést igényel.
- **Létrehozott kisebb story-k:**
  1. **Feladat adatainak szerkesztése:** *Mint projekt tag, szeretném módosítani egy meglévő feladat címét, leírását, prioritását vagy határidejét, hogy a feladat adatai naprakészek maradjanak.*
  2. **Feladat törlése:** *Mint projekt owner vagy a feladat létrehozója, szeretném megerősítés után törölni a tévesen rögzített vagy felesleges feladatot, hogy a backlog tiszta maradjon.*

## 7. Backlog priorizálás és Top 3 sorrend indoklása

1. **#3 Feladatok listázása (`High`):** Alapvető függőség és elsődleges üzleti érték, mert enélkül a felhasználó egyetlen későbbi funkció (létrehozás, módosítás) eredményét sem tudja vizuálisan ellenőrizni a felületen.
2. **#4 Új feladat létrehozása (`High`):** Közvetlenül a listázásra épülő kritikus alapfunkció, amely nélkül a rendszer nem tölthető fel valódi adatokkal és a további életciklus-műveletek sem tesztelhetők.
3. **#5 Feladat státuszának módosítása (`High`):** A feladatkezelő rendszer legfőbb munkafolyamat-értékét adja, amely kis fejlesztési kockázattal épül rá a már meglévő listázási és létrehozási funkciókra.

## 8. Backlog Refinement – Következő heti munkacsomag (Top 4 story)

A következő fejlesztési ciklusra kiválasztott, „Ready for Development” állapotba finomított 4 legfontosabb user story:

1. **#3 Feladatok listázása**
   - **Cél és AC:** Világos user story és ellenőrzőlistás acceptance criteria rögzítve.
   - **Ismert függőség:** Nincs (ez az alapnézet, erre épül a többi funkció).
   - **Nyitott stakeholder-kérdés:** *\[STAKEHOLDER DÖNTÉS SZÜKSÉGES\]* Alapértelmezetten milyen rendezési sorrendben (pl. létrehozás dátuma vagy prioritás szerint) jelenjenek meg a feladatok?

2. **#4 Új feladat létrehozása**
   - **Cél és AC:** Világos user story és Given–When–Then acceptance criteria rögzítve.
   - **Ismert függőség:** Függ a `#3 Feladatok listázása` nézettől és a `#9 Technológiai stack` adatmodell-döntéstől.
   - **Nyitott stakeholder-kérdés:** *\[STAKEHOLDER DÖNTÉS SZÜKSÉGES\]* Lehet-e múltbeli határidőt megadni új feladat rögzítésekor?

3. **#5 Feladat státuszának módosítása**
   - **Cél és AC:** Világos user story és Given–When–Then acceptance criteria rögzítve.
   - **Ismert függőség:** Függ a `#4 Új feladat létrehozása` és a `#6 Feladat felelősének beállítása` funkcióktól (`BR-01` szabály miatt).
   - **Nyitott stakeholder-kérdés:** Visszaléphet-e egy `Done` státuszú feladat `In Progress` állapotba, vagy csak újranyitással?

4. **#6 Feladat felelősének beállítása**
   - **Cél és AC:** Világos user story és ellenőrzőlistás acceptance criteria rögzítve.
   - **Ismert függőség:** Függ a projekt taglista rendelkezésre állásától.
   - **Nyitott stakeholder-kérdés:** Nincs nyitott kérdés, a követelmény egyértelmű.

## 9. Egyszerű User Journey (Fő felhasználói folyamat)

1. **Belépés és áttekintés:** A projekt tag megnyitja a projektet, és a feladatlistában (`FR-01`) áttekinti az aktuális teendőket.
2. **Új feladat rögzítése:** Új feladatot hoz létre (`FR-02`) címmel, leírással és prioritással, amely `Backlog` státuszba kerül.
3. **Kiosztás és munkavégzés:** Felelőst rendel a feladathoz (`FR-05`), majd `In Progress` állapotba állítja (`FR-04`).
4. **Egyeztetés és lezárás:** Megjegyzést fűz a feladathoz (`FR-06`), elvégzi a teendőt, és `Review` után `Done` státuszba helyezi (`BR-01`).

## 10. Quality Requirement (NFR-01) előzetes mérési terve

- **Mért követelmény:** `NFR-01` – A feladatlista betöltési válaszideje 200 tételig 95%-ban **500 ms** alatt maradjon.
- **Mérési módszer és eszköz:** Automatizált API terheléses teszt (pl. k6 vagy JMeter segítségével) 200 előre generált tesztfeladattal, a `p95` (95. percentilis) válaszidő naplózásával a CI folyamatban vagy staging környezetben.

## 9. Egyszerű User Journey (Fő felhasználói folyamat)

1. **Belépés és áttekintés:** A projekt tag megnyitja a projektet, és a feladatlistában (`FR-01`) áttekinti az aktuális teendőket.
2. **Új feladat rögzítése:** Új feladatot hoz létre (`FR-02`) címmel, leírással és prioritással, amely `Backlog` státuszba kerül.
3. **Kiosztás és munkavégzés:** Felelőst rendel a feladathoz (`FR-05`), majd `In Progress` állapotba állítja (`FR-04`).
4. **Egyeztetés és lezárás:** Megjegyzést fűz a feladathoz (`FR-06`), elvégzi a teendőt, és `Review` után `Done` státuszba helyezi (`BR-01`).

## 10. Quality Requirement (NFR-01) előzetes mérési terve

- **Mért követelmény:** `NFR-01` – A feladatlista betöltési válaszideje 200 tételig 95%-ban **500 ms** alatt maradjon.
- **Mérési módszer és eszköz:** Automatizált API terheléses teszt (pl. k6 vagy JMeter segítségével) 200 előre generált tesztfeladattal, a `p95` (95. percentilis) válaszidő naplózásával a CI folyamatban vagy staging környezetben.

## 11. AI-assisted Development – Kontrollált AI-validációs példa (10.1)

### 11.1 Kiinduló gyenge story és az AI nyers javaslata
- **Kiinduló gyenge story:** *„Felhasználóként szeretnék jó keresést.”*
- **AI nyers javaslata:**
  - **User Story:** *Mint bejelentkezett felhasználó, szeretnék kulcsszóra keresni és több szempont szerint szűrni a feladatok között egy legördülő menüben, hogy gyorsan megtaláljam a nekem szóló teendőket.*
  - **Acceptance Criteria (nyers):**
    1. A felhasználó beír egy kulcsszót a jobb felső sarokban lévő kék keresősávba, és megjelennek a találatok.
    2. A rendszer a leírásban és a kommentekben is keres, valamint automatikusan törli a 30 napnál régebbi keresési előzményeket.
    3. A találatok prioritás és határidő szerint szűrhetők.
    4. *(Negatív eset)* Ha nincs találat, a rendszer megjeleníti a „Nincs találat” üzenetet.
    5. *(Negatív eset)* Ha a felhasználó 1 karakternél rövidebb kifejezést ír be, nem indul el keresés.
  - **NFR javaslatok (nyers):**
    1. A keresés legyen nagyon gyors.
    2. A keresőszolgáltatás legyen megbízható és mindig elérhető.
    3. A keresés ne terhelje túl az adatbázist.

---

### 11.2 Emberi validáció és finomítás (5 lépéses ellenőrzés)

1. **Nem megadott üzleti szabályt feltételező javaslatok jelölése:**
   - *„…kommentekben is keres, valamint automatikusan törli a 30 napnál régebbi keresési előzményeket.”* – Sem a kommentekben való keresés, sem a keresési előzmények tárolása/törlése nem szerepel a TaskFlow követelményeiben (`FR-07`).
2. **Felesleges vagy túl részletes UI-előírások törlése:**
   - Törölve: *„legördülő menüben”* és *„jobb felső sarokban lévő kék keresősávba”* (belső felületi/design részletek, amelyek nem tartoznak a funkcionális elfogadási kritériumokhoz).
3. **Homályos NFR-jelzők mérhetővé alakítása:**
   - *„nagyon gyors”* -> A keresési válaszidő 500 feladatig 95%-ban **300 ms** alatt maradjon (`p95 < 300 ms`).
   - *„megbízható és mindig elérhető”* -> A keresési végpont rendelkezésre állása érje el a **99,5%-ot** havi szinten, és adatbázis-hiba esetén strukturált HTTP 503 választ adjon.
4. **Összehasonlítás (AI nyers verzió vs. Végleges emberi verzió):**
   - **Végleges User Story:** *Mint projekt tag, szeretném kulcsszó (cím alapján) és attribútumok (státusz, felelős, prioritás) szerint szűrni a projekt feladatait, hogy gyorsan megtaláljam a releváns teendőket.*
   - **Végleges AC-k:** Csak a címre és a meglévő attribútumokra (`FR-07`) vonatkozó, UI-független kritériumok maradtak meg a két negatív esettel együtt.
5. **Elfogadott és elutasított AI-javaslatok összegzése indoklással:**
   - **Elfogadva:** A kulcsszavas keresés és attribútum-alapú szűrés szétválasztása, valamint a két negatív eset (üres találati lista és túl rövid keresőkifejezés) kezelése, mert ezek valódi határeseteket fednek le.
   - **Elutasítva:** A keresési előzmények kezelése (nem létező üzleti szabály / scope creep), valamint a konkrét UI-elemekre („kék keresősáv”, „legördülő menü”) vonatkozó előírások, mert ezek korlátozzák a későbbi UI-tervezést.
