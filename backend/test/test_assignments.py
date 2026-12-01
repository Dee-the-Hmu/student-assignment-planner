from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def get_auth_headers():
    """Create and log in a unique test user."""
    sjsu_id = str(uuid4().int % 1_000_000_000).zfill(9)
    email = f"assignment_{uuid4().hex[:8]}@example.com"
    password = "Password123!"

    register_response = client.post(
        "/auth/register",
        json={
            "sjsu_id": sjsu_id,
            "name": "Assignment Test Student",
            "email": email,
            "password": password,
        },
    )

    assert register_response.status_code == 201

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


def create_test_assignment(headers, course_id):
    response = client.post(
        f"/courses/{course_id}/assignments",
        json={
            "title": "Operating Systems Project",
            "description": "Complete the filesystem project",
            "due_date": "2026-12-20T23:59:00Z",
        },
        headers=headers,
    )

    assert response.status_code == 201
    return response.json()


def test_create_assignment():
    headers = get_auth_headers()
    course = create_test_course(headers)

    response = client.post(
        f"/courses/{course['id']}/assignments",
        json={
            "title": "Database Homework",
            "description": "Complete SQL exercises",
            "due_date": "2026-12-15T23:59:00Z",
        },
        headers=headers,
    )

    assert response.status_code == 201

    data = response.json()
    assert data["title"] == "Database Homework"
    assert data["course_id"] == course["id"]
    assert data["is_completed"] is False


def test_get_all_assignments():
    headers = get_auth_headers()
    course = create_test_course(headers)
    assignment = create_test_assignment(headers, course["id"])

    response = client.get(
        "/assignments",
        headers=headers,
    )

    assert response.status_code == 200

    assignments = response.json()

    # check whehter at least 1 assignment has the id 
    assert any(
        item["id"] == assignment["id"]
        for item in assignments
    )


def test_get_assignments_by_course():
    headers = get_auth_headers()
    course = create_test_course(headers)
    assignment = create_test_assignment(headers, course["id"])

    response = client.get(
        f"/courses/{course['id']}/assignments",
        headers=headers,
    )

    assert response.status_code == 200

    assignments = response.json()
    assert any(
        item["id"] == assignment["id"]
        for item in assignments
    )


def test_get_assignment_by_id():
    headers = get_auth_headers()
    course = create_test_course(headers)
    assignment = create_test_assignment(headers, course["id"])

    response = client.get(
        f"/assignments/{assignment['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == assignment["id"]


def test_update_and_complete_assignment():
    headers = get_auth_headers()
    course = create_test_course(headers)
    assignment = create_test_assignment(headers, course["id"])

    response = client.put(
        f"/assignments/{assignment['id']}",
        json={
            "title": "Updated Operating Systems Project",
            "is_completed": True,
        },
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()
    assert data["title"] == "Updated Operating Systems Project"
    assert data["is_completed"] is True


def test_delete_assignment():
    headers = get_auth_headers()
    course = create_test_course(headers)
    assignment = create_test_assignment(headers, course["id"])

    delete_response = client.delete(
        f"/assignments/{assignment['id']}",
        headers=headers,
    )

    assert delete_response.status_code == 204

    get_response = client.get(
        f"/assignments/{assignment['id']}",
        headers=headers,
    )

    assert get_response.status_code == 404