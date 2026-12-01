import { apiRequest } from "./client";

// Assignment returned by the backend
export type Assignment = {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  due_date: string;
  is_completed: boolean;
};

// Data required to create an assignment
export type AssignmentCreate = {
  title: string;
  description?: string;
  due_date: string;
};

// Data allowed when updating an assignment
export type AssignmentUpdate = {
  title?: string;
  description?: string;
  due_date?: string;
  is_completed?: boolean;
};


// Calls GET /assignments
export function getAssignments() {
  return apiRequest<Assignment[]>("/assignments");
}


// Calls GET /courses/{course_id}/assignments
export function getAssignmentsByCourse(courseId: number) {
  return apiRequest<Assignment[]>(
    `/courses/${courseId}/assignments`,
  );
}


// Calls POST /courses/{course_id}/assignments
export function createAssignment(
  courseId: number,
  data: AssignmentCreate,
) {
  return apiRequest<Assignment>(
    `/courses/${courseId}/assignments`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}


// Calls PUT /assignments/{assignment_id}
export function updateAssignment(
  assignmentId: number,
  data: AssignmentUpdate,
) {
  return apiRequest<Assignment>(
    `/assignments/${assignmentId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
}


// Marks an assignment as complete or incomplete
export function setAssignmentCompleted(
  assignmentId: number,
  isCompleted: boolean,
) {
  return updateAssignment(assignmentId, {
    is_completed: isCompleted,
  });
}


// Calls DELETE /assignments/{assignment_id}
export function deleteAssignment(
  assignmentId: number,
) {
  return apiRequest<void>(
    `/assignments/${assignmentId}`,
    {
      method: "DELETE",
    },
  );
}