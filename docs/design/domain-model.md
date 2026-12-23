# Domain Vocabulary és Entitásmodell – TaskFlow

Ez a dokumentum a TaskFlow alaprendszer közös domain fogalomtárát, a kiválasztott alapentitásokat és a kötelező üzleti invariánsokat rögzíti a 4. heti tervezési fázishoz (DBMS-független szemléletben).

## 1. Domain Glossary (Közös fogalomtár)

| Fogalom | Meghatározás |
| :--- | :--- |
| **User (Felhasználó)** | A rendszerbe regisztrált és hitelesített személy, aki egy vagy több projekt tagja lehet, illetve feladatok felelőseként jelölhető ki. |
| **Project (Projekt)** | Önálló munkaterület, amely összefogja egy csapat feladatait és a hozzáféréssel rendelkező tagokat. |
| **Membership (Tagság)** | Domain-jelentéssel bíró kapcsolat egy `User` és egy `Project` között, amely meghatározza a felhasználó adott projektben betöltött szerepkörét. |
| **Task (Feladat)** | Egy konkrét projekthez tartozó, nyomon követhető munkaelem, amelynek van címe, életciklus-állapota és opcionális felelőse. |
| **Assignee (Felelős)** | Az a projekt tag (`User`), aki egy adott `Task` elvégzéséért felelős. |

---

## 2. Kiválasztott entitások és kulcsattribútumok

### 2.1 `User`
- **Önálló identitás és életciklus:** Igen (saját azonosítóval és fiók-életciklussal rendelkezik).
- **Kulcsattribútumok:** `id`, `email` (egyedi), `display_name`, `created_at`.

### 2.2 `Project`
- **Önálló identitás és életciklus:** Igen (önállóan létrehozható, módosítható és archiválható/törölhető).
- **Kulcsattribútumok:** `id`, `name` (kötelező), `description` (opcionális), `created_at`.

### 2.3 `Membership`
- **Önálló identitás és életciklus:** Igen (nem pusztán technikai kapcsolótábla, mert saját attribútuma a szerepkör és a csatlakozás ideje, és külön életciklusa van a projekten belül).
- **Kulcsattribútumok:** `project_id`, `user_id`, `role`, `joined_at`.

### 2.4 `Task`
- **Önálló identitás és életciklus:** Igen (önálló állapotátmeneteken megy keresztül).
- **Kulcsattribútumok:** `id`, `project_id` (kötelező), `title` (kötelező), `description` (opcionális), `status`, `priority`, `assignee_user_id` (opcionális), `created_at`, `updated_at`.

---

## 3. Értékkészletek (Enums) és változási szabályok

### 3.1 `Membership.role`
- **Engedélyezett értékek:** `MEMBER`, `ADMIN`
- **Változási szabály:** Új tag hozzáadásakor alapértelmezett szerepkör a `MEMBER`. Szerepkört módosítani (`MEMBER <-> ADMIN`) kizárólag a projekt egy meglévő `ADMIN` tagja jogosult (`BR-02`), és minden projektben maradnia kell legalább egy aktív `ADMIN` felhasználónak.

### 3.2 `Task.status`
- **Engedélyezett értékek:** `BACKLOG`, `IN_PROGRESS`, `REVIEW`, `DONE`
- **Változási szabály:** Új feladat létrehozásakor a kezdőállapot mindig `BACKLOG`. A `DONE` állapotba lépés csak akkor engedélyezett, ha a feladatnak van kijelölt felelőse (`assignee_user_id` nem üres, `BR-01`).

### 3.3 `Task.priority` (Value / attribútum)
- **Engedélyezett értékek:** `LOW`, `MEDIUM`, `HIGH`
- **Megjegyzés:** Nem önálló entitás, mert nincs saját életciklusa vagy külön azonosítója – pusztán a `Task` egyik leíró attribútuma.

---

## 4. Fontos üzleti invariánsok (Business Invariants)

1. **Projekt-tagsági invariáns (Assignee szabály):** Egy `Task` felelőse (`assignee_user_id`) opcionális lehet (`null`), de ha meg van adva, akkor az adott felhasználónak kötelezően rendelkeznie kell egy létező `Membership` rekorddal a feladat `project_id` projektjéhez. *(Ezt a backend domain/service rétegének minden létrehozáskor és módosításkor validálnia kell.)*
2. **Egyedi tagsági invariáns:** Egy felhasználó egy adott projekthez legfeljebb egyszer tartozhat (`UNIQUE(project_id, user_id)`).
3. **Kötelező projekt-hozzárendelés:** Árva `Task` nem létezhet; minden feladatnak pontosan egy létező `Project`-hez kell tartoznia.
4. **Cím érvényességi invariáns:** A `Task.title` mező nem lehet üres, és hossza 3–120 karakter között kell legyen (`BR-03`).

---

## 5. Elvetett vagy későbbre halasztott entitásjelöltek (Scope-fegyelem)

- **`Comment` és `Attachment` (Elhalasztva):** Bár szerepelnek a későbbi tervekben, a 4. heti minimális alapmodellből tudatosan kimaradnak, hogy először a projekt–tagság–feladat magmodell stabilizálódjon.
- **`Tag / Label` entitás (Elvetve ebben a fázisban):** Külön `Tag` entitás és N:M kapcsolótábla helyett jelenleg elegendő a `Task` saját `priority` attribútuma, elkerülve a felesleges sémabonyolítást.
- **`AuditLog` entitás (Elvetve önálló domain entitásként):** Az állapotváltozások naplózása technikai/infrastrukturális követelmény (`NFR-06`), nem pedig a felhasználók által közvetlenül kezelt üzleti domain entitás.
