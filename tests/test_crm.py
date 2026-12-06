import pytest
from fastapi.testclient import TestClient

from bovari_crm.app import create_app
from bovari_crm.config import Config
from bovari_crm.security import detect_login, normalize_phone
from bovari_crm.telephony import twilio_signature


@pytest.fixture
def client(tmp_path):
    cfg = Config(db_path=str(tmp_path / "crm.db"), public_url="https://crm.test")
    return TestClient(create_app(cfg))


def register_admin(c):
    r = c.post("/api/auth/register", json={"method": "phone", "login": "90 000 00 01", "password": "a", "full_name": "Akobir"})
    assert r.status_code == 200, r.text


def setup_hikari(c):
    register_admin(c)
    biz = c.get("/api/businesses").json()[0]
    assert biz["name"] == "Hikari Sushi" and biz["fixed_fee"] == 3000000
    c.patch(f"/api/businesses/{biz['id']}", json={"operator_phone": "+998901234567"})
    c.post("/api/users", json={"role": "operator", "business_id": biz["id"], "login": "+998900000003", "password": "op", "full_name": "Operator"})
    c.post("/api/users", json={"role": "founder", "business_id": biz["id"], "login": "boss@gmail.com", "password": "f", "full_name": "Asoschi"})
    p1 = c.post("/api/products", json={"category": "set", "name": "Hikari set", "price": 300000, "cost": 180000}).json()["id"]
    p2 = c.post("/api/products", json={"category": "roll", "name": "Filadelfiya", "price": 90000, "cost": 50000}).json()["id"]
    c.post("/api/numbers", json={"business_id": biz["id"], "number": "+12025550101", "source": "instagram"})
    return biz, p1, p2


def login(c, who, pw):
    c.post("/api/auth/logout")
    r = c.post("/api/auth/login", json={"login": who, "password": pw})
    assert r.status_code == 200, r.text


def test_normalize():
    assert normalize_phone("90 123 45 67") == "+998901234567"
    assert normalize_phone("+998 (90) 123-45-67") == "+998901234567"
    assert detect_login("Ali@GMAIL.com") == ("ali@gmail.com", "gmail")
    assert detect_login("a@icloud.com")[1] == "icloud"
    assert detect_login("901234567") == ("+998901234567", "phone")


def test_register_once_and_short_password(client):
    register_admin(client)  # 1 belgili parol ham qabul qilinadi
    assert client.get("/api/me").json()["user"]["role"] == "admin"
    r = client.post("/api/auth/register", json={"method": "gmail", "login": "x@gmail.com", "password": "1"})
    assert r.status_code == 403


def test_register_method_must_match(client):
    r = client.post("/api/auth/register", json={"method": "icloud", "login": "x@gmail.com", "password": "1"})
    assert r.status_code == 400


def test_switch_only_admin(client):
    biz, *_ = setup_hikari(client)
    me = client.get("/api/me").json()
    op = next(a for a in me["accounts"] if a["role"] == "operator")
    assert client.post("/api/switch", json={"user_id": op["id"]}).status_code == 200
    me2 = client.get("/api/me").json()
    assert me2["impersonating"] and me2["user"]["role"] == "operator" and me2["can_switch"]
    assert client.get("/api/businesses").status_code == 403  # operator sifatida
    client.post("/api/switch/back")
    assert client.get("/api/me").json()["user"]["role"] == "admin"
    # operator o'zi hisob almashtira olmaydi
    login(client, "+998900000003", "op")
    me3 = client.get("/api/me").json()
    assert not me3["can_switch"] and me3["accounts"] == []
    assert client.post("/api/switch", json={"user_id": 1}).status_code == 403
    login(client, "boss@gmail.com", "f")
    assert client.post("/api/switch", json={"user_id": 1}).status_code == 403


