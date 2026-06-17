import json
import logging
import os
from contextlib import asynccontextmanager
from logging.handlers import TimedRotatingFileHandler

import asyncpg
import redis.asyncio as aioredis
from fastapi import FastAPI
from fastapi.responses import JSONResponse

# ── Logging a archivo + consola ───────────────────────────────────────────────
LOG_DIR = "/app/logs"
os.makedirs(LOG_DIR, exist_ok=True)

log_formatter = logging.Formatter(
    "%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

file_handler = TimedRotatingFileHandler(
    filename=f"{LOG_DIR}/app.log",
    when="midnight",
    backupCount=7,
    encoding="utf-8"
)
file_handler.setFormatter(log_formatter)
file_handler.suffix = "%Y%m%d"

console_handler = logging.StreamHandler()
console_handler.setFormatter(log_formatter)

logger = logging.getLogger("backend-python")
logger.setLevel(logging.INFO)
logger.addHandler(file_handler)
logger.addHandler(console_handler)

# ── Variables de entorno ──────────────────────────────────────────────────────
DB_HOST     = os.getenv("DB_HOST",     "postgres")
DB_PORT     = int(os.getenv("DB_PORT", "5432"))
DB_NAME     = os.getenv("DB_NAME",     "app_db")
DB_USER     = os.getenv("DB_USER",     "app_user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
REDIS_HOST  = os.getenv("REDIS_HOST",  "redis")
REDIS_PORT  = int(os.getenv("REDIS_PORT", "6379"))

pool: asyncpg.Pool | None = None
cache: aioredis.Redis | None = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global pool, cache

    logger.info("Iniciando backend-python...")

    pool = await asyncpg.create_pool(
        host=DB_HOST, port=DB_PORT,
        database=DB_NAME, user=DB_USER, password=DB_PASSWORD,
        min_size=1, max_size=5,
        ssl=False
    )
    logger.info("Conexion a PostgreSQL establecida")

    cache = aioredis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)
    await cache.ping()
    logger.info("Conexion a Redis establecida")

    yield

    await pool.close()
    await cache.aclose()
    logger.info("Conexiones cerradas")

app = FastAPI(lifespan=lifespan)

# ── GET /health ───────────────────────────────────────────────────────────────
# Debe estar ANTES de /productos/{id} para evitar conflicto de rutas
@app.get("/health")
async def health():
    try:
        count = await pool.fetchval("SELECT COUNT(*) FROM productos")
        await cache.ping()
        logger.info("Health check OK - productos en DB: %s", count)
        return {"status": "healthy", "db": "connected", "redis": "connected", "productos": count}
    except Exception as e:
        logger.error("Health check fallido: %s", str(e))
        return JSONResponse(status_code=500, content={"status": "unhealthy", "error": str(e)})

# ── GET /productos ────────────────────────────────────────────────────────────
@app.get("/productos")
async def get_productos():
    cache_key = "productos:all"

    cached = await cache.get(cache_key)
    if cached:
        logger.info("GET /productos - cache HIT")
        return {"cache": "HIT", "data": json.loads(cached)}

    logger.info("GET /productos - cache MISS")
    rows = await pool.fetch("SELECT * FROM productos")
    productos = [dict(row) for row in rows]
    await cache.setex(cache_key, 300, json.dumps(productos, default=str))
    logger.info("GET /productos - guardado en cache (TTL 5min)")

    return {"cache": "MISS", "data": productos}

# ── GET /productos/{id} ───────────────────────────────────────────────────────
@app.get("/productos/{id}")
async def get_producto(id: int):
    cache_key = f"productos:{id}"

    cached = await cache.get(cache_key)
    if cached:
        logger.info("GET /productos/%s - cache HIT", id)
        return {"cache": "HIT", "data": json.loads(cached)}

    logger.info("GET /productos/%s - cache MISS", id)
    row = await pool.fetchrow("SELECT * FROM productos WHERE id = $1", id)
    if row is None:
        logger.warning("Producto %s no encontrado", id)
        return JSONResponse(status_code=404, content={"message": f"Producto {id} no encontrado."})

    producto = dict(row)
    await cache.setex(cache_key, 300, json.dumps(producto, default=str))
    logger.info("GET /productos/%s - guardado en cache (TTL 5min)", id)

    return {"cache": "MISS", "data": producto}