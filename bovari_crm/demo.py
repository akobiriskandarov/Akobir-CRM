"""Demo ma'lumotlar: interfeysni sinash uchun. Narxlar shartli — haqiqiy menyu emas!"""
import random
from datetime import datetime, timedelta, timezone

from . import db
from .security import hash_password

MENU = [
    ("set", "Hikari set (32 dona)", 289000, 168000),
    ("set", "Filadelfiya set (24 dona)", 245000, 142000),
    ("set", "Oilaviy set (48 dona)", 399000, 236000),
    ("set", "Issiq set (24 dona)", 219000, 121000),
    ("roll", "Filadelfiya klassik", 89000, 52000),
    ("roll", "Kaliforniya", 69000, 37000),
    ("roll", "Kanada", 85000, 49000),
    ("roll", "Issiq roll tovuq bilan", 59000, 30000),
    ("roll", "Drakon", 95000, 56000),
    ("other", "Coca-Cola 1 l", 15000, 9000),
]
NAMES = ["Jasur", "Dilnoza", "Sardor", "Malika", "Bekzod", "Nilufar", "Aziz", "Madina", "Otabek", "Kamola",
         "Javohir", "Shahzoda", "Rustam", "Gulnoza", "Sherzod"]


def seed(path: str) -> None:
    conn = db.connect(path)
    db.init(conn)
    if conn.execute("SELECT 1 FROM users LIMIT 1").fetchone():
        print("Baza bo'sh emas — demo qo'shilmadi")
        return
    rnd = random.Random(7)
    t0 = datetime.now(timezone.utc)
    fmt = "%Y-%m-%d %H:%M:%S"
    conn.execute("INSERT INTO businesses(id,name,fixed_fee,percent,operator_phone,created_at) VALUES(1,'Hikari Sushi',3000000,5,'+998901234567',?)", (db.now(),))
    users = [
        ("admin", None, "Akobir Iskandarov", "+998900000001", "phone"),
        ("founder", 1, "Hikari asoschisi", "+998900000002", "phone"),
        ("operator", 1, "Operator Dilshod", "+998900000003", "phone"),
    ]
    for role, bid, name, login, method in users:
        conn.execute(
            "INSERT INTO users(role,business_id,full_name,login,login_method,password_hash,created_at) VALUES(?,?,?,?,?,?,?)",
            (role, bid, name, login, method, hash_password("demo"), db.now()),
        )
    conn.execute("INSERT INTO phone_numbers(business_id,number,source,label) VALUES(1,'+12025550101','instagram','Instagram reklama')")
    conn.execute("INSERT INTO phone_numbers(business_id,number,source,label) VALUES(1,'+12025550102','facebook','Facebook reklama')")
    for i, (cat, name, price, cost) in enumerate(MENU):
        conn.execute("INSERT INTO products(business_id,category,name,price,cost,sort) VALUES(1,?,?,?,?,?)", (cat, name, price, cost, i))
    products = conn.execute("SELECT * FROM products").fetchall()
    for i, name in enumerate(NAMES):
        phone = f"+99890{rnd.randint(1000000, 9999999)}"
        src = rnd.choice(["instagram", "instagram", "facebook"])
        created = t0 - timedelta(days=rnd.randint(1, 25), hours=rnd.randint(0, 10))
        conn.execute(
            "INSERT INTO contacts(business_id,phone,name,instagram,source,calls_count,created_at,last_call_at) VALUES(1,?,?,?,?,0,?,?)",
            (phone, name if i % 4 else "", f"@{name.lower()}_{rnd.randint(10, 99)}" if i % 3 == 0 else "", src,
             created.strftime(fmt), created.strftime(fmt)),
        )
        cid = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        for k in range(rnd.randint(1, 3)):
            ct = created + timedelta(days=k * 3, minutes=rnd.randint(0, 600))
            if ct > t0:
                ct = t0 - timedelta(minutes=rnd.randint(30, 600))
            conn.execute(
                "INSERT INTO calls(business_id,contact_id,from_number,to_number,source,status,duration,seen,created_at) VALUES(1,?,?,?,?,?,?,1,?)",
                (cid, phone, "+12025550101" if src == "instagram" else "+12025550102", src,
                 rnd.choice(["answered", "answered", "answered", "missed"]), rnd.randint(30, 240), ct.strftime(fmt)),
            )
            conn.execute("UPDATE contacts SET calls_count=calls_count+1, last_call_at=? WHERE id=?", (ct.strftime(fmt), cid))
            status = rnd.choice(["delivered", "delivered", "delivered", "not_ordered", "cancelled"])
            items = rnd.sample(list(products), rnd.randint(1, 3))
            oid = conn.execute(
                "INSERT INTO orders(business_id,contact_id,operator_id,status,address,created_at,updated_at,closed_at) VALUES(1,?,3,?,?,?,?,?)",
                (cid, status, "Chilonzor 9-kvartal", ct.strftime(fmt), ct.strftime(fmt), (ct + timedelta(minutes=50)).strftime(fmt)),
            )
            oid = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
            total = cost = 0
            for p in items if status != "not_ordered" else []:
                q = rnd.randint(1, 2)
                conn.execute("INSERT INTO order_items(order_id,product_id,name,price,cost,qty) VALUES(?,?,?,?,?,?)",
                             (oid, p["id"], p["name"], p["price"], p["cost"], q))
                total += p["price"] * q
                cost += p["cost"] * q
            conn.execute("UPDATE orders SET total=?, cost_total=? WHERE id=?", (total, cost, oid))
    # 2 ta faol buyurtma va 1 ta yangi kiruvchi qo'ng'iroq
    for cid in (2, 5):
        p = products[cid]
        ct = (t0 - timedelta(minutes=20 * cid)).strftime(fmt)
        conn.execute("INSERT INTO orders(business_id,contact_id,operator_id,status,address,created_at,updated_at) VALUES(1,?,3,'active','Yunusobod 4-mavze, 12-uy',?,?)", (cid, ct, ct))
        oid = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        conn.execute("INSERT INTO order_items(order_id,product_id,name,price,cost,qty) VALUES(?,?,?,?,?,1)", (oid, p["id"], p["name"], p["price"], p["cost"]))
        conn.execute("UPDATE orders SET total=?, cost_total=? WHERE id=?", (p["price"], p["cost"], oid))
    conn.execute("UPDATE contacts SET name='Jasur', instagram='@jasur_77', calls_count=calls_count+1, last_call_at=? WHERE id=1", (db.now(),))
    phone = conn.execute("SELECT phone FROM contacts WHERE id=1").fetchone()[0]
    conn.execute("INSERT INTO calls(business_id,contact_id,from_number,to_number,source,status,created_at) VALUES(1,1,?,'+12025550101','instagram','ringing',?)", (phone, db.now()))
    db.set_setting(conn, "webhook_key", "demo-key")
    conn.commit()
    print("Demo tayyor. Kirish: +998900000001 / demo (Akobir), +998900000002 / demo (asoschi), +998900000003 / demo (operator)")
