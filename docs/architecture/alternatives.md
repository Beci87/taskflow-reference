# Architekturális alternatívák összehasonlítása (Trade-off Analysis)

Ez a dokumentum a **Moduláris Monolit** és a **Szolgáltatásalapú / Mikroszerviz (Service-based / Microservices)** architektúra összevetését tartalmazza a `docs/architecture/drivers.md` hajtóerői alapján.

## 1. Összehasonlító táblázat

| Szempont | Moduláris Monolit | Szolgáltatásalapú / Mikroszerviz | TaskFlow-specifikus megjegyzés |
| :--- | :--- | :--- | :--- |
| **Team size (Csapatméret)** | Egyetlen közös kódbázis és egységes fejlesztői környezet, alacsony koordinációs költség mellett. | Különálló repók, független életciklusok és magasabb DevOps-igény, ami több párhuzamos csapatot feltételez. | A TaskFlow 2–3 fős hallgatói csapatban készül (`AD-05`); a szolgáltatások szétválasztása aránytalanul nagy szervezési terhet róna ránk. |
| **Deploy complexity (Telepítési komplexitás)** | Egyetlen futtatható alkalmazás és egyetlen adatbázis-séma telepítése, egyszerű CI/CD folyamat. | Több különálló konténer, szolgáltatás-felderítés (service discovery), API Gateway és elosztott konfiguráció kezelése szükséges. | A kötött féléves időkeretben (`AD-05`) a többkomponensű telepítés hibalehetőségei elvonnák az időt az üzleti funkcióktól. |
| **Data consistency (Adatkonzisztencia)** | Egyszerű, helyi adatbázis-tranzakciók (ACID) garantálják az állapotváltások és jogosultságok konzisztenciáját. | Elosztott tranzakciók (pl. Saga minta) és végleges konzisztencia (eventual consistency) kezelése szükséges a szolgáltatások között. | A feladatok státuszváltása (`BR-01`) és a jogosultság-ellenőrzés (`AD-06`) szoros, azonnali adatkonzisztenciát igényel. |
| **Scaling (Skálázhatóság)** | Az egész alkalmazás együtt skálázható horizontálisan (több példány futtatásával), ami a tervezett terheléshez bőségesen elegendő. | Az egyes modulok (pl. értesítések vagy keresés) egymástól függetlenül, granulárisan skálázhatók. | Az `NFR-01` célja 200 tételig 500 ms alatti válaszidő (`AD-02`), amelyet egy jól indexelt adatbázis és egyetlen alkalmazáspéldány bőven kiszolgál. |
| **Observability (Megfigyelhetőség)** | Egyetlen központi naplófolyam és egyszerű hibakövetés egy folyamaton belüli hívási lánccal. | Elosztott nyomkövetés (distributed tracing, correlation ID) és központi log-aggregáció kiépítése kötelező a hibakereséshez. | Az `NFR-06` és `AD-04` által előírt strukturált hibakövetés sokkal kisebb ráfordítással valósítható meg egyetlen alkalmazásfolyamatban. |

---

## 2. Következtetés és jelenlegi döntési irány

A TaskFlow jelenlegi driverei mellett egyértelműen a **Moduláris Monolit** architektúra illeszkedik jobban a projekthez. A 2–3 fős csapatméret és a féléves időkeret (`AD-05`) miatt kritikus, hogy a telepítés és a lokális fejlesztés egyszerű maradjon, miközben a belső domain határok (`Identity & Access`, `Projects`, `Tasks`, `Comments`, `Notifications`) tisztán elválasztják az üzleti logikát. A helyi ACID adatbázis-tranzakciók közvetlenül támogatják az állapotátmeneti és jogosultsági szabályokat (`AD-01`, `AD-06`), elkerülve az elosztott rendszerek hálózati késleltetését és hibakezelési bonyolultságát.

---

## 3. Újranyitási feltételek (Revisit Triggers)

A döntést akkor kell felülvizsgálni és szolgáltatásalapú irányba elmozdulni, ha a jövőben az alábbi feltételek bármelyike teljesül:
1. **Terhelési küszöb átlépése:** Az egyidejű aktív felhasználók száma vagy az aszinkron értesítési/riportolási terhelés olyan mértékben megnő, hogy az már mérhetően rontja az alapvető feladatkezelési végpontok 500 ms alatti válaszidejét (`NFR-01`).
2. **Csapatméret bővülése:** A fejlesztői csapat létszáma 8–10 fő fölé nő, és a párhuzamos fejlesztések miatt a közös kódbázisban rendszeressé válnak az integrációs és kiadási ütközések.
3. **Eltérő technológiai igény:** Egy új alrendszer (pl. valós idejű analitika vagy dokumentumfeldolgozás) olyan speciális futtatókörnyezetet igényel, amely nem illeszthető be hatékonyan a fő backend alkalmazásba.
