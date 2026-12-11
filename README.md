# Online Bazar

Маркетплейс фруктов и овощей с несколькими продавцами.
Сервер FastAPI + PostgreSQL, два клиента: сайт (HTML/JS) и десктоп для продавца (PyQt5).

## Архитектура
Слоистый монолит:
- `app/routers`: HTTP-маршруты
- `app/services`: бизнес-правила
- `app/repositories`: SQL-запросы
- `app/schemas`: модели запросов (Pydantic)
- `app/core`: подключение к БД, безопасность, константы, ошибки

## Запуск
1. `pip install -r requirements.txt`
2. Создать базу PostgreSQL "Online Bazar" и пользователя bazar_app
3. Задать пароль БД и запустить сервер (PowerShell):
   `$env:DB_PASSWORD="ваш_пароль"; py -m uvicorn app.main:app --reload`
4. Открыть http://127.0.0.1:8000
5. Десктоп-клиент продавца: `py desktop/desktop.py`