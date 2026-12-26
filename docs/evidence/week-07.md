# 7. heti Evidence – Unit Testing, Test Doubles és TDD

- **Pull Request (Squash merged):** `#16` – `test(tasks): 7. heti unit teszt alapvonal, AAA domain/service tesztek és TDD mini-feature (#5, #6)`
- **Tesztfuttató és parancsok:** `package.json` (`npm test`, `npm run test:run`, `npm run test:coverage`) és `./scripts/run-tests.sh` (non-watch, CI-kompatibilis).
- **Megvalósított tesztkészletek és dokumentáció:**
  - `tests/baseline.test.js`: Alapvonal smoke teszt.
  - `tests/tasks/taskDomain.test.js`: Tiszta cím-normalizálás AAA tesztjei (`happy path`, `3`/`120` karakteres határesetek, invalid inputok).
  - `tests/tasks/taskStatus.test.js`: Státuszátmeneti szabályok (`BR-01`) tesztjei (`DONE` vs `REVIEW` felelős nélkül).
  - `tests/tasks/taskService.test.js`: Dependency Injection alapú izolált tesztelés `FakeTaskRepository` és `StubMembershipRepository` double-okkal, valamint mellékhatás-mentességi (`save` nem fut le hibás bemenetnél) és nem-tag felelős ellenőrzéssel.
  - `tests/tasks/taskAssignment.test.js`: TDD ciklusban megvalósított `assignTaskUser` mini-feature (`FR-05`, `BR-01`).
  - `docs/testing/week-07-test-list.md`: Edge case katalógus, tesztszint-besorolás (`Unit` / `Integration` / `E2E`) és coverage review elemzés.
- **Tanulság (2–3 mondat):** A tiszta domainfüggvények és a Dependency Injection szétválasztása lehetővé teszi, hogy az üzleti szabályokat adatbázis és törékeny mockok nélkül, determinisztikusan teszteljük. A coverage elemzés segít megtalálni a kimaradt elágazásokat, de a valódi minőséget az erős, viselkedés- és mellékhatás-ellenőrző assertionök adják.
