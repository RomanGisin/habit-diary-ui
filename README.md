# Дневник привычек — Веб-интерфейс

Приложение для работы с сервером «Дневник привычек» (FastAPI).

## Ссылка на приложение
https://romangisin.github.io/habit-diary-ui/

## Запуск сервера (Docker)

Имя Docker-образа сервера:
`ghcr.io/romangisin/habit-diary:latest`

Скачать и запустить сервер локально:

```bash
docker pull ghcr.io/romangisin/habit-diary:latest
docker run --rm -p 8000:8000 ghcr.io/romangisin/habit-diary:latest

После запуска откройте сайт приложения и укажите адрес сервера: localhost:8000.

После сохранения файла в VS Code выполни в терминале в папке `habit-diary-ui`:
```bash
