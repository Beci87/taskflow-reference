# REST API Resource Map és Endpoint Inventory – TaskFlow

Ez a dokumentum a TaskFlow publikus HTTP/REST erőforrásait (`projects`, `members`, `tasks`) és a hozzájuk tartozó 10 végpontot rögzíti, szigorúan resource-oriented szemléletben (RPC-jellegű URI-k nélkül).

## 1. Endpoint Inventory

| Method | Path | Purpose (Cél és idempotencia) | Success (HTTP státusz) | Auth (Jogosultsági szabály) | Story / Követelmény |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`GET`** | `/projects` | A bejelentkezett felhasználó saját projektjeinek listázása. *(Idempotens)* | `200 OK` | Bejelentkezett `User` (csak saját `Membership` alapján látható projektek). | `FR-01` |
| **`POST`** | `/projects` | Új projekt létrehozása (a létrehozó automatikusan `ADMIN` tagságot kap). *(Nem idempotens)* | `201 Created` | Bejelentkezett `User`. | `FR-08` |
| **`GET`** | `/projects/{projectId}` | Egy konkrét projekt részletes adatainak lekérdezése. *(Idempotens)* | `200 OK` | Projekt tag (`MEMBER` vagy `ADMIN` a `{projectId}` projektben). | `FR-01` |
| **`GET`** | `/projects/{projectId}/members` | A projekt aktuális tagjainak és szerepköreinek listázása. *(Idempotens)* | `200 OK` | Projekt tag (`MEMBER` vagy `ADMIN` a `{projectId}` projektben). | `#6`, `#11`, `FR-08` |
| **`POST`** | `/projects/{projectId}/members` | Új tag hozzáadása a projekthez (`MEMBER` vagy `ADMIN` szerepkörrel). *(Nem idempotens)* | `201 Created` | Kizárólag a projekt `ADMIN` tagja (`BR-02`). | `#11`, `FR-08` |
| **`DELETE`** | `/projects/{projectId}/members/{userId}` | Tag eltávolítása a projektből. *(Idempotens)* | `204 No Content` | Kizárólag a projekt `ADMIN` tagja (`BR-02`). | `#11`, `FR-08` |
| **`GET`** | `/projects/{projectId}/tasks` | A projekthez tartozó feladatok listázása és szűrése. *(Idempotens)* | `200 OK` | Projekt tag (`MEMBER` vagy `ADMIN` a `{projectId}` projektben). | `#3`, `#7`, `FR-01`, `FR-07` |
| **`POST`** | `/projects/{projectId}/tasks` | Új feladat létrehozása a projektben (`BACKLOG` kezdőállapottal). *(Nem idempotens)* | `201 Created` | Projekt tag (`MEMBER` vagy `ADMIN` a `{projectId}` projektben). | `#4`, `FR-02`, `BR-03` |
| **`GET`** | `/tasks/{taskId}` | Egy konkrét feladat részletes adatainak lekérdezése. *(Idempotens)* | `200 OK` | A feladatot tartalmazó projekt tagja (`MEMBER` vagy `ADMIN`). | `#3`, `FR-01` |
| **`PATCH`** | `/tasks/{taskId}` | Feladat részleges módosítása (cím, leírás, prioritás, státusz vagy felelős frissítése). *(Idempotens)* | `200 OK` | A feladatot tartalmazó projekt tagja (`MEMBER` vagy `ADMIN`); `BR-01` validációval. | `#5`, `#6`, `#10`, `FR-03`–`FR-05` |
| **`DELETE`** | `/tasks/{taskId}` | Meglévő feladat törlése. *(Idempotens)* | `204 No Content` | Projekt `ADMIN` vagy a feladat létrehozója (`#12` AC-2). | `#12`, `FR-03` |

---

## 2. Listázó végpontok paraméterei (Filter, Sort, Pagination minimum)


A túlzott előretervezés elkerülése érdekében csak az alábbi, követelmények által indokolt lekérdezési paramétereket támogatjuk:

- **`GET /projects/{projectId}/tasks`:**
  - **Filter (Szűrés):** `?status=BACKLOG|IN_PROGRESS|REVIEW|DONE`, `?priority=LOW|MEDIUM|HIGH`, `?assigneeUserId={uuid}` (`FR-07` és `#7` alapján).
  - **Sort (Rendezés):** Alapértelmezetten létrehozási idő szerint csökkenő (`created_at DESC`); opcionálisan `?sort=priority` vagy `?sort=created_at`.
  - **Pagination (Lapozás):** Mivel az `NFR-01` 200 tételig határozza meg a válaszidő-célt, alapértelmezetten egy egyszerű limit/offset lapozás támogatott (`?limit=50&offset=0`, maximum `limit=200`).
- **`GET /projects` és `GET /projects/{projectId}/members`:**
  - A várható alacsony elemszám miatt ebben a fázisban nincs szükség összetett szűrésre vagy lapozásra.

---

## 3. Idempotencia és fő hibakódok összefoglalása

- **Idempotens műveletek (`GET`, `PATCH`, `DELETE`):** Többszöri azonos kérés esetén sem hoznak létre duplikált erőforrást vagy nem kívánt mellékhatást.
- **Nem idempotens műveletek (`POST`):** Minden sikeres kérés új erőforrást hoz létre (`201 Created`).
- **Gyakori hibaválaszok:** `400 Bad Request` (validációs hiba, pl. túl rövid cím), `401 Unauthorized` (hiányzó/lejárt munkamenet), `403 Forbidden` (nincs projekt-tagság vagy `ADMIN` jogkör), `404 Not Found` (nem létező erőforrás), `409 Conflict` (üzleti szabály megsértése, pl. felelős nélküli `DONE` státusz).

---

## 4. Egységes API Error Catalog (RFC 9457 Problem Details – 8.2)

Minden `4xx` és `5xx` hibaválasz egységes `application/problem+json` formátumban, az alábbi hibatípusokkal tér vissza:

| HTTP Státusz | `type` URI azonosító | `title` | Mikor fordul elő? |
| :--- | :--- | :--- | :--- |
| **`400 Bad Request`** | `https://taskflow.local` | `Validation Failed` | Hiányzó kötelező mező, túl rövid/hosszú `title` (`<3` vagy `>120`), vagy érvénytelen `enum` érték. |
| **`401 Unauthorized`** | `https://taskflow.local` | `Authentication Required` | Hiányzó, érvénytelen vagy lejárt hitelesítési token / munkamenet. |
| **`403 Forbidden`** | `https://taskflow.local` | `Forbidden` | BOLA/jogosultsági hiba: a felhasználó nem tagja a projektnek, vagy nem `ADMIN` egy admin-szintű műveletnél. |
| **`404 Not Found`** | `https://taskflow.local` | `Resource Not Found` | A megadott `projectId` vagy `taskId` nem létezik. |
| **`409 Conflict`** | `https://taskflow.local` | `Business Rule Violation` | Üzleti szabály megsértése (pl. felelős nélküli feladat `DONE` státuszba állítása – `BR-01`, vagy az utolsó `ADMIN` eltávolítása). |
| **`500 Internal Server Error`** | `https://taskflow.local` | `Internal Server Error` | Váratlan szerveroldali hiba (belső stack trace elrejtve, `correlationId` naplózva). |
