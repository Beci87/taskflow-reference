# UI User Flow és Low-Fidelity Wireframe-ek – TaskFlow

- **User Flow diagram:** [`user-flow.svg`](user-flow.svg) ([szerkeszthető forrás: `user-flow.mmd`](user-flow.mmd))

Ez a dokumentum a **`#4 Új feladat létrehozása`** user story három fő képernyőállapotát rögzíti. A felületeken kizárólag a `docs/api/openapi.yaml` és `docs/api/endpoints.md` által biztosított mezők jelennek meg.

---

## 1. Wireframe 1 – Projekt Feladatlista / Board nézet (Alapállapot)

- **Adatforrás:** `GET /projects/{projectId}` (`project.name`) és `GET /projects/{projectId}/tasks` (`id`, `title`, `status`, `priority`, `assigneeUserId`).
- **Kiemelt elemek:**
  - **Primary Action:** `[ + Új feladat ]` gomb a fejléc jobb oldalán.
  - **Cancel / Back:** `[ <- Vissza a projektekhez ]` navigációs link (`/projects`).
  - **Feedback:** Ha a projektben még 0 feladat van (`[]`), megjelenik az üres állapot üzenete: *„Még nincsenek feladatok ebben a projektben. Hozz létre egyet az Új feladat gombbal!”*

```text
+-----------------------------------------------------------------------------------+

|  <- Projektek   |   Projekt: TaskFlow Reference               [ + Új feladat ]    |
|-----------------------------------------------------------------------------------|
|  Szűrés: [ Státusz: Mind v ]  [ Prioritás: Mind v ]  [ Felelős: Mind v ]          |
|-----------------------------------------------------------------------------------|
|  BACKLOG (2)         |  IN PROGRESS (1)     |  REVIEW (0)        |  DONE (1)      |
| +------------------+ | +------------------+ | +----------------+ | +------------+ |
| | API dokumentáció | | | Adatmodell (ERD) | | | (Üres oszlop)  | | | Git setup  | |
| | [HIGH] @Beci87   | | | [HIGH] @Beci87   | | |                | | | [LOW]      | |
| +------------------+ | +------------------+ | +----------------+ | +------------+ |
| +------------------+ |                      |                    |                |
| | UI Wireframe-ek  | |                      |                    |                |
| | [MEDIUM] -       | |                      |                    |                |
| +------------------+ |                      |                    |                |
+-----------------------------------------------------------------------------------+
```

---

## 2. Wireframe 2 – Új feladat létrehozása (Create Task űrlap / Modális nézet)

- **Adatforrás:**
  - Beküldés: `POST /projects/{projectId}/tasks` (`CreateTaskRequest`: `title`, `description`, `priority`, `assigneeUserId`).
  - Felelős lista betöltése: `GET /projects/{projectId}/members` (`user_id`, `display_name`).
- **Kiemelt elemek:**
  - **Primary Action:** `[ Mentés ]` gomb (elküldi a `POST` kérést).
  - **Cancel / Back:** `[ Mégse ]` gomb és `[ X ]` bezáró ikon (visszatér a Board nézetre mentés nélkül).
  - **Feedback:** Sikeres `201 Created` válasz esetén bezáródik az űrlap, és zöld értesítő sáv jelenik meg: *„A feladat sikeresen létrejött a Backlog oszlopban.”*

```text
+-------------------------------------------------------------------+

|  Új feladat létrehozása                                     [ X ] |
|-------------------------------------------------------------------|
|  Cím * (3–120 karakter):                                          |
|  [ API végpontok dokumentálása                                  ] |
|                                                                   |
|  Leírás (opcionális):                                             |
|  [ Az OpenAPI 3.1.0 specifikáció elkészítése...                 ] |
|  [                                                              ] |
|                                                                   |
|  Prioritás:                      Felelős (projekt tagok):         |
|  [ MEDIUM                  v ]   [ Nincs kijelölve (opcionális) v]|
|                                                                   |
|                                        [ Mégse ]    [  Mentés  ]  |
+-------------------------------------------------------------------+
```

