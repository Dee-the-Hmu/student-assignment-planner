from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.crud.course import (
    create_course, 
    delete_course,
    get_course_by_id,
    get_courses_by_user_id,
    update_course,
    get_course_by_name_and_code,
)

from app.database.connection import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.course import CourseCreate, CourseRead, CourseUpdate


router = APIRouter(
    prefix="/courses",
    tags=["courses"], 
)


@router.post(
    "",
    response_model=CourseRead, 
    status_code=status.HTTP_201_CREATED,
)
def add_course(course: CourseCreate, 
               db: Session = Depends(get_db), 
               current_user: User = Depends(get_current_user),):

    if get_course_by_name_and_code(db, current_user.id, course.name, course.code):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This Course already exists",
        )
    return create_course(db, course, current_user.id)



@router.get(
    "",
    response_model=list[CourseRead],
)
def get_my_courses(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_courses_by_user_id(db, current_user.id)



@router.get(
    "/{course_id}",
    response_model=CourseRead,
)
def get_one_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = get_course_by_id(db, course_id, current_user.id)

    if course is None: 
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    return course



@router.put(
    "/{course_id}",
    response_model=CourseRead,
)
def edit_course(course_id: int,
                course_data: CourseUpdate, 
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user),
                ):

    course = update_course(db,
                           course_id,
                           current_user.id,
                           course_data,)

    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course Not Found",
        )

    return course



@router.delete(
    "/{course_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_course(db, course_id, current_user.id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    #204 request succeeed (no cotent = no response body/data is returned)
    return Response(status_code=status.HTTP_204_NO_CONTENT)