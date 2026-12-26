# Edge Case Katalógus és Tesztlista – 7. hét (`#5 Feladat státuszának módosítása`)

- **Kapcsolódó User Story:** `#5 Feladat státuszának módosítása` (`FR-04`, `BR-01`)
- **2. heti Acceptance Criteria:**
  - *AC-1 (Érvényes státuszváltás):* `In Progress` státuszú, felelőssel rendelkező feladat `Review` vagy `Done` állapotba helyezhető.
  - *AC-2 (Negatív/határeset):* Felelős nélküli feladat nem tehető `Done` státuszba (`BR-01`).

## 1. Teszteset-lista (Test List) és Tesztszint-besorolás

| Teszt ID | Kategória | Teszteset leírása | Tesztszint | Indoklás (miért ezen a szinten?) | Státusz |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | **Happy path** | Kijelölt felelőssel rendelkező `IN_PROGRESS` feladat sikeresen `DONE` státuszba állítható. | **Unit** | Tiszta domain üzleti szabály (`BR-01`), adatbázis és hálózat nélkül azonnal tesztelhető. | Implementálva (`taskStatus.test.js`) |
| **TC-02** | **Boundary (Határeset)** | Felelős nélküli (`assigneeUserId: null`) feladat `IN_PROGRESS` -> `REVIEW` státuszba léphet (mivel a `BR-01` csak a `DONE` állapotot tiltja felelős nélkül). | **Unit** | Pontos határérték-ellenőrzés a `REVIEW` és `DONE` állapotátmenet között. | Implementálva (`taskStatus.test.js`) |
| **TC-03** | **Invalid (Üzleti szabály / hibás bemenet)** | Felelős nélküli feladat `DONE` státuszba állítását a domain szabály elutasítja (`BusinessRuleError`), illetve nem létező státusz (`ARCHIVED`) esetén hibát dob. | **Unit** | A `BR-01` invariáns és az enum-validáció gyors, determinisztikus ellenőrzése. | Implementálva (`taskStatus.test.js`) |
| **TC-04** | **Integration (API + jogosultság)** | `PATCH /tasks/{taskId}` végpont hívása nem-tag felhasználóval (`403 Forbidden`) vagy üzleti szabályszegéskor (`409 Conflict` RFC 9457 `ProblemDetails`). | **Integration** | A HTTP réteg, a jogosultság-ellenőrzés (`Membership`) és a domain együttműködését vizsgálja. | Tervezett |
| **TC-05** | **Exceptional (Kivételes / környezeti eset)** | Párhuzamos státuszmódosítás vagy adatbázis-kapcsolat megszakadása mentés közben (`500 Internal Server Error` strukturált hibaválasszal és UI adatmegőrzéssel). | **Integration / E2E** | Infrastruktúra-hibakezelést és a teljes `UI -> API -> DB` folyamatot ellenőrzi. | Tervezett |

---

## 2. TDD Mini-Feature Test List – Felelős módosítása / eltávolítása (`assignTaskUser`, `FR-05`, `BR-01`)

1. **TDD-01 (Happy path):** Aktív projekt tag kijelölhető felelősként egy feladathoz (`assigneeUserId` frissül).
2. **TDD-02 (Edge case – felelős eltávolítása):** Egy `IN_PROGRESS` státuszú feladat felelőse eltávolítható (`assigneeUserId: null`), és a feladat visszakerül felelős nélküli állapotba (4. heti `REVIEW-02` döntés alapján).
3. **TDD-03 (Invalid – üzleti szabály `BR-01`):** Már `DONE` státuszban lévő feladat felelőse **nem** távolítható el (`null`-ra állítás tiltott, mert `DONE` feladatnak kötelező felelőssel rendelkeznie).
4. **TDD-04 (Invalid – jogosultság / tagság):** Olyan felhasználó, aki nem aktív tagja a feladat projektjének, nem jelölhető ki felelősként (`ForbiddenError`).

---

## 3. Coverage és Tesztminőség Review (7. feladat)

- **Coverage parancs:** `npm run test:coverage` (`node --test --experimental-test-coverage`, mesterséges 100%-os küszöb nélkül).
- **Azonosított nem lefedett, üzletileg fontos ág:** A `TaskService.createProjectTask` metódusban az az eset, amikor a feladat létrehozója projekt tag, de a megadott `assigneeUserId` nem tagja a projektnek (`ForbiddenError`). -> **Döntés:** Teszt írása kötelező (biztonsági/BOLA invariáns); pótolva a `tests/tasks/taskService.test.js` fájlban.
- **Azonosított gyenge assertion:** A `tests/tasks/taskDomain.test.js` érvénytelen cím tesztje korábban csak a kivétel típusát (`ValidationError`) nézte, a HTTP státuszkódot (`400`) és a mezőszintű `errors.title` tömböt nem. -> **Döntés:** Megerősítve explicit mezőszintű assertionnel.
- **Mit tanultunk / mit nem bizonyít a coverage százalék?** A kódlefedettség megmutatja, mely kódsorok vagy elágazások *nem futottak le* egyáltalán (pl. a nem-tag `assigneeUserId` ága), de **nem bizonyítja**, hogy az assertionök erősek, hogy minden üzleti határesetet lefedtünk, vagy hogy a rendszer integrációban is hibátlanul működik.
