import os
import psycopg2


def get_connection():
    return psycopg2.connect(
        dbname="Online Bazar",
        user="bazar_app",
        password=os.environ.get("DB_PASSWORD", ""),
        host="localhost",
        port=5432,
    )
