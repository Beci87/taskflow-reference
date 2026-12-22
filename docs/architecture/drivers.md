# Architecture Drivers – TaskFlow

Ez a dokumentum a `docs/requirements.md` követelményei és a projekt korlátai alapján azonosított legfontosabb architekturális hajtóerőket (architecture drivereket) rögzíti.

| Driver ID | Kategória | Forrás / Kapcsolat | Indoklás és architekturális kérdés |
| :--- | :--- | :--- | :--- |
| **AD-01** | **Security (Hitelesítés és jogosultság)** | `NFR-02`, `BR-02`, `#11` | A projekt tagok és az adminisztrátorok eltérő jogosultságokkal rendelkeznek. **Architekturális kérdés:** Hogyan és melyik rétegben (middleware / backend service) érvényesítsük egységesen a munkamenet-ellenőrzést és a szerepkör-alapú hozzáférés-vezérlést (RBAC)? |
| **AD-02** | **Performance (Válaszidő)** | `NFR-01`, `FR-01`, `FR-07`, `#3` | A feladatlisták és szűrések lekérdezésének 200 tételig 95%-ban 500 ms alatt kell teljesülnie. **Architekturális kérdés:** Milyen adatbázis-indexelési stratégiát és szerveroldali szűrést alkalmazzunk, hogy elkerüljük a felesleges adatmozgatást és a lassú lekérdezéseket? |
| **AD-03** | **Maintainability & Testability** | `NFR-05`, `team-working-agreement.md` | Az üzleti logikának legalább 70%-os automatizált tesztlefedettséggel kell rendelkeznie. **Architekturális kérdés:** Hogyan válasszuk szét az üzleti logikát (domain/service réteg) a HTTP-kezeléstől és az adatbázis-eléréstől, hogy az üzleti szabályok (`BR-01`–`BR-03`) gyorsan, izolált egységtesztekkel ellenőrizhetők legyenek? |
| **AD-04** | **Observability & Reliability** | `NFR-06`, Üzemeltető stakeholder | A kritikus állapotváltozásokat és hibákat strukturáltan naplózni kell a gyors hibakereséshez. **Architekturális kérdés:** Milyen központi hibakezelő és strukturált naplózó mechanizmust építsünk be, amely minden kéréshez kontextust (időbélyeg, felhasználó, hibakód) csatol? |
| **AD-05** | **Csapatméret, időkeret és tanulhatóság (Constraints)** | Féléves projektkeret, `README.md` | Kis csapatméret és kötött féléves időkeret mellett kell működő, átlátható rendszert szállítani. **Architekturális kérdés:** Milyen egyszerű, jól dokumentált monolitikus (moduláris monolit) architektúrát válasszunk a felesleges elosztott (mikroszerviz) komplexitás elkerülése érdekében? |
| **AD-06** | **Adatintegritás és állapotkezelés** | `BR-01`, `FR-04`, `#5` | A feladatok állapotátmeneteinek szigorú üzleti szabályoknak (pl. felelős megléte `Done` előtt) kell megfelelniük. **Architekturális kérdés:** Hol és hogyan garantáljuk az állapotátmeneti szabályok konzisztens érvényesítését párhuzamos módosítások esetén is? |

## Quality Attribute Scenario (Kritikus NFR-01 – Teljesítmény)

- **Source of Stimulus:** Bejelentkezett projekt tagok (egyszerre max. 20 aktív felhasználó).
- **Stimulus:** A projekt feladatlistájának lekérdezése és szűrése státusz/prioritás alapján (`FR-01`, `FR-07`).
- **Environment:** Normál üzemi terhelés, 200 rögzített feladatot tartalmazó projekt adatbázisban.
- **Artifact:** `Application / API` (`Tasks` modul) és a `Relational Database`.
- **Response:** A rendszer szerveroldalon szűri az eredményeket és visszaadja a feladatlistát.
- **Response Measure:** A kérések **95%-a 500 ms alatt** (`p95 < 500 ms`) sikeresen lefut (`NFR-01`).

## Quality Attribute Scenario (Kritikus NFR-01 – Teljesítmény)

- **Source of Stimulus:** Bejelentkezett projekt tagok (egyszerre max. 20 aktív felhasználó).
- **Stimulus:** A projekt feladatlistájának lekérdezése és szűrése státusz/prioritás alapján (`FR-01`, `FR-07`).
- **Environment:** Normál üzemi terhelés, 200 rögzített feladatot tartalmazó projekt adatbázisban.
- **Artifact:** `Application / API` (`Tasks` modul) és a `Relational Database`.
- **Response:** A rendszer szerveroldalon szűri az eredményeket és visszaadja a feladatlistát.
- **Response Measure:** A kérések **95%-a 500 ms alatt** (`p95 < 500 ms`) sikeresen lefut (`NFR-01`).
