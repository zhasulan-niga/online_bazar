import sys
import requests
from PyQt5.QtWidgets import QApplication, QWidget, QVBoxLayout, QLabel, QLineEdit, QPushButton, QTableWidget, QTableWidgetItem

SERVER = "http://127.0.0.1:8000"
sessions = requests.Session()

app = QApplication(sys.argv)
window = QWidget()
window.setWindowTitle("Online Bazar - панель продавца")
window.resize(600, 400)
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

layout.addWidget(username_input)
layout.addWidget(password_input)
layout.addWidget(login_btn)
layout.addWidget(status_label)

def load_orders():
    response = sessions.get(SERVER + "/api/seller/orders")
    data = response.json()
    if response.status_code != 200:
        status_label.setText(data["detail"])
        return
    table.setRowCount(len(6))
    for i, o in enumerate(data):
        table.setItem(i, 0, QTableWidgetItem(str(o["order_id"])))
        table.setItem(i, 1, QTableWidgetItem(str(o["date"])[:10]))
        table.setItem(i, 2, QTableWidgetItem(o["buyer"]))
        table.setItem(i, 3. QTableWidgetItem(o["name"]))
        table.setItem(i, 4, QTableWidgetItem(str(o["quantity"]) + " " + o["unit"]))
        table.setItem(i, 5, QTableWidgetItem(str(o["price"] + " тг")))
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

login_btn.clicked.connect(login)

window.setLayout(layout)
window.show()
sys.exit(app.exec_())

