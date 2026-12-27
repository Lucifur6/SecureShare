"""Tests for the development-only passwordless login helper."""
from app.core.config import settings


def test_dev_login_disabled_by_default(client, monkeypatch):
    monkeypatch.setattr(settings, "DEV_AUTH_BYPASS", False)
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")
    res = client.post("/api/v1/auth/dev-login", json={})
    assert res.status_code == 404


def test_dev_login_works_when_enabled_in_development(client, monkeypatch):
    monkeypatch.setattr(settings, "DEV_AUTH_BYPASS", True)
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")

    res = client.post("/api/v1/auth/dev-login", json={})
    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"

    me = client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {body['access_token']}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == settings.DEV_AUTH_EMAIL

    # Calling twice reuses the same demo user instead of creating duplicates.
    res2 = client.post("/api/v1/auth/dev-login", json={})
    assert res2.status_code == 200
    me2 = client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {res2.json()['access_token']}"},
    )
    assert me2.status_code == 200
    assert me2.json()["id"] == me.json()["id"]


def test_dev_login_refused_in_production_even_if_flag_set(client, monkeypatch):
    monkeypatch.setattr(settings, "DEV_AUTH_BYPASS", True)
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")

    res = client.post("/api/v1/auth/dev-login", json={})
    assert res.status_code == 404
