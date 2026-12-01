import { apiRequest } from "./client";

// Course returned by the backend
export type Course = {
  id: number;
  user_id: number;
  name: string;
  code: string;
};

// Data required to create a course
export type CourseCreate = {
  name: string;
  code: string;
};


// Calls GET /courses
export function getCourses() {
  return apiRequest<Course[]>("/courses");
}


// Calls POST /courses
export function createCourse(data: CourseCreate) {
  return apiRequest<Course>("/courses", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


// Calls PUT /courses/{course_id}
export function updateCourse(
  courseId: number,
  data: Partial<CourseCreate>,
) {
  return apiRequest<Course>(`/courses/${courseId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}


// Calls DELETE /courses/{course_id}
export function deleteCourse(courseId: number) {
  return apiRequest<void>(`/courses/${courseId}`, {
    method: "DELETE",
  });
}