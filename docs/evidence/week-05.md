# 5. heti Evidence – Git Workflow, Quality Baseline és Code Review

- **Megvalósított Issue:** `#4 Új feladat létrehozása` (`FR-02`, `BR-03`)
- **Pull Request (Squash merged):** `#14` – `feat(tasks): új feladat létrehozása domain validációval és quality baseline-nal (#4)` (`https://github.com`)
- **Code Review és Feedback integráció:** A PR-ben rögzített strukturált peer review (`[blocker]` HTTP/API handler és in-memory tároló hiánya, `[suggestion]` `description` maxLength validáció) alapján a `feat/4-create-task` branch frissült (`src/tasks/taskService.js`, `src/tasks/taskApiHandler.js`, `tests/tasks/createTask.test.js`), majd egy kontrollált `README.md` merge conflict feloldása és a `./scripts/quality-check.sh` futtatása után került beolvasztásra.
- **Tanulság (2–3 mondat):** A kis, önálló (atomic) commitok és a korai Draft PR segít abban, hogy a kódstruktúra és a szerződéses eltérések még a beolvasztás előtt kiderüljenek. A merge conflict manuális, mindkét oldal szándékát megőrző feloldása és a reproduálható `./scripts/quality-check.sh` futtatása megakadályozza a regressziós hibák bekerülését a `main` ágba.

## AI-assisted Development & Self-Review Nyilatkozat (10. fejezet)
- **AI használat célja:** A `#4` vertikális szelet (`src/tasks/taskDomain.js`, `taskService.js`, `taskApiHandler.js`), a `./scripts/quality-check.sh` szkript, valamint a PR struktúra előkészítése.
- **Emberi self-review és kockázatkezelés:** Minden generált fájl átesett a tényleges kódszintű és szerződéses ellenőrzésen (`docs/api/openapi.yaml` és `BR-03` alapján); a hiányzó HTTP/API réteg és a `description` hosszvalidáció külön review-körben lett pótolva, a merge conflict pedig manuálisan, mindkét ág üzleti szándékát megőrizve lett feloldva.
