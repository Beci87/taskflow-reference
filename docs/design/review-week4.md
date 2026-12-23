# Cross-Layer Design Review – 4. hét (`#4 Új feladat létrehozása`)

Ez a dokumentum a **`#4 Új feladat létrehozása`** user story (`AC -> ERD -> OpenAPI -> Wireframe`) rétegeken átívelő ellenőrzését, a biztonsági (BOLA) vizsgálatot, a UI-állapotok és az akadálymentesség (Accessibility) felülvizsgálatát, valamint a talált eltérések feloldását rögzíti.

---

## 1. Rétegeken átívelő konzisztencia-ellenőrzés (`AC -> ERD -> OpenAPI -> Wireframe`)

| Réteg / Artifact | Vizsgált mezők és szabályok | Státusz / Megállapítás |
| :--- | :--- | :--- |
| **2. heti AC (`#4`)** | Kötelező cím (`3–120` karakter), opcionális leírás, kezdő státusz: `Backlog`. | Összhangban az üzleti szabályokkal (`BR-03`). |
| **Logikai ERD (`data-model.mmd`)** | `title` (`NOT NULL`, `3..120`), `description` (`NULLABLE`), `status` (`BACKLOG`), `priority` (`LOW/MEDIUM/HIGH`), `assignee_user_id` (`NULLABLE`, FK). | **Kisebb néveltérés:** Az ERD-ben `snake_case` (`assignee_user_id`), míg az OpenAPI-ban `camelCase` (`assigneeUserId`) szerepel – ez rendben van, ha a mapping egyértelmű. |
| **OpenAPI (`openapi.yaml`)** | `title` (`required`, `minLength: 3`, `maxLength: 120`), `description`, `priority` (`default: MEDIUM`), `assigneeUserId`. | Teljesen megegyezik az ERD-vel és az AC-val. |
| **UI Wireframe (`wireframes.md`)** | Cím (`3–120`), Leírás, Prioritás (`MEDIUM`), Felelős legördülő lista. | **Hiányzó UI-állapot:** A `loading` és `server error (500)` állapot még nem szerepelt külön a wireframe-ben. |

---

## 2. Object-Level Authorization (BOLA / IDOR) ellenőrzési pontok

Minden ID-val címzett végponton kötelező szerveroldali jogosultság-ellenőrzés (`docs/api/endpoints.md` és `openapi.yaml`):
1. **`POST /projects/{projectId}/tasks` és `GET /projects/{projectId}/tasks`:** A szervernek ellenőriznie kell, hogy a bejelentkezett felhasználó rendelkezik-e aktív `Membership` rekorddal a `{projectId}` projekthez (különben `403 Forbidden`), továbbá hogy a megadott `assigneeUserId` is tagja-e ugyanannak a projektnek.
2. **`GET /projects/{projectId}` és `GET /projects/{projectId}/members`:** Meg kell akadályozni, hogy egy felhasználó pusztán egy `projectId` UUID ismeretében lekérdezhesse egy idegen projekt adatait vagy taglistáját (`403 Forbidden`).
3. **`GET /tasks/{taskId}`, `PATCH /tasks/{taskId}`, `DELETE /tasks/{taskId}`:** Mivel ezekben az URL-ekben nem szerepel a `projectId`, a backendnek a `taskId` alapján előbb ki kell keresnie a feladat `project_id`-ját, és azon keresztül ellenőriznie kell a hívó felhasználó projekt-tagságát (törlésnél az `ADMIN` szerepkört vagy létrehozói jogosultságot is).

---

## 3. UI-állapotok és Accessibility (Akadálymentesség) Review

