# Környezeti Konfiguráció és Secrets Kezelés – TaskFlow

Ez a dokumentum a TaskFlow konténerizált (`Docker` + `Docker Compose`) indításához szükséges konfigurációs változókat és titokkezelési szabályokat rögzíti.

## 1. Környezeti változók szerződése (`.env.example`)

| Változó neve | Kötelező / Alapértelmezett | Érzékeny? | Leírás |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | `development` | Nem | Alkalmazás futási módja (`development` / `production`). |
| `APP_ENV` | `development` | Nem | Környezet azonosítója a `/health` válaszban és naplókban. |
| `API_PORT` | `3000` | Nem | A gazdagépen (host) publikált HTTP port. |
| `PORT` | `3000` | Nem | A konténeren belüli alkalmazásport. |
| `DB_HOST` | `db` | Nem | Az adatbázis service DNS neve a Compose hálózaton belül (tilos a `localhost` vagy fix IP). |
| `DB_PORT` | `5432` | Nem | PostgreSQL belső port. |
| `POSTGRES_DB` | `taskflow` | Nem | A létrehozandó adatbázis neve. |
| `POSTGRES_USER` | `taskflow_user` | Nem | Adatbázis-felhasználónév. |
| `DB_PASSWORD_FILE` | `/run/secrets/db_password` | Nem (csak útvonal) | A Docker secret fájl konténeren belüli elérési útja. |

## 2. Secrets kezelése (`secrets/db_password.txt`)
- Valódi jelszavak és titkok **soha** nem kerülnek a Git repositoryba vagy a Docker image rétegekbe (`.gitignore` és `.dockerignore` tiltja a `.env` és `secrets/*` fájlokat).
- Fejlesztői indítás előtt hozzuk létre a helyi titkos jelszófájlt:
  ```bash
  cp .env.example .env
  echo "valassz_egy_fejlesztoi_jelszot" > secrets/db_password.txt
  ```
- A `compose.yaml` a `db` és `api` service-ekhez csatolja a `db_password` secretet, amelyet a PostgreSQL (`POSTGRES_PASSWORD_FILE`) és a Node.js alkalmazás (`src/server.js`) fájlból olvas be futásidőben.

## 3. Clean-room (friss klón) indítási és ellenőrzési lépések
1. `cp .env.example .env`
2. `echo "dev_local_pw_2026" > secrets/db_password.txt`
3. `docker compose config` (szintaxis és változó-behelyettesítés ellenőrzése)
4. `docker compose up --build -d` (stack felépítése és indítása)
5. `docker compose ps` és `curl -i http://localhost:3000/health` (egészségi állapot és smoke check)
6. `docker compose down` (leállítás az adatok megőrzésével; `down -v` csak tudatos adatbázis-törléshez!)
