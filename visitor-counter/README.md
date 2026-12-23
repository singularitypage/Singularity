# Счётчик уникальных посетителей

Production: `POST https://singularityofficial.ru/api/visits` → `{"ok":true,"unique":N,"today":M}`.

- **Уникальность по IP:** ключевой HMAC-SHA256 от канонического IP (IPv4-mapped IPv6 приводится к IPv4). Один адрес — одна запись навсегда; повторные заходы обновляют только `last_seen`. Для «сегодня» ведётся отдельная таблица `daily_visitors(day, ip_hash)` по московским суткам.
- **Приватность:** сырые IP, User-Agent, Referer и cookie не хранятся. Секрет HMAC (32 случайных байта) лежит только на сервере в `/etc/singularity-counter.env` с правами `600`, вне Git. Без секрета хеш нельзя перебрать по списку IP. API отдаёт только два агрегата. Nginx не пишет запросы к `/api/visits` в access log.
- **Хранилище:** SQLite `/var/lib/singularity-counter/visits.sqlite3`, WAL, транзакция `BEGIN IMMEDIATE`; файлы доступны только системному пользователю сервиса.
- **Запуск:** `systemd` unit `singularity-counter.service`, Python 3.12 стандартная библиотека, только loopback `127.0.0.1:8790`; nginx проксирует один точный маршрут `/api/visits` с rate-limit и сам подставляет `X-Real-IP = $remote_addr`. DNS домена указывает прямо на VPS, поэтому это адрес посетителя, а не CDN.
- **Виджет:** `visitor-counter.js` + `visitor-counter.css` в корне сайта. Скрыт при недоступном API; на статическом GitHub Pages запросов не делает. Числа анимируются от предыдущего значения из sessionStorage, уважая `prefers-reduced-motion`. Тексты на 19 языках сайта.
- **Тесты:** `python3 visitor-counter/test_server.py` — временная БД, повторный IP, разные IP, IPv4-mapped IPv6, московская полночь, переоткрытие БД, отсутствие сырого IP и обычного SHA-256 в файле, HTTP-коды и JSON.
- **Выкладка:** код в `/opt/singularity-counter/server.py`, unit в `/etc/systemd/system/`, фрагмент в nginx. Секреты и база в репозиторий не входят.
