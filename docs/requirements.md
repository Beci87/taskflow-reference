# Követelményspecifikáció – TaskFlow

## 1. Stakeholder- és szerepkörtérkép

| Szerepkör / Stakeholder | Típus | Fő cél | Fontos kockázat / igény |
| :--- | :--- | :--- | :--- |
| **Projekt tag** | Tényleges végfelhasználó | Saját feladatok kezelése, státusz frissítése és megjegyzések írása. | Bonyolult vagy lassú kezelőfelület esetén a csapat nem fogja naprakészen tartani az állapotokat. |
| **Projekt owner / admin** | Tényleges végfelhasználó | Átlátás a projekten, feladatok kiosztása, prioritások és határidők kezelése. | Jogosultsági hibák vagy hiányos státuszfrissítések miatt torzulhat a projekt valós állapota. |
| **Oktató / reviewer** | Támogató stakeholder | Követelmények, dokumentáció és a fejlesztési munkafolyamat minőségének ellenőrzése. | Átláthatatlan dokumentáció vagy hiányos nyomonkövethetőség esetén nehéz az értékelés. |
| **Üzemeltető / fejlesztő** | Támogató stakeholder | A rendszer karbantartható felépítése, tesztelhetősége és biztonságos futtatása. | Nem egyértelmű hibakezelés, naplózás hiánya vagy titkos adatok (secrets) véletlen kiszivárgása. |
