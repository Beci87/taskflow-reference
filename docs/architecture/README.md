# TaskFlow – Rendszerarchitektúra Dokumentáció

Ez a könyvtár a TaskFlow rendszer magas szintű architekturális döntéseit, struktúráját és dinamikus működését foglalja össze.

## 1. Dokumentumok és Diagramok

- **Architecture Drivers:** [`drivers.md`](drivers.md) – A rendszerszerkezetet meghatározó nem-funkcionális követelmények és korlátok (`AD-01`–`AD-06`).
- **C4 System Context Diagram:** [`context.svg`](context.svg) ([forrás: `context.mmd`](context.mmd)) – A TaskFlow rendszerhatára, közvetlen felhasználói és külső rendszerei.
- **C4 Container Diagram:** [`container.svg`](container.svg) ([forrás: `container.mmd`](container.mmd)) – A rendszer fő alkalmazás- és adattároló egységei (`Web UI`, `Application / API`, `Relational Database`).
- **Belső modulok és függőségi szabályok:** [`modules.md`](modules.md) – A backend domain moduljai (`Identity & Access`, `Projects`, `Tasks`, `Comments`, `Notifications`) és az explicit dependency rule-ok.
- **Dinamikus nézet (Feladatlétrehozás):** [`dynamic-create-task.svg`](dynamic-create-task.svg) ([forrás: `dynamic-create-task.mmd`](dynamic-create-task.mmd)) – Szekvenciadiagram a sikeres (`Happy path`) és jogosulatlan (`Negatív ág`) esetről.
- **Architekturális alternatívák:** [`alternatives.md`](alternatives.md) – A Moduláris Monolit és a Szolgáltatásalapú architektúra összevetése (trade-off analysis).

## 2. Architecture Decision Records (ADR)

- **[ADR-001: Moduláris monolit architektúra alkalmazása](adr/0001-modular-monolith.md)** – *Status: Accepted*

## 3. Architecture Review Összegzés (3. hét)

- **Review megállapítás (homályos / vitatható pont):** A `context.mmd` (System Context) diagramban az *E-mail Értesítő Szolgáltatás* külső rendszerként jelent meg, miközben a `docs/requirements.md` 2. fejezetében a külső e-mail-integráció az *Out of scope* listán szerepelt, ami ellentmondást okozott a rendszerhatár értelmezésében.
- **Elvégzett javítás:** A `context.mmd` diagramot és az exportált `context.svg` ábrát frissítettük úgy, hogy egyértelműen jelezze: az e-mail értesítés a jelenlegi fázisban opcionális / jövőbeli bővítési pont, az alapértelmezett hitelesítés pedig beépítetten működik.
