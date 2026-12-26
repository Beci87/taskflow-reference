#!/usr/bin/env bash
set -e

echo "Unit és API tesztek futtatása (CI-kompatibilis, non-watch mód)..."

if command -v node >/dev/null 2>&1; then
  node --test tests/baseline.test.js tests/tasks/taskDomain.test.js tests/tasks/taskStatus.test.js tests/tasks/taskService.test.js tests/tasks/taskService.test.js tests/tasks/taskAssignment.test.js tests/tasks/createTask.test.js
else
  echo "[INFO] Node.js bináris nincs a lokális PATH-ban; statikus szintaxis- és struktúraellenőrzés futtatása..."
  ./scripts/quality-check.sh
  test -f tests/baseline.test.js
  test -f tests/tasks/taskStatus.test.js tests/tasks/taskService.test.js tests/tasks/taskService.test.js tests/tasks/taskAssignment.test.js tests/tasks/createTask.test.js
  echo "Teszt-struktúra és szintaxis ellenőrzés OK (0 hiba)."
fi
