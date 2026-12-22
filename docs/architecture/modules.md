# Belső modulok és Dependency Rule-ok – TaskFlow

Ez a dokumentum a backend (`Application / API` container) belső moduláris felépítését, az egyes domain modulok felelősségi körét és a közöttük érvényes függőségi szabályokat rögzíti.

## 1. Domain modulok és felelősségi körök

| Modul neve | Felelősségi kör (1–2 mondat) | Kér jogosultsági döntést az Identity & Access-től? |
| :--- | :--- | :--- |
| **Identity & Access** | Felhasználók hitelesítéséért, munkamenetek kezeléséért és szerepkör-alapú jogosultsági döntések (`RBAC`) kiadásáért felel. | Nem (ő maga a döntéshozó modul). |
| **Projects** | Projektek létrehozását, alapadatainak kezelését, valamint a projekt tagok és szerepkörök hozzárendelését végzi (`FR-01`, `FR-08`). | **Igen** (pl. projekt törléséhez vagy tagok kezeléséhez admin jogkör ellenőrzése `BR-02` alapján). |
| **Tasks** | A feladatok teljes életciklusát (létrehozás, szerkesztés, törlés, státuszváltás, felelős kijelölése és szűrés) kezeli (`FR-02`–`FR-05`, `FR-07`). | **Igen** (pl. projekt tagság ellenőrzése, illetve törlési jogosultság vizsgálata). |
| **Comments** | A feladatokhoz kapcsolódó szöveges megjegyzések rögzítését és lekérdezését biztosítja a munkavégzés kontextusában (`FR-06`). | **Igen** (ellenőrzi, hogy a felhasználó tagja-e a feladatot tartalmazó projektnek). |
| **Notifications** | Rendszeresemények (pl. feladat kiosztása vagy státuszváltás) alapján értesítéseket állít össze és továbbít a külső e-mail szolgáltatónak. | Nem (kizárólag belső domain eseményekre reagál). |

---

## 2. Explicit Dependency Rule-ok (Függőségi szabályok)

1. **Adatbázis-izolációs szabály:** A `Web UI` container soha nem olvashat vagy írhat közvetlenül a `Relational Database` adatbázisba; minden adatművelet kizárólag az `Application / API` moduljain keresztül történhet.
2. **Egyirányú függőség (Körkörös hivatkozás tilalma):** A `Comments` modul hivatkozhat a `Tasks` modulra (hiszen egy komment egy feladathoz tartozik), de a `Tasks` modul **nem függhet** a `Comments` modultól. Hasonlóan a `Tasks` függhet a `Projects` modultól, de fordítva nem.
3. **Hitelesítés központosítása:** Egyetlen üzleti modul (`Projects`, `Tasks`, `Comments`) sem kezelhet közvetlenül jelszavakat vagy tokeneket; minden jogosultsági ellenőrzést az `Identity & Access` modul interfészén keresztül kell lekérdezni.
4. **Külső integrációk elszigetelése:** Külső e-mail küldő szolgáltatással kizárólag a `Notifications` modul kommunikálhat, a többi modul közvetlenül nem hívhat külső értesítő API-t.

---

## 3. Döntés a C4 Component diagramról

- **Döntés:** Ebben a fázisban **nem készítünk külön C4 Component diagramot**, a fenti strukturált szöveges modulnézet és a `C4 Container` diagram együttesen elegendő.
- **Indoklás:** A rendszer egy kis csapat által fejlesztett moduláris monolit, amelyben 5 jól körülhatárolt domain modul található egyszerű, egyirányú kapcsolatokkal. Egy külön doboz-nyíl diagram nem adna hozzá új információt a felelősségi határokhoz, viszont felesleges karbantartási terhet jelentene.

## 4. Dependency Rule-ok automatikus ellenőrzésének terve

- **Cél:** A modulhatárok (`Identity & Access`, `Projects`, `Tasks`, `Comments`, `Notifications`) és a függőségi szabályok automatikus védelme a CI folyamatban.
- **Tervezett eszközök (technológiai stacktől függően):**
  - **TypeScript / Node.js esetén:** `dependency-cruiser` vagy `eslint-plugin-boundaries` (tiltja a körkörös függőségeket és a `Tasks -> Comments` irányú importokat).
  - **Java / Spring esetén:** `ArchUnit` tesztek (automatikusan ellenőrzik a csomagok közötti hívási irányokat).
  - **Python esetén:** `import-linter` szerződések (contracts) futtatása a CI pipeline-ban.
- **Végrehajtás:** A szabályellenőrzés minden Pull Request nyitásakor automatikusan lefut a GitHub Actions-ben, és szabálysértés esetén blokkolja a merge-et.

## 4. Dependency Rule-ok automatikus ellenőrzésének terve

- **Cél:** A modulhatárok (`Identity & Access`, `Projects`, `Tasks`, `Comments`, `Notifications`) és a függőségi szabályok automatikus védelme a CI folyamatban.
- **Tervezett eszközök (technológiai stacktől függően):**
  - **TypeScript / Node.js esetén:** `dependency-cruiser` vagy `eslint-plugin-boundaries` (tiltja a körkörös függőségeket és a `Tasks -> Comments` irányú importokat).
  - **Java / Spring esetén:** `ArchUnit` tesztek (automatikusan ellenőrzik a csomagok közötti hívási irányokat).
  - **Python esetén:** `import-linter` szerződések (contracts) futtatása a CI pipeline-ban.
- **Végrehajtás:** A szabályellenőrzés minden Pull Request nyitásakor automatikusan lefut a GitHub Actions-ben, és szabálysértés esetén blokkolja a merge-et.
