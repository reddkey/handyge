# Стек: исходные заметки

**Это сырьё, а не решения.** Перечень технологий, которые упоминались в первоначальной
идее проекта. Ничего не выбрано и не обосновано. Этап 3 собирает стек заново и не обязан
следовать этому списку — документ существует, чтобы исходные мысли не потерялись.

Там, где вариантов было несколько, они перечислены рядом. Какой из них лучше и почему —
вопрос этапа 3.

## Мобильное приложение

- Expo с prebuild (CNG) — не bare React Native, не Expo Go
- Expo Router — файловый роутинг, типизированные роуты, deep и universal links
- Оформление: NativeWind · Unistyles · голый StyleSheet
- TanStack Query для серверного состояния, Zustand для клиентского
- New Architecture

## Контракт между фронтом и бэком

- zod-схемы в `packages/contracts` как источник правды
- `nestjs-zod` генерирует OpenAPI, из OpenAPI генерируются клиентские типы
- Проверка рассинхрона в CI
- Рассматривались также: tRPC · GraphQL отдельным BFF под ленту и поиск

## Бэкенд

- NestJS
- ORM: Drizzle · Prisma
- Postgres 16+ с PostGIS и btree_gist, образ `postgis/postgis`
- Redis и BullMQ — нотификации, вебхуки с ретраями, отложенные напоминания, снятие холдов
- S3 или MinIO — фото
- Реалтайм: SSE на статусы заказа · чистый `ws` через Nest gateway · Socket.IO
- Auth: свой модуль с OTP на `+995`, короткий access и ротируемый refresh, хранение
  в SecureStore. Рассматривались Clerk и Supabase

## Веб-админка

- Next.js
- RTK Query

## Офлайн

- Локальное хранилище: expo-sqlite с Drizzle · WatermelonDB
- MMKV — токены и флаги
- Очередь мутаций пишется руками: ключ идемпотентности, версионирование строк,
  стратегия разрешения конфликтов

## Карты

- react-native-maps с supercluster — клиентская кластеризация
- MapLibre с векторными тайлами
- Серверная агрегация по zoom через PostGIS

## Нативные возможности

- `expo-location` и геофенсинг — «мастер выехал», «мастер подъехал»
- `expo-notifications` с категориями и action-кнопками
- Свой Expo Module на Swift и Kotlin — нативное сжатие фото с прогрессом
- `expo-task-manager` — фоновая доотправка

## Тесты

- Testcontainers с настоящим Postgres
- Конкурентный тест на двойное бронирование
- Jest, React Native Testing Library, MSW — мобилка
- E2E: Maestro · Detox

## Доставка

- EAS Build, EAS Submit, EAS Update
- GitHub Actions, Docker, docker-compose на локальный контур
- Fastlane
- Sentry с source maps
