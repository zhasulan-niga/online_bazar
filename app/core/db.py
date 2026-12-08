import psycopg2 
import hashlib

def get_connection():
    return psycopg2.connect(
            dbname="Online Bazar",
            user="bazar_app",
            password="bazar123",
            host="localhost",
            port=5432,
        )

