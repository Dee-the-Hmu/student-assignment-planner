from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.crud.assignment import (
    create_assignment,
    delete_assignment,
    get_assignment_by_id,
    get_assignments_by_course_id,
    get_assignments_by_user_id,
    update_assignment,
)
from app.database.connection import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentRead,
    AssignmentUpdate,
)

router = APIRouter(tags=["assignments"])


@router.post(
    "/courses/{course_id}/assignments",
    response_model=AssignmentRead,
    status_code=status.HTTP_201_CREATED,
)
def add_assignment(
    course_id: int,
    assignment: AssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_assignment = create_assignment(
        db,
        assignment,
        course_id,
        current_user.id,
    )

    if new_assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    return new_assignment


@router.get(
    "/assignments",
    response_model=list[AssignmentRead],
)
def get_my_assignments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_assignments_by_user_id(db, current_user.id)


@router.get(
    "/courses/{course_id}/assignments",
    response_model=list[AssignmentRead],
)
def get_course_assignments(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_assignments_by_course_id(
        db,
        course_id,
        current_user.id,
    )


@router.get(
    "/assignments/{assignment_id}",
    response_model=AssignmentRead,
)
def get_one_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    assignment = get_assignment_by_id(
        db,
        assignment_id,
        current_user.id,
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found",
        )

    return assignment


@router.put(
    "/assignments/{assignment_id}",
    response_model=AssignmentRead,
)
def edit_assignment(
    assignment_id: int,
    assignment_data: AssignmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    assignment = update_assignment(
        db,
        assignment_id,
        current_user.id,
        assignment_data,
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found",
        )

    return assignment


@router.delete(
    "/assignments/{assignment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_assignment(
        db,
        assignment_id,
        current_user.id,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)