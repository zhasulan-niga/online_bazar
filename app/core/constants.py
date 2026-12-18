ROLE_BUYER = "buyer"
ROLE_SELLER = "seller"
ROLE_MANAGER = "manager"

OFFER_PENDING = "pending"
OFFER_ACCEPTED = "accepted"
OFFER_REJECTED = "rejected"
OFFER_USED = "used"

SESSION_SECONDS = 3600

ORDER_NEW = "new"
ORDER_PREPARING = "preparing"
ORDER_SHIPPING = "shipping"
ORDER_RECEIVED = "received"

SELLER_NEXT_STATUS = {
    ORDER_NEW: ORDER_PREPARING,
    ORDER_PREPARING: ORDER_SHIPPING,
}

USERNAME_MIN_LEN = 5
USERNAME_MAX_LEN = 25
PASSWORD_MIN_LEN = 8
PASSWORD_MAX_LEN = 25
USERNAME_PATTERN = r"[A-Za-z0-9_]+"
PASSWORD_PATTERN = r"[A-Za-z0-9!@#$%^&*_-]+"

REVIEW_MAX_LEN = 500

SUPPORT_SUBJECT_MAX_LEN = 100
SUPPORT_MESSAGE_MAX_LEN = 1000
SUPPORT_OPEN = "open"
SUPPORT_ANSWERED = "answered"
SUPPORT_CLOSED = "closed"

PROMO_CODE = "FIRST10"
PROMO_DISCOUNT = 0.20

LOYAL_ORDERS = 10
LOYAL_DISCOUNT = 0.05

# Категории товаров базара (только еда)
CATEGORIES = (
    "vegetables", "fruits", "greens", "berries", "exotics",
    "spices", "meat", "dairy", "bakery", "sweets", "drinks", "frozen",
)
UNITS = ("kg", "units", "packs")
