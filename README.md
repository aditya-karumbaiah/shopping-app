
# Shopping App Demo

A small storefront for learning how Docker Compose connects separate services. The Python backend reads a mock catalog from JSON. The frontend is a static HTML, CSS, and JavaScript app served by nginx; its cart is saved in browser `localStorage`.

## Run It

Prerequisite: Docker Desktop (or Docker Engine) with the Compose plugin.

```powershell
docker compose up --build -d
```

Open [http://localhost:8080](http://localhost:8080). Browse or search products, filter by category, change sort order, and add, adjust, or remove items from the bag. The bag survives a page refresh in the same browser.

```powershell
docker compose logs -f
docker compose down
```

## Services

| Service | Container role | Details |
| --- | --- | --- |
| `frontend` | nginx | Serves the storefront on port 8080 and proxies `/api/` requests to `backend`. |
| `backend` | Flask | Serves `GET /api/products` from `backend/products.json` and `GET /health` for its health check. |

Only the frontend port is published to the host. Compose provides service-name DNS so nginx can reach the backend at `backend:5000` on the private project network. The frontend waits until the backend health check passes before starting.

Product photos are loaded from Unsplash, so an internet connection is needed to display them. The catalog and app work without checkout, accounts, or a database.

## Try the API Tests

```powershell
docker compose run --build --rm backend python -m unittest -v
```

## Docker Concepts in This Demo

- Separate Dockerfiles build independently deployable frontend and backend images.
- Compose starts both services on one network and resolves the backend by service name.
- nginx reverse-proxies browser API requests, so the browser uses one origin and no CORS setup is needed.
- A backend health check and `depends_on` condition express service readiness.
- `8080:80` publishes the frontend to the host; the backend stays private to the Compose network.