def test_call_to_order_flow_and_report(client):
    biz, p1, p2 = setup_hikari(client)
    # 1) Twilio kiruvchi qo'ng'iroq (imzosiz — token sozlanmagan)
    r = client.post("/twilio/voice", data={"From": "+998931112233", "To": "+12025550101", "CallSid": "CA1"})
    assert r.status_code == 200
    assert "<Dial" in r.text and "+998901234567" in r.text and 'callerId="+998931112233"' in r.text
    # noma'lum raqam rad etiladi
    assert "<Reject/>" in client.post("/twilio/voice", data={"From": "+1", "To": "+15550000", "CallSid": "CA0"}).text

    login(client, "+998900000003", "op")
    live = client.get("/api/calls?live=true").json()
    assert len(live) == 1 and live[0]["from_number"] == "+998931112233"
    cid = live[0]["contact_id"]
    # 2) operator ism va @nik kiritadi
    client.patch(f"/api/contacts/{cid}", json={"name": "Jasur", "instagram": "https://instagram.com/jasur_77/"})
    # qayta qo'ng'iroq → o'sha kontakt, ism saqlangan
    client.post("/twilio/voice", data={"From": "+998931112233", "To": "+12025550101", "CallSid": "CA2"})
    live = client.get("/api/calls?live=true").json()
    assert live[0]["contact_name"] == "Jasur" and live[0]["calls_count"] == 2
    assert len(client.get("/api/contacts").json()) == 1
    assert client.get("/api/contacts?q=jasur_7").json()[0]["instagram"] == "@jasur_77"
    assert client.get("/api/contacts?q=931112").json()[0]["id"] == cid
    # operator tannarxni ko'rmaydi
    assert "cost" not in client.get("/api/products").json()[0]
    # 3) savat → Buyurtma qildi
    o = client.post("/api/orders", json={"contact_id": cid, "call_id": live[0]["id"],
                                         "items": [{"product_id": p1, "qty": 2}, {"product_id": p2, "qty": 1}]}).json()
    assert o["status"] == "active" and o["total"] == 690000 and "cost_total" not in o
    assert len(client.get("/api/orders?scope=active").json()) == 1
    # 4) Yetkazildi va to'landi → tarixga
    client.patch(f"/api/orders/{o['id']}", json={"status": "delivered"})
    assert client.get("/api/orders?scope=active").json() == []
    assert client.get("/api/orders?scope=history").json()[0]["status_title"] == "Yetkazildi va to'landi"
    # buyurtma qilmadi — bo'sh savat bilan ham yoziladi
    client.post("/api/orders", json={"contact_id": cid, "status": "not_ordered"})
    # operator oylik hisobni ko'rmaydi
    assert client.get("/api/report").status_code == 403

    # 5) asoschi oylik hisob: (690000 - 410000) * 5% = 14000; jami = 3 014 000
    login(client, "boss@gmail.com", "f")
    rep = client.get("/api/report").json()
    assert rep["revenue"] == 690000 and rep["cost"] == 410000 and rep["margin"] == 280000
    assert rep["percent_fee"] == 14000 and rep["total_fee"] == 3014000
    assert rep["by_status"]["not_ordered"] == 1 and rep["calls"] == 2
    # menyu narxi o'zgarsa ham tarixdagi tannarx o'zgarmaydi
    client.patch(f"/api/products/{p1}", json={"cost": 250000})
    assert client.get("/api/report").json()["cost"] == 410000


def test_failed_request_does_not_leave_half_order(client):
    biz, p1, _ = setup_hikari(client)
    r = client.post("/api/orders", json={"phone": "+998931112233", "items": [{"product_id": 9999, "qty": 1}]})
    assert r.status_code == 400
    assert client.get("/api/orders?scope=all").json() == []


def test_twilio_signature_enforced(client):
    setup_hikari(client)
    client.put("/api/integrations", json={"twilio_token": "secret123"})
    params = {"From": "+998931112233", "To": "+12025550101", "CallSid": "CA9"}
    assert client.post("/twilio/voice", data=params).status_code == 403
    sig = twilio_signature("secret123", "https://crm.test/twilio/voice", params)
    r = client.post("/twilio/voice", data=params, headers={"X-Twilio-Signature": sig})
    assert r.status_code == 200 and "<Dial" in r.text
    # sir maxfiy ko'rinadi
    assert client.get("/api/integrations").json()["twilio_token"].startswith("••••")


def test_pbx_webhook(client):
    setup_hikari(client)
    url = client.get("/api/integrations").json()["pbx_webhook"].replace("https://crm.test", "")
    assert client.post("/hooks/call?key=wrong", json={"from": "+998931112233", "to": "+12025550101"}).status_code == 403
    r = client.post(url, json={"from": "931112233", "to": "+12025550101", "call_id": "x1"})
    assert r.status_code == 200
    assert client.get("/api/contacts").json()[0]["phone"] == "+998931112233"


def test_password_reset(client, caplog):
    setup_hikari(client)
    client.post("/api/auth/logout")
    caplog.set_level("WARNING")
    r = client.post("/api/auth/reset/request", json={"login": "boss@gmail.com"})
    assert r.status_code == 200 and "emailingizga" in r.json()["message"]
    code = caplog.text.split("uchun kod: ")[1][:6]
    assert client.post("/api/auth/reset/confirm", json={"login": "boss@gmail.com", "code": "000000" if code != "000000" else "111111", "password": "n"}).status_code == 400
    assert client.post("/api/auth/reset/confirm", json={"login": "boss@gmail.com", "code": code, "password": "yangi"}).status_code == 200
    login(client, "boss@gmail.com", "yangi")
    # mavjud bo'lmagan login uchun ham bir xil javob
    assert client.post("/api/auth/reset/request", json={"login": "+998999999999"}).status_code == 200


def test_operator_isolation_between_businesses(client):
    biz, p1, _ = setup_hikari(client)
    b2 = client.post("/api/businesses", json={"name": "Boshqa biznes"}).json()["id"]
    c2 = client.post(f"/api/contacts?business_id={b2}", json={"phone": "+998977777777", "name": "Begona"}).json()["id"]
    login(client, "+998900000003", "op")
    assert client.get(f"/api/contacts/{c2}").status_code == 404
    assert client.get(f"/api/contacts?business_id={b2}").json() == []  # o'z biznesiga majburlanadi