- **UI-állapotok lefedettsége:** A 6 kötelező állapotból (`loading`, `empty`, `validation error`, `server error`, `forbidden`, `success`) jelenleg **4** szerepel a `wireframes.md`-ben (`empty`, `validation error`, `forbidden`, `success`). A `loading` (mentés közbeni gomb-tiltás / spinner) és a `server error (500)` állapotot kiegészítésként rögzítjük.
- **Accessibility ellenőrzés:**
  - *Label és billentyűzet:* Minden beviteli mezőhöz (`Cím`, `Leírás`, `Prioritás`, `Felelős`) explicit `<label>` kapcsolódik; a logikus fókuszsorrend (`Tab`): `Cím -> Leírás -> Prioritás -> Felelős -> Mégse -> Mentés`, az `Esc` billentyű pedig bezárja a modális ablakot.
  - *Nem csak színnel közölt jelentés:* A validációs hibaállapotban a piros keret mellett szöveges hibaüzenet és `(!)` ikon is jelzi a hibát (színvak felhasználók és képernyőolvasók számára `aria-invalid="true"` és `aria-describedby` attribútumokkal).
  - *Mobil célméret:* Mobil nézetben a gombok és beviteli mezők magassága legalább `44x44 px` érintési felületet biztosít.

---

## 4. Konkrét Review-megjegyzések és Feloldásuk (Minimum 3 tétel)

1. **[REVIEW-01] Hiányzó `loading` és `500 Server Error` UI-állapotok a Create Task folyamatban**
   - **Probléma:** A `docs/ui/wireframes.md` dokumentumban nem volt rögzítve, mi történik a `[ Mentés ]` gomb megnyomása utáni várakozás alatt (dupla kattintás kockázata, ami duplikált `POST` kérést küldene), illetve váratlan szerverhiba (`500`) esetén.
   - **Feloldás (Javítva):** A mentés idejére a `[ Mentés ]` gomb `disabled` állapotba kerül (*„Mentés folyamatban...”* felirattal), `500` szerverhiba esetén pedig általános hibaüzenet jelenik meg a beírt adatok megőrzésével. *(Lásd alább és frissítve a `wireframes.md` dokumentumban.)*

2. **[REVIEW-02] Felelős eltávolítása (`assigneeUserId: null`) szerkesztéskor – Nyitott kérdés lezárása**
   - **Probléma:** A `traceability.md`-ben nyitott kérdésként maradt, hogy visszaállítható-e egy feladat felelőse „Nincs felelős” állapotra. Az `openapi.yaml` már engedélyezte a `null` értéket a `CreateTaskRequest`-ben, de az `endpoints.md` nem rögzítette egyértelműen a `PATCH /tasks/{taskId}` esetére.
   - **Feloldás (Döntés rögzítve):** A `PATCH /tasks/{taskId}` végpont támogatja az `"assigneeUserId": null` küldését, amellyel a feladat visszakerül felelős nélküli állapotba (kivéve, ha a státusza `DONE`, mert a `BR-01` szabály tiltja a felelős nélküli `DONE` állapotot).

3. **[REVIEW-03] Kliensoldali (UI) elővalidáció és `trim()` kezelés a `title` mezőnél**
   - **Probléma:** Ha a felhasználó 3 szóközt (`"   "`) ír be címnek, a karakterhossz ugyan 3, de üzletileg üres címnek számít (`BR-03`). Sem az `openapi.yaml`, sem a `wireframes.md` nem tért ki a kezdő/záró szóközök levágására (`trim`).
   - **Feloldás (Open question / Implementációs szabály rögzítve):** A backend és a frontend is `trim()` műveletet hajt végre a `title` mezőn a hosszellenőrzés (`3–120` karakter) előtt, így a kizárólag szóközökből álló cím `400 Bad Request` hibát ad.

4. **[REVIEW-04] Akadálymentes fókuszkezelés modális űrlap megnyitásakor**
   - **Probléma:** A `wireframes.md` nem jelölte, hová kerül a billentyűzetfókusz az `+ Új feladat` gomb megnyomásakor.
   - **Feloldás (Javítva):** Modális ablak nyitásakor a fókusz automatikusan a `Cím` beviteli mezőre ugrik, sikertelen validáció után pedig az első hibás mezőre helyeződik át.

