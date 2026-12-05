<<<<<<< HEAD
# Dockerized Product Management Application

A small full-stack application with React + Nginx, FastAPI, and MySQL, orchestrated using Docker Compose.

## Requirements

- Docker Desktop installed and running
- Docker Compose v2 (`docker compose`)

## Run on Windows PowerShell or CMD

1. Open a terminal in this project directory.
2. Copy `.env.example` to `.env` and change the example passwords.
   - PowerShell: `Copy-Item .env.example .env`
   - CMD: `copy .env.example .env`
3. Start the stack:

   ```bash
   docker compose up --build -d
   ```

4. Open the app at http://localhost:8080
5. API documentation is available at http://localhost:8080/api/docs.

## Useful commands

```bash
docker compose ps
docker compose logs -f
docker compose logs -f backend
docker compose logs -f db
docker compose down
docker compose down -v  # WARNING: also deletes the MySQL volume and its data
```

## Architecture

- `frontend`: React production build served by Nginx on host port 8080.
- `backend`: FastAPI API, reachable inside Compose as `backend:8000`.
- `db`: MySQL 8.4, reachable inside Compose as `db:3306`.
- `app-network`: user-defined bridge network created by Compose.
- `mysql_data`: named volume that persists MySQL data when containers are recreated.

Nginx forwards `/api/*` requests to the backend. The browser only needs to reach `http://localhost:8080`.

## API endpoints

- `GET /api/health`
- `GET /api/products`
- `POST /api/products` with JSON `{ "name": "Keyboard", "description": "Wireless", "price": 1499 }`
- `DELETE /api/products/{id}`

## Notes

- The example `.env` values are for local learning only. Use strong secrets in real deployments.
- Do not commit your `.env` file to Git.
- MySQL data is persisted in the `mysql_data` volume. Avoid `docker compose down -v` unless you intentionally want to delete it.
=======
# dockerapplication
>>>>>>> b4a0414c6da00b3767a13e5aedeb2409357f209c
