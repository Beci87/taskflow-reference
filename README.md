# TaskFlow

TaskFlow is the reference project of the Software Systems Development Technologies course.

## Goal
A small team task and issue management application used to demonstrate modern software engineering practices.

## Current status
Week 5 – vertical slice implementation (`#4 Create task`), code quality baseline, and PR workflow.

## Project board
- [TaskFlow GitHub Project](https://github.com/users/Beci87/projects/1)

## Documentation
- [Team working agreement](docs/team-working-agreement.md)
- [Requirements specification](docs/requirements.md)
- [System architecture & ADRs](docs/architecture/README.md)
- [Design & Data Model (Week 4)](docs/design/traceability.md)
- [REST API Contract (OpenAPI)](docs/api/openapi.yaml)
- [UI User Flow & Wireframes](docs/ui/wireframes.md)

## Development & Quality Checks
- **Code quality & lint check:** `./scripts/quality-check.sh` (konfiguráció: `.editorconfig`, `package.json`, `scripts/quality-check.sh`)
- Run ./scripts/quality-check.sh before opening a PR (never commit secrets).

## Out of scope (Féléves korlátok)
A projekt keretében ebben a félévben nem vállaljuk:
- Natív mobilalkalmazás fejlesztését (csak webes felület készül)
- Külső naptár- és e-mail-integrációk kiépítését
- Valós idejű (WebSocket alapú) élő chat funkciót
- Komplex vállalati jogosultságkezelést (SSO / LDAP)
