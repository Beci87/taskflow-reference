# ADR-002: Egységes RFC 9457 Problem Details hibakezelés és központi projekt-tagsági (BOLA) ellenőrzés

- **Status:** Accepted
- **Date:** 2026-12-23

## Context
A 4. heti API- és biztonsági tervezés (`docs/api/openapi.yaml`, `docs/design/review-week4.md`) során azonosítottuk, hogy az olyan végpontoknál, mint a `PATCH /tasks/{taskId}` vagy `DELETE /tasks/{taskId}`, az URL nem tartalmazza a `projectId` azonosítót, ami Broken Object Level Authorization (BOLA) kockázatot jelent. Emellett a frontendnek (`Web UI`) kiszámítható, mezőszintű hibastruktúrára van szüksége a validációs és jogosultsági hibák egységes megjelenítéséhez.

## Considered Options
1. **RFC 9457 (`application/problem+json`) + központi Project-Membership Guard:** Minden API hiba szabványos `ProblemDetails` objektummal tér vissza, és minden erőforrás-hozzáférés előtt egy központi jogosultsági réteg ellenőrzi a hívó felhasználó projekt-tagságát (`Membership`).
2. **Egyedi JSON hibaválaszok végpontonként:** Minden kontroller saját `{ "error": "..." }` formátumot ad vissza, és a jogosultság-ellenőrzés külön-külön, manuálisan történik az egyes metódusokban.

## Decision
Az **RFC 9457 (`application/problem+json`) hibakezelési szabvány és a központi Project-Membership Guard** bevezetése mellett döntünk.

## Consequences
### Pozitív következmények
- Egységes, gépileg feldolgozható hibaválaszok a kliens és az automatizált API-tesztek számára.
- A központi projekt-tagsági ellenőrzés megelőzi a BOLA sérülékenységeket (`AD-01`, `NFR-02`).

### Negatív következmények
- Minden `taskId` alapú kérésnél egy extra adatbázis-lekérdezés (`Task -> project_id -> Membership`) szükséges a jogosultság megállapításához.

## Revisit Trigger
Ha a jogosultság-ellenőrző lekérdezések mérhetően lassítják a `p95 < 500 ms` válaszidő-célt (`NFR-01`), rövid élettartamú kérés-szintű (request-scoped) vagy in-memory gyorsítótárazást vezetünk be a tagsági adatokra.

## Links
- OpenAPI Contract: [`docs/api/openapi.yaml`](../../api/openapi.yaml)
- Cross-Layer Review: [`docs/design/review-week4.md`](../../design/review-week4.md)
