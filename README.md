# HandyGe

Маркетплейс бытовых мастеров (сантехник, электрик, мебельщик) для Тбилиси.
Клиент находит мастера, бронирует визит, платит через приложение.

**Учебный проект.** Цель — не выпустить продукт, а пройти полный цикл энтерпрайз-разработки:
дискавери, доменное моделирование, ADR, вертикальные срезы, конкурентность на реальной БД,
офлайн, нативный модуль, релизный контур. Технические решения местами намеренно сложнее
коммерчески оправданных; каждый такой размен записан в соответствующем ADR.

## Статус

**Этап 0 из 10.** Кода нет, схема данных не утверждена, продуктовые вопросы открыты.
Текущий срез — `docs/roadmap.md`, задачи — в GitHub Issues.

## Запуск

Пока нечего запускать. Целевое состояние после этапа 3:

```bash
git clone … && cd handyge
docker compose up -d     # postgis, redis, minio, mailhog
pnpm install && pnpm dev
```

## Куда смотреть

| | |
|---|---|
| Что за проект и зачем | `docs/product/` |
| **Что мешает начать** | `docs/product/open-questions.md` |
| Термины | `docs/glossary.md` |
| Принятые решения | `docs/adr/` |
| Как здесь работают | `CONTRIBUTING.md` |
| Какие бывают документы | `docs/README.md` |
| Инструкции для Claude Code | `CLAUDE.md` |
| План этапов | `docs/roadmap.md` |

## Стек

Мобилка — Expo с prebuild, Expo Router, TanStack Query, Zustand.
Бэкенд — NestJS, Drizzle, Postgres 16 с PostGIS и btree_gist, Redis с BullMQ.
Админка — Next.js. Контракт — zod в `packages/contracts`, из него генерируется OpenAPI
и типы клиента. Монорепа на pnpm workspaces.

Часть решений ещё не утверждена — актуальный список в `docs/product/`
и в стартовом брифе `docs/project.md`. Утверждённые переезжают в `docs/adr/`.

## Структура

```
apps/       mobile (Expo) · api (NestJS) · admin (Next.js)
packages/   contracts (zod, источник правды) · api-client (генерируется)
docs/       product · domain · adr · spikes · postmortems · ops
infra/      docker-compose.yml
```

Каталоги `apps/`, `packages/` и `infra/` появятся на этапе 3.
