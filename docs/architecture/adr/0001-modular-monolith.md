# ADR-001: Moduláris monolit architektúra alkalmazása a TaskFlow backendhez

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
A TaskFlow egy 2–3 fős csapat által, kötött féléves időkeretben fejlesztett feladat- és issue-kezelő webalkalmazás (`AD-05`). A rendszernek 200 tételig 500 ms alatti válaszidőt kell biztosítania (`AD-02`, `NFR-01`), miközben az üzleti szabályok (`BR-01`–`BR-03`) szoros adatkonzisztenciát, központi jogosultság-ellenőrzést (`AD-01`) és legalább 70%-os tesztlefedettséget (`AD-03`) követelnek meg. El kell döntenünk, milyen magas szintű alkalmazás-struktúrában valósítsuk meg a backend rendszert.

## Considered Options
1. **Moduláris Monolit:** Egyetlen közösen telepíthető backend alkalmazás és relációs adatbázis, amelyen belül a domainek (`Identity & Access`, `Projects`, `Tasks`, `Comments`, `Notifications`) szigorú függőségi szabályokkal elkülönített modulokban élnek.
2. **Szolgáltatásalapú / Mikroszerviz architektúra:** A domainek különálló, hálózaton keresztül kommunikáló szolgáltatásokba és külön adatbázisokba történő szétválasztása.
3. **Rétegzett (nem modularizált) klasszikus monolit:** Csak technikai rétegek (Controller–Service–Repository) mentén tagolt kódbázis, explicit domain-határok nélkül.

## Decision
A **Moduláris Monolit** architektúra mellett döntünk. A backend egyetlen futtatható alkalmazásként és egyetlen relációs adatbázissal indul, de belsőleg az `Identity & Access`, `Projects`, `Tasks`, `Comments` és `Notifications` modulok egyirányú függőségi szabályokkal (`docs/architecture/modules.md`) vannak elválasztva.

## Consequences

### Pozitív következmények
- **Egyszerű fejlesztés és telepítés:** Egyetlen repó, gyors lokális indítás és alacsony DevOps-terhelés a kis csapatméret mellett (`AD-05`).
- **Erős adatkonzisztencia:** A helyi ACID adatbázis-tranzakciók egyszerűen és megbízhatóan érvényesítik az állapotátmeneti és jogosultsági szabályokat (`AD-01`, `AD-06`).
- **Könnyű tesztelhetőség és átláthatóság:** A tiszta modulhatárok lehetővé teszik az üzleti logika izolált egységtesztelését (`AD-03`) és a központi naplózást (`AD-04`).

### Negatív következmények
- **Közös skálázás és telepítés:** Egyetlen modul módosítása vagy skálázása a teljes backend alkalmazás újbóli telepítését igényli.
- **Fegyelmezett modulhatár-tartás szükséges:** Kódreview során folyamatosan ellenőrizni kell, hogy ne alakuljanak ki tiltott keresztfüggőségek a modulok között.

## Revisit Trigger
A döntést felül kell vizsgálni, ha az aktív felhasználói terhelés miatt az `NFR-01` (500 ms válaszidő) már nem tartható horizontális skálázással sem, vagy ha a fejlesztői csapat létszáma 8–10 fő fölé nő, és a közös kódbázisban rendszeressé válnak a kiadási ütközések.

## Links
- Architecture Drivers: [`docs/architecture/drivers.md`](../drivers.md)
- Container Diagram: [`docs/architecture/container.mmd`](../container.mmd)
- Belső modulok és szabályok: [`docs/architecture/modules.md`](../modules.md)
- Alternatívák összehasonlítása: [`docs/architecture/alternatives.md`](../alternatives.md)
- Kapcsolódó backlog tétel: `#9 Technológiai stack döntés előkészítése`
