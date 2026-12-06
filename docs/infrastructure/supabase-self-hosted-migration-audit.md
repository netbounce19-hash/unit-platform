# UNIT: аудит миграции Supabase Cloud → Supabase Self-Hosted в РФ

Дата: 6 декабря 2026 года. Источник: Unit Creative, Cloud, регион eu-west-1. Текущая точка входа: [UNIT на Beget](https://unit.45-12-238-136.sslip.io). Аудит проверяет состояние и готовность плана. Решение о переключении — **NO-GO до репетиции восстановления, фиксации версии приложения и закрытия критериев приёмки**.

Проверены GitHub refs, выборочные SHA-256 исходников Beget, OCI-метаданные запущенного контейнера, HTTPS health, каталоги PostgreSQL, журнал миграций, публичные настройки Auth и инвентарь Edge Functions. Из Cloud прочитаны только метаданные и агрегаты. Секреты, содержимое пользовательских таблиц, токены, имена объектов, файлы и содержимое календаря в отчёт не включены.

## Блокирующие риски

| Риск | Что снимает блокировку |
| --- | --- |
| Запущенный образ нельзя связать с коммитом | Воспроизводимая сборка утверждённого Git baseline и сохранённый rollback-образ. |
| Cloud опережает main, а аудиоветку нельзя применять целиком | Сверенный список 27 миграций, schema diff и явное исключение трёх экспериментальных версий. |
| Несовпадение Storage/Auth схем, прав или объекта с метаданными | Replay/restore в настоящем PG17 стеке, проверки через HTTP от имени всех ролей, контрольные суммы файлов. |
| Потеря доступа после смены endpoint и ключей | Тест SMTP, redirects, нового логина/refresh и выпуска signed URLs. |
| Единственный хост и неподтверждённое восстановление | Отдельный target, независимый backup и замеренный restore drill. |
| Записи расходятся после rollback | Freeze, единый активный backend и заранее согласованный способ переноса дельты. |

## 1. Развёрнутая версия и Beget

| Параметр | Наблюдение |
| --- | --- |
| Приложение | `unit-app-1` healthy, внутренний 8080, `/api/health` по HTTPS вернул 200 и `{"ok":true}`. Публичный JS содержит endpoint Unit Creative Cloud. Health подтверждает запуск приложения, а не доступность всех подсистем. |
| Точный образ | `unit-app@sha256:8690301d867ef808de34ada133f7d4c2f7020d2c200adf2f24e5ad0fb092697f`, собран 3 декабря в 21:03 UTC, Next BUILD_ID `w899kCbGeg5UHXPYzH_lc`, Node 22.23.5. Digest зафиксирован у локального образа, доступность в registry не подтверждена. |
| Точный Git-коммит | **Не установлен по имеющимся артефактам.** У образа нет `org.opencontainers.image.revision`, в `/opt/unit` нет `.git`. Выборочное сравнение файлов приложения и deployment с GitHub показало расхождения с `main`, showcase, private-audio и marketing landing. В дереве на сервере присутствуют landing/waitlist и подрядчики. Хеши текущего дерева не доказывают, что файлы идентичны исходникам сборки 3 декабря. Vercel-ревизия не является доказательством для Beget. |
| Хост | Ubuntu 24.04 по пакетам Docker, 2 vCPU, 3915 MiB RAM, swap 0, корневой раздел 38 GiB, свободно 24 GiB. Docker 29.1.3, Compose 2.40.3. |
| Входящий трафик | Caddy (`caddy:2-alpine`), TCP 80/443, UDP 443. В активном Caddyfile временный HTTPS-хост и отдельный HTTP-хост по IP ведут в приложение. SSH слушает TCP 22. Контейнеров Supabase/воркера в запущенном стеке нет. |
| Хранилище Beget | `unit_caddy_data` → `/data`, `unit_caddy_config` → `/config`. Приложение: bind `/opt/unit-data/waitlist` → `/app/waitlist` (RW), `deploy/beget/runtime` → `/app/runtime` (RO, снимок календаря). Compose использует `unless-stopped` и `json-file`. |
| Backup | В видимых системных таймерах и root crontab нет задания backup UNIT. Временные архивы исходников и прежние образы не подтверждают backup БД, Storage или waitlist. Снимки в панели Beget, Cloud backup/PITR, сроки хранения и успешный restore не подтверждены. |

Локальные `Dockerfile`, `deploy/beget/compose.yaml` и `Caddyfile` описывают самостоятельный запуск Next.js, но локальный Compose и Caddyfile отличаются от сервера, а этих файлов нет в `origin/main`. Для следующего релиза собрать каноническое дерево в Git, зафиксировать OCI revision и digest, хранить исходники сборки, непубличные настройки и образ предыдущего релиза отдельно. Публичные `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` и `NEXT_PUBLIC_SITE_URL` встраиваются при сборке, поэтому переключение backend требует нового образа.

## 2. Зависимости приложения

| Компонент | Зависимость и что проверить |
| --- | --- |
| Auth | `lib/supabase/client.ts`, login/signup, `AuthGate`, `LabelGate`, contractor/invite. Email/password, подтверждение email, сброс, сессии, `getUser`, клиентский refresh. В Cloud signup включён, autoconfirm выключен, публичный Auth endpoint показывает только email. В коде есть условная OAuth-интеграция; провайдеры и callback проверяются отдельно при намерении их включить. |
| Data API и RLS | `lib/supabase/*`, `app/api/production/studio`: профили, организации и memberships, артисты, задачи, релизы, бюджеты, сообщения, strategy/promo, статистика, royalties, scouting, подрядчики. API студии валидирует bearer через Auth и ходит в БД от имени пользователя. В Cloud найдено 82 политики в public, 12 в storage, 4 в private_audio. Сверить операции и выдачу прав, включая restrictive policies, триггеры и grants на колонки. |
| RPC | Лейбл и доступ: `create_label_org`, `accept_artist_invite`, `org_team`, `team_invite_info`, `accept_team_invite`, `grant_asset_to_org`, `revoke_asset_org_grant`, `attach_asset_to_release`. Продукт: `my_release_promo`, `public_label`, `submit_demo`. Подрядчики: `create_production_contractor_invite`, `lookup_production_contractor_invite`, `accept_production_contractor_invite`. Отдельно есть условные `request_playback_variant`, `media_*`, `audio_gateway_*` и `audio_sharing_preparation` для локального аудиоконтура. |
| Storage | `lib/supabase/uploads.ts`, `demos.ts`, `cabinet.ts`, `assetGrants.ts`, `label.ts`: приватные файлы, демо, обложки, документы и signed URLs. `artist-files`: 13 объектов, 67 794 472 байта, максимум 40 642 604 байта по Storage metadata. `audio-playback` приватный и пустой. У обоих бакетов отдельные MIME/size overrides отсутствуют. Глобальный лимит Cloud не проверен. Именованные ключи объектов и UUID владельцев сохранять. |
| TUS | `tus-js-client` идёт на `<api>/storage/v1/upload/resumable` через публичный API hostname. Это совместимо по модели URL с self-hosted gateway. Клиент использует чанки 6 MiB. Проверить CORS и заголовки, проксирование POST/HEAD/PATCH/OPTIONS, лимиты тела и таймауты на всех слоях, восстановление после разрыва, корректный HTTPS Location и обновление JWT. Незавершённые uploads на старом host завершить до freeze или начать заново на новом. |
| Realtime / Edge Functions | Публикация `supabase_realtime` в Cloud есть, опубликованных таблиц нет. В просмотренных `app/lib/components` нет подписок через `.channel()` или вызовов `functions.invoke`. Чаты и карточки обновляются polling/hooks. Инвентарь Cloud Edge Functions пуст. |
| Служебные credentials | Браузер использует публичный ключ. Текущие имена переменных app-контейнера не содержат service role или ключей Google. Локальные аудиомодули ожидают `UNIT_TEST_SUPABASE_URL`, `UNIT_TEST_SUPABASE_SERVICE_ROLE_KEY`, флаги disposable и отдельные HMAC-ключи гейтвея. Секреты целевой БД/Auth/SMTP/Storage хранить вне Git и build args. Публичный ключ не заменять service role. |
| Соседние зависимости | Waitlist и снимок Google Calendar хранятся вне Supabase. Проверить mount, резервирование и сохранность после нового образа. Сторонние HTTPS-ссылки в Production остаются внешними, перенос базы не переносит доступ или содержимое по ним. |

Ориентиры: [TUS в Supabase](https://supabase.com/docs/guides/storage/uploads/resumable-uploads), [Self-Hosted Docker](https://supabase.com/docs/guides/self-hosting/docker).

## 3. Сверка миграций

Сверка по версии и имени в `supabase_migrations.schema_migrations`, а для исторических переименований — по ранее проверенной карте сопоставления. Совпадение ID само по себе не доказывает совпадение текущей схемы с SQL файла. Перед восстановлением повторить schema diff объектов, владельцев, политик, привилегий и триггеров.

| Набор | Всего | Есть в Cloud по версии | Отличия |
| --- | ---: | ---: | --- |
| GitHub `main` (`f997ee781a09f70a70f3d03137028f6c409ce3da`) | 19 | 19 | Cloud содержит ещё 8 версий. |
| GitHub `feat/private-audio-access-gateway` (`d884ce1d432b38e3d01975992b3583cadf137abd`) | 27 | 25 | Две версии есть только в ветке, две подрядные версии есть только в Cloud относительно ветки. |
| Локальное дерево на момент аудита | 30 | 27 | Все 27 облачных ID находятся в дереве. Ещё три локальных миграции в Cloud отсутствуют. |

- Сверх `main` применены восемь: `20260827094014 guard_task_fields`, `20260915144716 royalty_paid_not_to_draft`, `20261122101423 private_audio_db_security`, `20261122111038 asset_access_isolation`, `20261122115339 asset_owner_returning_access`, `20261122124948 reconcile_cloud_legacy_history`, `20261201183158 production_contractor_accounts`, `20261201183518 restrict_contractor_function_execution`. Первые шесть есть в опубликованной private-audio ветке. Две подрядные SQL-версии присутствуют локально, в проверенных GitHub ветках их нет.
- **Не применены в Cloud:** `20261122175310 optimized_audio_media_pipeline`, `20261122184634 private_audio_access_gateway` (обе в GitHub ветке), `20261122202219 artist_audio_sharing_preparation` (локально). Их следует исключить из миграции текущего кабинета. На живой БД нет очереди media и роли `unit_audio_gateway`.
- Историческая карта `supabase/operations/asset-access/cloud-history-map.json` в ветке аудиогейтвея фиксирует оба legacy патча и заменённые ID. Старые ID с изменённым именем файла отсутствуют в текущем журнале Cloud, соответствующие repo ID присутствуют. Reconciliation выравнивает `messages.attachment` и default `messages.body`. Не проигрывать старый SQL повторно и не запускать общий `db push` из рабочей копии. В базу восстановления переносится зафиксированный и проверенный baseline, а история миграций проверяется отдельно.

## 4. PostgreSQL 17, приватные схемы и Media Pipeline

Cloud сообщает SQL PostgreSQL **17.6**, сборка платформы **17.6.1.147**. Размер базы по каталогу 15 371 411 байт. Установлены `plpgsql`, `pg_stat_statements`, `uuid-ossp`, `pgcrypto`, `supabase_vault`. Для цели выбрать совместимый образ **supabase/postgres 17** по официальному рецепту PG17, с поддерживаемым патчем и фиксированным digest. Зафиксировать версии GoTrue, Storage API, PostgREST и gateway как проверенный набор. Совпадение major PostgreSQL не гарантирует совпадения платформенных схем и версий расширений.

- `private_audio` содержит playback variants, share links, playback sessions, play events. Все четыре таблицы под RLS. Роль `unit_audio_backend` без LOGIN/BYPASSRLS. `asset_access` содержит `release_cover_objects` под RLS и вспомогательные функции политик. Сохранить владельцев функций, `search_path`, EXECUTE/USAGE и restrictive Storage policies. Проверить фактический список exposed schemas в целевом PostgREST, оставив клиентские RPC в public и приватные схемы вне Data API. Для `public.audio_share_link_metadata` Cloud показывает SELECT для authenticated и отсутствие SELECT для anon. Перед переносом проверить видимые строки и колонки от имени разных аккаунтов, поскольку у представления отдельная модель прав и учёт RLS нельзя выводить из одного GRANT.
- `auth`, `storage`, `realtime`, `vault`, `graphql`, `graphql_public`, `extensions` зависят от платформенных сервисов. Создать их официальным Bootstrap цели. Сопоставить `auth.schema_migrations` и `storage.migrations`, служебные таблицы, колонки, ограничения и расширения. В Cloud `storage.objects` уже содержит поля версионирования (`archived_at`, `is_delete_marker`, `is_versioned`), активных версионированных объектов и delete markers нет. Проверить совместимость метаданных, в том числе `owner_id`, `version` и связи с `asset_access`. Проверить ссылки на Vault и hooks по определениям и настройкам без чтения секретов. Если используются, воссоздать credentials через защищённый канал.
- **Media Pipeline остаётся отдельной фазой.** `workers/audio` запускает Node + FFmpeg/ffprobe, использует Storage HTTP и RPC очереди, временные файлы, leases/fencing и cleanup. Он принимает исключительно disposable localhost Supabase с demo-issuer; gateway также требует localhost, изолированные HMAC и доверенный прокси. Запущенный образ не содержит FFmpeg по PATH. Для реального запуска нужен отдельный проект изменения кода, credentials с узкими правами, сетевые/ресурсные лимиты, повторные задачи и проверка Range 206/416, запрета доступа к оригиналу, revoke/rotate и завершения worker после сбоя. Не использовать тестовые флаги и ключи в целевом стеке.

Документация: [восстановление Cloud в Self-Hosted](https://supabase.com/docs/guides/self-hosting/restore-from-platform), [Postgres 17](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17), [официальный Compose](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml).

Проверка аудита: в PGlite 0.3.14 (PostgreSQL 17.5) прошли существующие suites `tests/cabinet/shared-data.mjs`, `tests/contractors/access.mjs` и `supabase/tests/asset-access/run.mjs` на синтетических данных. Это подтверждает SQL replay полного локального набора и проверенные сценарии доступа, включая сохранение прежних ID/путей и явные grants. В тесте минимальные заглушки Auth/Storage. Версия target Docker, SMTP, S3, PostgREST, TUS и перенос реальных файлов этой проверкой не сертифицированы.

## 5. Настройки переноса

| Область | Действия в утверждённой фазе |
| --- | --- |
| Пользователи и доступ | Перенести поддерживаемые записи `auth.users` и `auth.identities` с UUID, password hashes, отметками подтверждения и связями с профилями, memberships, артистами и подрядчиками. Проверить триггер `on_auth_user_created`, чтобы восстановление не дублировало профили. Согласовать судьбу Auth sessions, refresh tokens, MFA и незавершённых подтверждений. Планировать повторный вход с новыми ключами и доменом. |
| JWT и ключи | Выпустить новые target keys и согласовать их между Auth, Storage, gateway и PostgREST. Выбрать режим legacy или publishable/secret по совместимости образов и клиента. Проверить issuer/audience и служебные роли. Пароли БД, JWT/JWKS private keys и refresh tokens остаются в защищённом контуре. |
| Почта и redirect | По Cloud dashboard сверить текущие Site URL, redirect allowlist, SMTP sender/provider, templates, rate limits и возможные hooks. Публичный `/auth/v1/settings` их не раскрывает. На цели задать стабильные HTTPS origins для приложения и API, согласовать `SITE_URL`, `API_EXTERNAL_URL`, `SUPABASE_PUBLIC_URL`. Разрешить реально используемые `/login`, `/account`, `/reset-password`, `/invite/*`, `/join/*`, `/contractor/invite/*` после проверки canonical релиза, wildcard ограничивать конкретным origin/path. Проверить доставку SMTP, SPF/DKIM/DMARC, ссылку подтверждения и recovery. |
| Buckets и объекты | Перенести параметры бакетов и RLS, затем байты отдельным поддерживаемым Storage API/S3-потоком. Не вставлять фиктивные object rows и не путать Postgres dump с файлами. Выбрать стратегию для object metadata: проверить, как копирование сохраняет ownership/content-type и создаёт служебную metadata на цели. Сверить указатели по bucket/path, контрольные суммы и компактный манифест в закрытом контуре. Старые signed URLs требуют перевыпуска. |

Источник: [официальное копирование Storage objects](https://supabase.com/docs/guides/self-hosting/copy-from-platform-s3).

## 6. Ресурсы, постоянные данные и восстановление

Форма параметров для обсуждения цели: [безопасный шаблон](supabase-self-hosted.env.example). Он не подключён к сборке или Compose.

Официальный минимум полного стека составляет 2 ядра, 4 GB RAM и 40 GB SSD, рекомендованы 4 ядра, 8 GB+ и 80 GB+ SSD. Текущий Beget уже несёт Next.js/Caddy и имеет 24 GiB свободного места без swap. Для первого этапа предложен отдельный хост в РФ **4 vCPU, 8 GiB RAM, 100 GiB SSD**, с независимой зашифрованной копией в РФ. Это стартовая оценка, которую уточняют нагрузочным прогоном, ростом Storage, WAL, логами, Docker layers и запасом на восстановление. FFmpeg при включении вынести в отдельный ограниченный worker. Проверить сетевую доступность SMTP, DNS, provisioning образов, исходящий HTTPS и пропускную способность до хранилища. [Требования Supabase Docker](https://supabase.com/docs/guides/self-hosting/docker#system-requirements).

- В цель заложить постоянные volumes/bind mounts для PGDATA (включая WAL или отдельный управляемый том с ним), Storage file backend или приватный S3 в РФ, Caddy data/config. Инвентаризировать и резервировать waitlist, runtime snapshot, зашифрованные настройки/ключи и manifest образов. Studio, DB и pooler закрыть от публичного интернета. Публично выставить HTTPS-прокси API с нужными маршрутами Auth/Data/Storage.
- До переключения сделать логический экспорт роли/схема/данные по официальному процессу с проверенной версией CLI и PG17 инструментов, исключая конфликтующие managed roles. Отдельно снять журнал миграций, инвентарь прав и объектный манифест. С бэкапами обращаться как с production-данными. Зафиксировать общий момент консистентности БД и файлов через freeze или сверенный snapshot + дельту. Не использовать временные артефакты Beget как единственный backup.
- Восстановление репетировать на пустом стеке. Порядок: bootstrap → роли и расширения → схема и grants → Auth/данные → перенос файлов и проверка метаданных → Auth/SMTP и приложение → проверка. Для baseline выбрать логическое восстановление либо чистый replay 27 согласованных миграций плюс проверенный data-only импорт. Не применять один и тот же DDL дважды. Все ошибки восстановления останавливают процесс. Проверить целостность FK и sequence, размер/число/хеши объектов, приватность и идентичность ссылок после копирования.
- Согласовать RPO/RTO. Начальный ориентир для теста: RPO до 24 часов вне окна миграции, RTO до 4 часов после подтверждённого restore drill. Для 24 часов нужен минимум ежедневный согласованный DB+Storage backup, зашифрованный вне хоста и проверяемый восстановлением. Для меньшего RPO нужны WAL/PITR и версионирование/снимки файлов с восстановлением к согласованной точке. Проверять возраст, объём, checksum и срок хранения копий.

## 7. Пошаговый план и критерии переключения

1. **Baseline.** Собрать из Git канонический релиз приложения и ветку с текущими 27 миграциями Cloud, включая локальные SQL подрядчиков. Опубликовать digest и ревизию. Зафиксировать ответы Cloud Auth/SMTP и backup policy отдельным закрытым инвентарём. Проверить, какие landing и waitlist файлы Beget должны попасть в релиз.
2. **Репетиция только на синтетике.** После выделения тестовой среды поднять pinned PG17 + Auth/Storage/PostgREST. Проверить RLS через настоящий JWT и HTTP. Проверить регистрацию и подтверждение, login/reset/refresh, роли и подрядчиков с чужой почтой, создание и согласование релиза/бюджета, сообщения, studio request, ссылки, TUS с прерванной загрузкой, открытие/смену/удаление обложки и приватность чужих файлов. Прогнать restore, измерить время, проверить файловое хранилище после перезапуска.
3. **Подготовка переноса после отдельного решения.** Зафиксировать версии, новый TLS hostname API, доступ администраторов и независимые backups. Подготовить новый образ с новым endpoint. Оценить окно работ по замеренной скорости копирования и восстановления. Проверить, что приложение, cron/служебные операции и прямые клиентские запросы можно перевести в согласованный режим остановки записи.
4. **Переключение в отдельное окно.** Остановить запись в Cloud на всех путях, завершить незаконченные uploads, выполнить финальный дамп и дельту Storage. Сверить целостность и включить сначала ограниченный доступ к новой среде. Перевести основной трафик только после зелёных проверок. Пограничные ошибки, потеря RLS/Storage isolation, недоступная почта, несовпадение объектов или FK — критерии остановки.
5. **Rollback.** Сохранить прежний образ, настройки и Cloud. Пока запись в новой системе ещё закрыта, вернуть прежний образ/маршрут и открыть Cloud. После первой новой записи не возвращать трафик вслепую: заморозить обе стороны и отдельно согласовать перенос дельты. Одновременная запись недопустима. После принятия переноса наблюдать ошибки Auth/REST/Storage, TUS, latency, disk/WAL, доступность копий и единственность активной стороны.

Во время аудита cutover, экспорт, резервное копирование production и создание production инфраструктуры не выполнялись.
