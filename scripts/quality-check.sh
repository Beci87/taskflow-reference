#!/usr/bin/env bash
set -e

echo "Kódminőség és formázás ellenőrzése (.editorconfig szabályok alapján)..."

# 1. Trailing whitespace (sor végi felesleges szóköz) ellenőrzése a forrásfájlokban
if grep -rnE "[[:blank:]]+$" src/ tests/ scripts/ 2>/dev/null; then
  echo "[HIBA] Felesleges szóköz található a sor végén!"
  exit 1
fi

# 2. Tabulátor karakter ellenőrzése (csak szóköz engedélyezett)
if grep -rn $'\t' src/ tests/ scripts/ 2>/dev/null; then
  echo "[HIBA] Tabulátor karakter található a forráskódban!"
  exit 1
fi

# 3. Kötelező fájlok meglétének ellenőrzése
test -f .editorconfig
test -f src/tasks/taskDomain.js

echo "Quality check OK: minden formázási és struktúra-ellenőrzés sikeres (0 hiba)."
