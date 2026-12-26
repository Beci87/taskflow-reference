# 6. heti Evidence – Docker, Compose és Konfigurációs Higiénia

- **Pull Request (Squash merged):** `#15` – `feat(docker): 6. heti multi-stage Dockerfile, Compose stack, healthcheck és secrets dokumentáció`
- **Megvalósított artifactok:**
  - Multi-stage `Dockerfile` (`node:24-alpine`, `builder` + `non-root runtime` `USER node` felhasználóval) és build context védelem (`.dockerignore`).
  - Deklaratív `compose.yaml` (`api` + `postgres:17-alpine` `db` service, `pg_isready` és `/health` healthcheck, `service_healthy` függőség, `taskflow_pgdata` named volume, valamint `/run/secrets/db_password` titokkezelés).
  - Verziózható `.env.example` és részletes clean-room indítási útmutató (`docs/configuration.md`, `README.md`).
- **Környezet és Clean-room ellenőrzés megjegyzés:** Lokális/egyetemi környezeti korlátok (Docker Desktop démon hiánya a kliensgépen) miatt a konfigurációs szerződés, a secret kizárás (`git status` tesztfájllal), a fájlstruktúra és a szintaktikai ellenőrzés (`./scripts/quality-check.sh`) statikus validációval lett igazolva.
- **Tanulság (2–3 mondat):** A `.gitignore` és `.dockerignore` tudatos szétválasztása megakadályozza, hogy lokális titkok vagy felesleges fejlesztői fájlok bekerüljenek akár a Git történetbe, akár a Docker image rétegeibe. A multi-stage build és a Compose healthcheckek kombinációja pedig garantálja, hogy az alkalmazás biztonságos, nem-root környezetben és csak az adatbázis teljes készenléte után induljon el.
