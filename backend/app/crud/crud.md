# about
CRUD functions for User, Course, Assignment

# User 
- create_user(db, user: UserCreate) -> User
- get_user_by_id(db, user_id) -> User | None
- get_user_by_email(db: Session, email: str) -> User | None
- get_user_by_sjsu_id(db: Session, sjsu_id: str) -> User | None

# Course
- create_course(db: Session, course : CourseCreate, user_id: int)-> Course
- get_courses_by_user_id(db: Session, user_id: int) -> list[Course]
- get_course_by_id(db: Session, course_id: int, user_id: int) -> Course | None
- update_course(db: Session, course_id: int, user_id: int, course_data: CourseUpdate) -> Course | None
- delete_course(db: Session, course_id: int, user_id: int) -> bool
- get_course_by_name_and_code(db: Session, user_id: int, name: str, code: str) -> Course | None 
    for a user can only have 1 unique course (no duplicate courses with the same name and same code )
# Assignment
- create_assignment(db, assignment: AssignmentCreate, course_id: int, user_id: int) -> Assignment | None 
- get_assignments_by_user_id(db, user_id: int) -> list[Assignment]
- get_assignments_by_course_id(db, course_id: int, user_id: int) -> list[Assignment]
- get_assignment_by_id(db, assignment_id: int, user_id: int) -> Assignment | None
- update_assignment(db, assignment_id: int, user_id: int, assignment_data: AssignmentUpdate) -> Assignment | None
- delete_assignment(db, assignment_id: int, user_id: int) -> bool