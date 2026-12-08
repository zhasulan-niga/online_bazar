import sys
import requests
from PyQt5.QtWidgets import QApplication, QWidget, QVBoxLayout, QLabel, QLineEdit, QPushButton, QTableWidget, QTableWidgetItem

SERVER = "http://127.0.0.1:8000"
sessions = requests.Session()

units = {"kg": "кг", "unit": "шт", "packs": "уп"}

app = QApplication(sys.argv)
window = QWidget()
window.setWindowTitle("Online Bazar - панель продавца")
window.resize(900, 500)
layout = QVBoxLayout()

username_input = QLineEdit()
username_input.setPlaceholderText("Логин")
password_input = QLineEdit()
password_input.setPlaceholderText("Пароль")
password_input.setEchoMode(QLineEdit.Password)
login_btn = QPushButton("Войти")
status_label = QLabel("")
table = QTableWidget()
table.setColumnCount(6)
table.setHorizontalHeaderLabels(["Заказ", "Дата", "Покупатель", "Товар", "Количество", "Цена"])
offers_table = QTableWidget()
offers_table.setColumnCount(6)
offers_table.setHorizontalHeaderLabels(["Покупатель", "Товар", "Было", "Предлагает", "Действие", ""])

layout.addWidget(username_input)
layout.addWidget(password_input)
layout.addWidget(login_btn)
layout.addWidget(status_label)
layout.addWidget(table)
layout.addWidget(QLabel("Предложение цены"))
layout.addWidget(offers_table)

def load_orders():
    response = sessions.get(SERVER + "/api/seller/orders")
    data = response.json()
    if response.status_code != 200:
        status_label.setText(data["detail"])
        return
    table.setRowCount(len(data))
    for i, o in enumerate(data):
        table.setItem(i, 0, QTableWidgetItem(str(o["order_id"])))
        table.setItem(i, 1, QTableWidgetItem(str(o["date"])[:10]))
        table.setItem(i, 2, QTableWidgetItem(o["buyer"]))
        table.setItem(i, 3, QTableWidgetItem(o["name"]))
        table.setItem(i, 4, QTableWidgetItem(str(o["quantity"]) + " " + units.get(o["unit"], o["unit"])))
        table.setItem(i, 5, QTableWidgetItem(str(o["price"]) + " тг"))
    table.resizeColumnsToContents()

def answer_offer(offer_id, status):
    response = sessions.put(SERVER + "/api/seller/offers/" + str(offer_id), json={"status": status})
    data = response.json()
    if response.status_code != 200:
        status_label.setText(data["detail"])
        return
    load_offers()

def load_offers():
    response = sessions.get(SERVER + "/api/seller/offers")
    data = response.json()
    offers_table.setRowCount(0)
    offers_table.setRowCount(len(data))
    for i, o in enumerate(data):
        offers_table.setItem(i, 0, QTableWidgetItem(o["buyer"]))
        offers_table.setItem(i, 1, QTableWidgetItem(o["name"]))
        offers_table.setItem(i, 2, QTableWidgetItem(str(o["old_price"]) + " тг"))
        offers_table.setItem(i, 3, QTableWidgetItem(str(o["offer_price"]) + " тг"))
        if o["status"] == "pending":
            btn = QPushButton("Принять")
            btn.clicked.connect(lambda checked, oid=o["id"]: answer_offer(oid, "accepted"))
            offers_table.setCellWidget(i, 4, btn)
            btn2 = QPushButton("Отклонить")
            btn2.clicked.connect(lambda checked, oid=o["id"]: answer_offer(oid, "rejected"))
            offers_table.setCellWidget(i, 5, btn2)
        else:
            offers_table.setItem(i, 4, QTableWidgetItem(o["status"]))
    offers_table.resizeColumnsToContents()

def login():
    username = username_input.text()
    password = password_input.text()
    response = sessions.post(SERVER + "/api/login", json={"username": username, "password": password})
    data = response.json()
    if response.status_code != 200:
        status_label.setText(data["detail"])
        return
    elif data["role"] != "seller":
        status_label.setText("Это окно только для продавца")
        return
    status_label.setText("Вы вошли как " + username)
    load_orders()
    load_offers()

login_btn.clicked.connect(login)

window.setLayout(layout)
window.show()
sys.exit(app.exec_())

