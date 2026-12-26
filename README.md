# TaskFlow

TaskFlow is the reference project of the Software Systems Development Technologies course.

## Goal
A small team task and issue management application used to demonstrate modern software engineering practices.

## Current status
Week 7 – Automated unit & API contract testing baseline, business rule tests, and defect-driven regression tests.

## Project board
- [TaskFlow GitHub Project](https://github.com/users/Beci87/projects/1)

## Documentation
- [Team working agreement](docs/team-working-agreement.md)
- [Requirements specification](docs/requirements.md)
- [System architecture & ADRs](docs/architecture/README.md)
- [Design & Data Model (Week 4)](docs/design/traceability.md)
- [REST API Contract (OpenAPI)](docs/api/openapi.yaml)
- [UI User Flow & Wireframes](docs/ui/wireframes.md)
- [Configuration & Secrets Guide (Week 6)](docs/configuration.md)

## Quick Start (Docker Compose – Clean-Room Steps)
1. **Környezeti fájlok és helyi secret előkészítése:**
   ```bash
   cp .env.example .env
   echo "dev_local_pw_2026" > secrets/db_password.txt
   ```
2. **Compose konfiguráció ellenőrzése és indítás:**
   ```bash
   docker compose config
   docker compose up --build -d
   ```
3. **Smoke check és leállítás:**
   - Health check: `curl http://localhost:3000/health`
   - Leállítás (adatok megtartásával): `docker compose down`

## Development, Testing & Quality Checks
- **Elvárt futtatókörnyezet:** Node.js `>=20.0.0` (LTS, pl. `node:24-alpine` a Dockerfile-ban) vagy Git Bash / POSIX shell.
- **Unit tesztek futtatása (CI-kompatibilis, non-watch mód):**
  - Node.js környezetben: `npm test` vagy `npm run test:run`
  - Wrapper szkripttel: `./scripts/run-tests.sh`
- **Code quality & lint check:** `./scripts/quality-check.sh`
- Run `./scripts/quality-check.sh` and tests before opening a PR.
- Never commit secrets or `.env` files to the repository.

## Out of scope (Féléves korlátok)
A projekt keretében ebben a félévben nem vállaljuk:
- Natív mobilalkalmazás fejlesztését (csak webes felület készül)
- Külső naptár- és e-mail-integrációk kiépítését
- Valós idejű (WebSocket alapú) élő chat funkciót
- Komplex vállalati jogosultságkezelést (SSO / LDAP)