---

## 5. AI-assisted Design – Kontrollált AI-validációs példa (10.1)

### 5.1 Bemeneti User Story és az AI nyers javaslatai
- **Kiválasztott story:** `#5 Feladat státuszának módosítása` (`FR-04`, `BR-01`) – *Mint projekt tag, szeretném módosítani a feladatok állapotát (`BACKLOG`, `IN_PROGRESS`, `REVIEW`, `DONE`), hogy a projekt tábla mindig a munka valós készültségi fokát tükrözze.* (AC-1: érvényes státuszváltás; AC-2: felelős nélküli feladat nem tehető `DONE` státuszba.)
- **AI nyers javaslatai (3 részre bontva):**
  1. **Entitás / attribútum javaslatok:**
     - `Task.status` (`ENUM: BACKLOG, IN_PROGRESS, REVIEW, DONE`) – *[Supported by requirement: FR-04, AC-1]*
     - `Task.assignee_user_id` (`UUID, nullable`) – *[Supported by requirement: BR-01, AC-2]*
     - `Task.updated_at` (`DATETIME`) – *[Reasonable design inference: auditálhatóság és rendezés]*
     - `Task.completed_at` (`DATETIME`) és `User.phone_number` (SMS értesítéshez) – *[Unsupported scope expansion]*
     - `TaskStatusHistory` külön audit tábla minden átmenet naplózásához – *[Unsupported scope expansion: 2. héten Out of scope-ra tettük]*
  2. **Endpoint javaslat:**
     - `POST /changeTaskStatus?id={taskId}&newStatus=DONE` -> válasz: `200 OK` (még hiba esetén is `{ "success": false, "message": "No assignee" }` JSON-nel).
  3. **Wireframe state lista:**
     - `BoardView` (oszlopok megjelenítése), `DragAndDropSuccess` (sikeres áthúzás).

---

### 5.2 Emberi validáció és finomítás (4 ellenőrzési szempont szerint)

1. **Felesleges vagy érzékeny mezők kiszűrése (`User` / `Task`):**
   - **Elutasítva:** A `User.phone_number` érzékeny személyes adat (PII), amelyre semmilyen követelmény nincs (data-minimization sértés). A `Task.completed_at` és a külön `TaskStatusHistory` tábla pedig nem kért funkció (*Unsupported scope expansion*).
2. **Resource ownership / authorization (BOLA) hiba az endpoint-javaslatban:**
   - **Javítva:** Az AI javaslata nem tartalmazott jogosultság-ellenőrzést. A végpontnak ellenőriznie kell, hogy a hívó felhasználó aktív `Membership` rekorddal rendelkezik-e a feladat projektjében (különben `403 Forbidden`).
3. **HTTP metódus és státuszkód szemantika javítása:**
   - **Hibás az AI javaslatban:** A `POST /changeTaskStatus?id=...` RPC-stílusú URL sérti a REST konvenciókat, és a `200 OK` visszaadása üzleti szabályszegés esetén hibás HTTP szemantika.
   - **Végleges emberi verzió:** Idempotens részleges frissítés **`PATCH /tasks/{taskId}`** útvonalon (`{ "status": "DONE" }` body-val), amely sikeres esetben `200 OK`, míg felelős nélküli `DONE` kísérlet esetén **`409 Conflict`** (RFC 9457 `application/problem+json`) hibaválaszt ad.
4. **UI és Accessibility hiányosságok pótlása:**
   - **Hiányzott az AI listájából:** A hibaállapot (`Validation / Business rule error` visszajelzés, ha felelős nélkül próbálják `DONE`-ba tenni a kártyát), a `Loading` állapot és a billentyűzetes hozzáférhetőség (a drag-and-drop mellett kötelező egy billentyűzettel is kezelhető státuszválasztó `<select>` legördülő menü a feladat részleteinél).
