from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from app.routers import auth, cart, offers, orders, products, seller, reviews, manager, support
from app.core.errors import AppError
from scripts.seed import create_manager, seed_products



app = FastAPI(title="Online Bazar")

@app.exception_handler(AppError)
def handle_app_error(request: Request, exc: AppError):
    return JSONResponse(status_code=exc.status_code, content={"detail": str(exc)})


app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(seller.router)
app.include_router(offers.router)
app.include_router(reviews.router)
app.include_router(manager.router)
app.include_router(support.router)

@app.on_event("startup")
def add_demo_products():
    """При запуске сервера добавляет товары из scripts/products.csv (без дублей)."""
    try:
        seed_products()
    except Exception as e:
        print("Не удалось добавить демо-товары:", e)
    try:
        create_manager()
    except Exception as e:
        print("Не удалось создать менеджера:", e)


app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def home():
    return FileResponse("static/index.html")
