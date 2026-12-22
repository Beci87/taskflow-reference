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
