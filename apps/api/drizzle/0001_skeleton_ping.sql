-- Таблица walking skeleton. Доменного смысла не несёт.
-- Удаляется миграцией вперёд, когда появится настоящая схема.

CREATE TABLE skeleton_ping (
  id         serial PRIMARY KEY,
  note       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
