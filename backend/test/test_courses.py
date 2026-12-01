from uuid import uuid4 # uuid4() generates a random unique value

from fastapi.testclient import TestClient # TestClient lets us send fake HTTP requests to our FastAPI app

from app.main import app

client = TestClient(app) # Create a client connected to our FastAPI application 


def get_auth_headers():
    """Create and log in a unique test user."""
    sjsu_id = str(uuid4().int % 1_000_000_000).zfill(9)
    email = f"course_{uuid4().hex[:8]}@example.com"
    password = "Password123!"

    # register a new user
    register_response = client.post(
        "/auth/register",
        json={
            "sjsu_id": sjsu_id,
            "name": "Course Test Student",
            "email": email,
            "password": password,
        },
    )

    assert register_response.status_code == 201

    # login as the user
    login_response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}",
    }


def create_test_course(headers):
    response = client.post(
        "/courses",
        json={
            "name": "Operating Systems",
            "code": "CS149",
        },
        headers=headers,
    )

    assert response.status_code == 201
    return response.json()


def test_create_course():
    # get the access_token of the user 
    headers = get_auth_headers()

    response = client.post(
        "/courses",
        json={
            "name": "Database Systems",
            "code": "CS157A",
        },
        headers=headers,
    )

    assert response.status_code == 201

    data = response.json()
    assert data["name"] == "Database Systems"
    assert data["code"] == "CS157A"
    assert "id" in data
    assert "user_id" in data


def test_get_courses():
    headers = get_auth_headers()
    created_course = create_test_course(headers)

    response = client.get(
        "/courses",
        headers=headers,
    )

    assert response.status_code == 200

    courses = response.json()
    assert any(
        course["id"] == created_course["id"]
        for course in courses
    )


def test_get_course_by_id():
    headers = get_auth_headers()
    created_course = create_test_course(headers)

    response = client.get(
        f"/courses/{created_course['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == created_course["id"]


def test_update_course():
    headers = get_auth_headers()
    created_course = create_test_course(headers)

    response = client.put(
        f"/courses/{created_course['id']}",
        json={
            "name": "Updated Operating Systems",
            "code": "CS149",
        },
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()
    assert data["name"] == "Updated Operating Systems"
    assert data["code"] == "CS149"


def test_delete_course():
    headers = get_auth_headers()
    created_course = create_test_course(headers)

    delete_response = client.delete(
        f"/courses/{created_course['id']}",
        headers=headers,
    )

    assert delete_response.status_code == 204

    get_response = client.get(
        f"/courses/{created_course['id']}",
        headers=headers,
    )

    assert get_response.status_code == 404


def test_reject_duplicate_course():
    headers = get_auth_headers()

    course_data = {
        "name": "Duplicate Course",
        "code": "CS174",
    }

    first_response = client.post(
        "/courses",
        json=course_data,
        headers=headers,
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/courses",
        json=course_data,
        headers=headers,
    )

    assert second_response.status_code == 409