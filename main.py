from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from routers import products, cart, orders, seller, offers
import auth

app = FastAPI()
app.include_router(products.router)
app.mount("/static", StaticFiles(directory="static"), name="static")
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(auth.router)
app.include_router(seller.router)
app.include_router(offers.router)

menu = '<a href="/">Главная</a> | <a href="/about">О нас</a> | <a href="/login">Войти</a> | <a href="/register">Регистрация</a> | <a href="/logout">Выйти</a> | <a href="/static/products.html">Товары</a> | <a href="/static/cart.html">Корзина</a>'

@app.get("/")
def home():
    return FileResponse("static/index.html")







