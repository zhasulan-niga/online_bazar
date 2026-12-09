from app.repositories import orders_repo

def get_seller_orders(seller_id: int) -> list[dict]:
    return orders_repo.get_by_seller(seller_id)