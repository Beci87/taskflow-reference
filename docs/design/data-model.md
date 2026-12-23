# Logikai Adatmodell (ERD) és Integritási Szabályok – TaskFlow

- **Diagram kép:** [`data-model.svg`](data-model.svg)
- **Szerkeszthető forrás (Mermaid ERD):** [`data-model.mmd`](data-model.mmd)

## 1. Explicit integritási szabályok (Constraints & Delete Policy)

1. **`UNIQUE` megszorítások:**
   - `USER.email`: Minden regisztrált e-mail címnek egyedinek kell lennie a rendszerben (`UNIQUE(email)`).
   - `MEMBERSHIP(project_id, user_id)`: Kompozit elsődleges kulcs / egyediségi megszorítás biztosítja, hogy egy felhasználó egy projektben legfeljebb egyszer szerepeljen.
2. **`NOT NULL` megszorítások:**
   - Kötelező mezők: `USER.email`, `USER.display_name`, `PROJECT.name`, `MEMBERSHIP.role`, `TASK.project_id`, `TASK.title`, `TASK.status`, `TASK.priority`. (Opcionális, azaz `NULL` lehet: `PROJECT.description`, `TASK.description`, `TASK.assignee_user_id`.)
3. **`FOREIGN KEY` (Külső kulcs) kapcsolatok:**
   - `MEMBERSHIP.project_id -> PROJECT.id` és `MEMBERSHIP.user_id -> USER.id` (a `User–Project` N:M kapcsolat felbontása).
   - `TASK.project_id -> PROJECT.id` (minden feladat pontosan egy projekthez tartozik).
   - `TASK.assignee_user_id -> USER.id` (opcionális felelős hivatkozás).
4. **`CHECK` / Domain megszorítások:**
   - `TASK.title`: Nem lehet üres, és hossza **3 és 120 karakter** között kell legyen (`BR-03`).
   - `MEMBERSHIP.role`: Kizárólag a `{'MEMBER', 'ADMIN'}` értékkészletből vehet fel értéket.
   - `TASK.status`: Kizárólag a `{'BACKLOG', 'IN_PROGRESS', 'REVIEW', 'DONE'}` értékkészletből vehet fel értéket.
   - `TASK.priority`: Kizárólag a `{'LOW', 'MEDIUM', 'HIGH'}` értékkészletből vehet fel értéket.
5. **Törlési szabályok (Delete Policy):**
   - `PROJECT` törlése esetén: **`ON DELETE CASCADE`** a kapcsolódó `MEMBERSHIP` és `TASK` rekordokra (árva feladatok és tagságok elkerülése érdekében).
   - `USER` törlése esetén: **`ON DELETE CASCADE`** a `MEMBERSHIP` rekordokra, viszont **`ON DELETE SET NULL`** a `TASK.assignee_user_id` mezőre, hogy egy felhasználó törlésekor a csapat feladatai ne vesszenek el, csupán felelős nélkül maradjanak.
6. **Alkalmazás-szintű (Domain) integritási szabály:**
   - Ha `TASK.assignee_user_id` nem `NULL`, akkor léteznie kell egy `(TASK.project_id, TASK.assignee_user_id)` rekordnak a `MEMBERSHIP` táblában.

---

## 2. Normalizációs ellenőrzés (1NF – 3NF)

- **Első normálforma (1NF):** Teljesül. Minden entitás rendelkezik egyedi elsődleges kulccsal (`PK`), és minden attribútum atomi (nincsenek többértékű mezők vagy vesszővel elválasztott listák; a N:M kapcsolat a `MEMBERSHIP` táblával lett felbontva).
- **Második normálforma (2NF):** Teljesül. Az egyetlen összetett kulcsú táblában (`MEMBERSHIP(project_id, user_id)`) a nem-kulcs attribútumok (`role`, `joined_at`) a teljes kompozit kulcstól függenek, nem csak az egyik felétől (nincs részleges függőség).
- **Harmadik normálforma (3NF):** Teljesül. Egyetlen táblában sincs tranzitív függőség nem-kulcs attribútumok között (például a `TASK` tábla nem tárolja redundánsan a projekt nevét vagy a felelős e-mail címét, csak a `project_id` és `assignee_user_id` azonosítókat).

---

## 3. Data Dictionary és Privacy / Data-Minimization Megjegyzések (8.2)

| Tábla.Mező | Típus | Kötelező? | Privacy / Data-Minimization besorolás |
| :--- | :--- | :--- | :--- |
| `USER.id` | `UUID` | Igen | Technikai azonosító (nem érzékeny személyes adat). |
| `USER.email` | `VARCHAR(255)` | Igen | **PII (Személyes adat):** Kizárólag bejelentkezéshez és értesítésekhez használt; publikus feladatlistákban nem jelenítjük meg, csak a projekt taglistájában. |
| `USER.display_name` | `VARCHAR(100)` | Igen | **PII (Minimális azonosítás):** Teljes név/lakcím/telefonszám gyűjtése tudatosan mellőzve (data-minimization). |
| `PROJECT.name` | `VARCHAR(120)` | Igen | Üzleti munkaterület neve (csak projekt tagok számára látható). |
| `MEMBERSHIP.role` | `ENUM` | Igen | Jogosultsági szerepkör (`MEMBER` / `ADMIN`). |
| `TASK.title` | `VARCHAR(120)` | Igen | Munkaelem rövid címe (`3–120` karakter). |
| `TASK.description` | `TEXT` | Nem | Munkaelem leírása (figyelmeztetés a felhasználóknak: érzékeny jelszavakat/titkokat ne írjanak ide). |
| `TASK.assignee_user_id` | `UUID` | Nem | Hivatkozás a felelős `USER.id` azonosítójára (`ON DELETE SET NULL`). |
