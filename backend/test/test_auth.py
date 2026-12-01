# uuid4() generates a random unique value
# We use it so every test creates a different user
from uuid import uuid4

# TestClient lets us send fake HTTP requests to our FastAPI app (w/o starting the server)
from fastapi.testclient import TestClient

from app.main import app

# Create a client connected to our FastAPI application 
client = TestClient(app)


def test_register_user():
    # Generate a unique 9-digit SJSU ID and unique email
    # This prevents "SJSU ID already exists" when we run the test multiple times.
    unique_id = str(uuid4().int % 1_000_000_000).zfill(9)
    unique_email = f"test_{uuid4().hex[:8]}@example.com"

    # Send a POST request to our /auth/register endpoint.
    # json={} becomes the JSON request body
    response = client.post(
        "/auth/register",
        json={
            "sjsu_id": unique_id,
            "name": "Test Student",
            "email": unique_email,
            "password": "Password123!",
        },
    )

    # ASSERT = the condition must be True for the test to pass
    assert response.status_code == 201

    # Convert the JSON response into a Python dict
    data = response.json()

    # Check that the API returned the correct user's information.
    assert data["sjsu_id"] == unique_id
    assert data["email"] == unique_email

    # Make sure sensitive password information is NEVER returned by the API
    assert "password" not in data
    assert "password_hashed" not in data


def test_login_and_get_current_user():
    unique_id = str(uuid4().int % 1_000_000_000).zfill(9)
    unique_email = f"login_{uuid4().hex[:8]}@example.com"
    password = "Password123!"

    # Create a user first
    register_response = client.post(
        "/auth/register",
        json={
            "sjsu_id": unique_id,
            "name": "Login Student",
            "email": unique_email,
            "password": password,
        },
    )

    assert register_response.status_code == 201

    # Log in
    login_response = client.post(
        "/auth/login",
        json={
            "email": unique_email,
            "password": password,
        },
    )

    assert login_response.status_code == 200

    login_data = login_response.json()
    assert "access_token" in login_data
    assert login_data["token_type"] == "bearer"

    # Use the token to access a protected endpoint
    token = login_data["access_token"]

    me_response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {token}",
        },
    )

    assert me_response.status_code == 200
    assert me_response.json()["email"] == unique_email