---

## 3. Wireframe 3 – Validációs és jogosultsági hibaállapot (Validation / Error State)

- **Adatforrás:** `POST /projects/{projectId}/tasks` -> `400 Bad Request` vagy `403 Forbidden` (`ProblemDetails`: `title`, `detail`, `errors`).
- **Kiemelt elemek:**
  - **Primary Action:** `[ Mentés ]` gomb (újrapróbálkozás a javítás után).
  - **Cancel / Back:** `[ Mégse ]` gomb (elveti a szerkesztést).
  - **Feedback:** Piros kiemelés a hibás `title` mező körül (`errors.title`), valamint felső hibaüzenet sáv (`detail`), miközben a már beírt többi mező (`description`, `priority`) megmarad.

```text
+-------------------------------------------------------------------+

|  Új feladat létrehozása                                     [ X ] |
|-------------------------------------------------------------------|
|  [!] Hiba a mentés során: A feladat címének 3 és 120 karakter     |
|      között kell lennie. (Validation Failed)                      |
|-------------------------------------------------------------------|
|  Cím * (3–120 karakter):                                          |
|  [ AB                                                           ] |
|  (!) A cím hossza legalább 3 karakter kell legyen.                |
|                                                                   |
|  Leírás (opcionális):                                             |
|  [ Az OpenAPI 3.1.0 specifikáció elkészítése...                 ] |
|                                                                   |
|  Prioritás:                      Felelős (projekt tagok):         |
|  [ HIGH                    v ]   [ Beci87                     v ] |
|                                                                   |
|                                        [ Mégse ]    [  Mentés  ]  |
+-------------------------------------------------------------------+
```

---

## 4. Mobile-layout viselkedési megjegyzés (< 768px keskeny nézet)

- **Board oszlopok viselkedése:** Keskeny mobilképernyőn a 4 oszlopos vízszintes elrendezés helyett az oszlopok **egymás alá rendeződnek (függőleges stack)**, vagy felül egy **státuszváltó fülsor (Tab bar: `Backlog | In Progress | Review | Done`)** segítségével egyszerre csak egy státusz listája látható, elkerülve a vízszintes görgetést.
- **Create Task űrlap viselkedése:** A modális ablak **teljes képernyős (full-screen sheet)** nézetté alakul; a egymás melletti `Prioritás` és `Felelős` mezők **egymás alá (100% szélességre)** kerülnek, a `[ Mentés ]` és `[ Mégse ]` gombok pedig teljes szélességben, egymás alatt jelennek meg a kényelmes érintéses kezelhetőségért.

---

## 5. Kiegészítő UI-állapotok és Accessibility szabályok (Cross-Layer Review alapján)

- **Loading állapot:** A `[ Mentés ]` gomb megnyomásakor a gomb letiltott (`disabled`) állapotba vált *„Mentés folyamatban...”* szöveggel, megakadályozva a duplikált `POST /projects/{projectId}/tasks` kéréseket.
- **Server Error (`500`) állapot:** Váratlan szerverhiba esetén felső hibaüzenet sáv jelenik meg (*„Váratlan hiba történt a mentés során. Kérjük, próbálja újra!”*), az űrlapon kitöltött adatok elvesztése nélkül.
- **Accessibility (Billentyűzet és képernyőolvasó):**
  - Fókuszsorrend: `Cím -> Leírás -> Prioritás -> Felelős -> Mégse -> Mentés` (`Esc` bezárja az űrlapot).
  - Minden mező explicit `<label>` címkével és hibás esetben `aria-invalid="true"` jelöléssel rendelkezik; a hibaüzenet szövegesen és ikonnal is megjelenik (nem csak piros színnel).
  - Mobil nézetben minden interaktív vezérlő legalább `44x44 px` érintési célmérettel készül.
