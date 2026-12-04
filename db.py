import psycopg2 
import hashlib

def get_connection():
    return psycopg2.connect(
            dbname="Online Bazar",
            user="postgres",
            password="hadisha2024",
            host="localhost",
            port=5432,
        )
    
def hash_password(password):
    return hashlib.sha256(password.encode("utf-8")).hexdigest()
