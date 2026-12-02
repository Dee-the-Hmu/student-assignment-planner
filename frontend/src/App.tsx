import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  type User,
} from "./api/auth";

import {
  createCourse,
  deleteCourse,
  getCourses,
  updateCourse,
  type Course as ApiCourse,
} from "./api/courses";

import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  setAssignmentCompleted,
  updateAssignment,
  type Assignment as ApiAssignment,
} from "./api/assignments";

import {
  BookOpen, CalendarDays, Check, CheckCircle2, ChevronLeft, ChevronRight,
  ClipboardList, Clock3, LayoutDashboard, LogOut, Menu, Plus, Search,
  Sparkles, Target, X, XCircle,
} from 'lucide-react'

type Page = 'dashboard' | 'courses' | 'assignments'
type Status = 'In progress' | 'Not started' | 'Completed'
type Assignment = { id: number; title: string; course: string; due: string; date: string; status: Status; priority: 'High' | 'Medium' | 'Low' }
type Course = { id: number; code: string; name: string; instructor: string; color: string; total: number; completed: number }

const courses: Course[] = [
  { id: 1, code: 'CS 149', name: 'Operating Systems', instructor: 'Prof. Robert Nicholson', color: 'violet', total: 6, completed: 3 },
  { id: 2, code: 'CS 152', name: 'Compiler Design', instructor: 'Prof. Elena Martinez', color: 'blue', total: 4, completed: 2 },
  { id: 3, code: 'CS 174', name: 'Web Development', instructor: 'Prof. James Wilson', color: 'orange', total: 5, completed: 4 },
  { id: 4, code: 'CS 157A', name: 'Database Management', instructor: 'Prof. Sarah Kim', color: 'green', total: 3, completed: 1 },
]

const initialAssignments: Assignment[] = [
  { id: 1, title: 'Process Scheduling Worksheet', course: 'CS 149', due: 'Today', date: 'Nov 17, 2026', status: 'In progress', priority: 'High' },
  { id: 2, title: 'Mini Compiler — Code Generation', course: 'CS 152', due: 'Tomorrow', date: 'Nov 18, 2026', status: 'Not started', priority: 'High' },
  { id: 3, title: 'Responsive Portfolio Website', course: 'CS 174', due: 'Nov 20', date: 'Nov 20, 2026', status: 'In progress', priority: 'Medium' },
  { id: 4, title: 'ER Diagram Homework', course: 'CS 157A', due: 'Nov 23', date: 'Nov 23, 2026', status: 'Not started', priority: 'Medium' },
  { id: 5, title: 'Memory Management Quiz', course: 'CS 149', due: 'Nov 25', date: 'Nov 25, 2026', status: 'Completed', priority: 'Low' },
]

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [page, setPage] = useState<Page>("dashboard");
  const [assignments, setAssignments] = useState(initialAssignments);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  // Check whether a saved JWT token is still valid
  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setAuthLoading(false);
      return;
    }

    getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser);
      })
      .catch(() => {
        // Remove expired or invalid token
        logoutUser();
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

  const completed = assignments.filter(
    (assignment) => assignment.status === "Completed",
  ).length;

  const filtered = useMemo(
    () =>
      assignments.filter((assignment) =>
        `${assignment.title} ${assignment.course}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [assignments, search],
  );

  const toggleComplete = (id: number) => {
    setAssignments((items) =>
      items.map((assignment) =>
        assignment.id === id
          ? {
              ...assignment,
              status:
                assignment.status === "Completed"
                  ? "Not started"
                  : "Completed",
            }
          : assignment,
      ),
    );
  };

  const addAssignment = (
    title: string,
    course: string,
    date: string,
  ) => {
    setAssignments((items) => [
      {
        id: Date.now(),
        title,
        course,
        due: date,
        date,
        status: "Not started",
        priority: "Medium",
      },
      ...items,
    ]);

    setShowAdd(false);
  };
  
  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  const navigateTo = (nextPage: Page) => {
    setPage(nextPage);
    setSidebarOpen(false);
  };

  if (authLoading) {
    return <div className="auth-shell">Loading...</div>;
  }

  if (!user) {
    return <AuthPage onAuthenticated={setUser} />;
  }

  return <div className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><Sparkles size={18} /></div>
        <span>StudyFlow</span>
        <button
          type="button"
          className="icon-button sidebar-close"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        >
          <X size={20} />
        </button>
      </div>
      <div className="workspace-label">MY WORKSPACE</div>
      <nav>
        <NavItem icon={<LayoutDashboard size={19} />} label="Dashboard" active={page === 'dashboard'} onClick={() => navigateTo('dashboard')} />
        <NavItem
          icon={<ClipboardList size={19} />}
          label="Assignments"
          active={page === "assignments"}
          onClick={() => {
            navigateTo("assignments");
          }}
        />
        <NavItem icon={<BookOpen size={19} />} label="Courses" active={page === 'courses'} onClick={() => navigateTo('courses')} />
        <NavItem icon={<CalendarDays size={19} />} label="Calendar" soon onClick={() => {}} />
      </nav>
      <div className="sidebar-bottom">
      <NavItem
        icon={<LogOut size={19} />}
        label="Log out"
        onClick={handleLogout}
      />
      </div>
    </aside>
    {sidebarOpen && <div className="mobile-backdrop" onClick={() => setSidebarOpen(false)} />}
    <main className="main-content">
      <header className="topbar">
      <button
        type="button"
        className="icon-button mobile-menu"
        aria-label="Open navigation"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu size={21} />
      </button>
      {page !== "dashboard" && (
        <button
          type="button"
          className="icon-button mobile-back"
          aria-label="Back to dashboard"
          onClick={() => navigateTo("dashboard")}
        >
          <ChevronLeft size={21} />
        </button>
      )}
      <div className="topbar-spacer" />
      <div className="user-avatar">
      {user.name.slice(0, 2).toUpperCase()}
    </div>

    <div className="user-name">{user.name}</div>
      <ChevronRight size={16} className="muted" /></header>
      <div className="page-wrap">
        {page === "dashboard" && (
        <Dashboard
          userName={user.name}
          onNavigate={navigateTo}
        />
        )}
        {page === 'courses' && <Courses />}
        {page === 'assignments' && 
        <Assignments />
        }
      </div>
    </main>
    {showAdd && <AddModal onClose={() => setShowAdd(false)} onAdd={addAssignment} />}
  </div>
}

function AuthPage({
  onAuthenticated,
}: {
  onAuthenticated: (user: User) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [sjsuId, setSjsuId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      // Register the user first
      if (mode === "register") {
        await registerUser({
          sjsu_id: sjsuId,
          name,
          email,
          password,
        });
      }

      // Login after registration, or login directly
      const loginResponse = await loginUser({
        email,
        password,
      });

      // Save JWT for future protected requests
      localStorage.setItem(
        "access_token",
        loginResponse.access_token,
      );

      // Get the complete logged-in user
      const currentUser = await getCurrentUser();

      onAuthenticated(currentUser);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Authentication failed",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Sparkles size={18} />
          </div>
          <span>StudyFlow</span>
        </div>

        <div className="auth-heading">
          <p className="eyebrow">
            {mode === "login" ? "WELCOME BACK" : "GET STARTED"}
          </p>

          <h1>
            {mode === "login"
              ? "Welcome back!"
              : "Create your account"}
          </h1>

          <p>
            {mode === "login"
              ? "Sign in to continue planning your semester."
              : "Start organizing your assignments today."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>
                SJSU ID
                <input
                  required
                  value={sjsuId}
                  onChange={(event) =>
                    setSjsuId(event.target.value)
                  }
                  placeholder="123456789"
                  minLength={9}
                  maxLength={9}
                />
              </label>

              <label>
                Full name
                <input
                  required
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Mari Yamaguchi"
                />
              </label>
            </>
          )}

          <label>
            Email address
            <input
              required
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="At least 6 characters"
            />
          </label>

          {error && <p className="error-message">{error}</p>}

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}

            <ChevronRight size={17} />
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create one" : "Sign in"}
          </button>
        </p>
      </div>

      <p className="auth-footer">
        A simpler way to stay on top of your studies.
      </p>
    </div>
  );
}

function NavItem({ icon, label, active, badge, soon, onClick }: { icon: React.ReactNode; label: string; active?: boolean; badge?: number; soon?: boolean; onClick: () => void }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span>{badge !== undefined && <span className="nav-badge">{badge}</span>}{soon && <span className="soon">Soon</span>}</button>
}

function Dashboard({
  userName,
  onNavigate,
}: {
  userName: string;
  onNavigate: (page: Page) => void;
}) {
  const [assignments, setAssignments] = useState<
    ApiAssignment[]
  >([]);

  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAssignmentId, setUpdatingAssignmentId] =
    useState<number | null>(null);

  useEffect(() => {
    Promise.all([getAssignments(), getCourses()])
      .then(([assignmentData, courseData]) => {
        setAssignments(assignmentData);
        setCourses(courseData);
      })
      .catch((error) => {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load dashboard data",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  async function toggleAssignment(
    assignment: ApiAssignment,
  ) {
    setError("");
    setUpdatingAssignmentId(assignment.id);

    try {
      const updatedAssignment =
        await setAssignmentCompleted(
          assignment.id,
          !assignment.is_completed,
        );

      setAssignments((currentAssignments) =>
        currentAssignments.map((item) =>
          item.id === updatedAssignment.id
            ? updatedAssignment
            : item,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not update assignment",
      );
    } finally {
      setUpdatingAssignmentId(null);
    }
  }

  function formatDueDate(value: string) {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(value));
  }

  function getCourseCode(courseId: number) {
    const course = courses.find(
      (item) => item.id === courseId,
    );

    return course?.code ?? "Unknown course";
  }

  const completedCount = assignments.filter(
    (assignment) => assignment.is_completed,
  ).length;

  const activeCount =
    assignments.length - completedCount;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekEnd = new Date(today);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const dueThisWeekCount = assignments.filter(
    (assignment) => {
      if (assignment.is_completed) {
        return false;
      }

      const dueDate = new Date(assignment.due_date);

      return dueDate >= today && dueDate <= weekEnd;
    },
  ).length;

  const upcomingAssignments = assignments
    .filter((assignment) => !assignment.is_completed)
    .sort(
      (first, second) =>
        new Date(first.due_date).getTime() -
        new Date(second.due_date).getTime(),
    )
    .slice(0, 4);

  const firstName = userName.split(" ")[0];

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
    .format(new Date())
    .toUpperCase();

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">{dateLabel}</p>

          <h1>
            Good morning, {firstName} <span>✦</span>
          </h1>

          <p className="subtitle">
            Here’s what’s happening with your studies today.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("assignments")}
        >
          <Plus size={18} />
          Add assignment
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <section className="stats-grid">
        <Stat
          icon={<ClipboardList />}
          label="Active assignments"
          value={String(activeCount)}
          hint="Keep moving forward"
          color="purple"
        />

        <Stat
          icon={<Clock3 />}
          label="Due this week"
          value={String(dueThisWeekCount)}
          hint="Check your deadlines"
          color="orange"
        />

        <Stat
          icon={<CheckCircle2 />}
          label="Completed"
          value={String(completedCount)}
          hint="Great progress!"
          color="green"
        />

        <Stat
          icon={<Target />}
          label="Study streak"
          value="—"
          hint="Not tracked yet"
          color="blue"
        />
      </section>

      <div className="content-grid">
        <section className="panel upcoming-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming assignments</h2>
              <p>Stay on top of what’s next.</p>
            </div>

            <button
              className="text-button"
              onClick={() => onNavigate("assignments")}
            >
              View all
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="assignment-list">
            {upcomingAssignments.length === 0 && (
              <p>No upcoming assignments.</p>
            )}

            {upcomingAssignments.map((assignment) => (
              <div
                className="assignment-row"
                key={assignment.id}
              >
                <button
                  type="button"
                  className="check-box"
                  disabled={
                    updatingAssignmentId === assignment.id
                  }
                  onClick={() =>
                    toggleAssignment(assignment)
                  }
                />

                <div className="assignment-main">
                  <b>{assignment.title}</b>

                  <span>
                    {getCourseCode(assignment.course_id)}
                    <i>•</i>
                    {formatDueDate(
                      assignment.due_date,
                    )}
                  </span>
                </div>

                <ChevronRight
                  size={17}
                  className="muted"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="panel progress-panel">
          <div className="panel-heading">
            <div>
              <h2>Course progress</h2>
              <p>At a glance</p>
            </div>

            <button
              className="text-button"
              onClick={() => onNavigate("courses")}
            >
              All courses
              <ChevronRight size={16} />
            </button>
          </div>

          {courses.length === 0 && (
            <p>No courses yet.</p>
          )}

          {courses.map((course, index) => {
            const courseAssignments =
              assignments.filter(
                (assignment) =>
                  assignment.course_id === course.id,
              );

            const completedAssignments =
              courseAssignments.filter(
                (assignment) =>
                  assignment.is_completed,
              ).length;

            const totalAssignments =
              courseAssignments.length;

            const progress =
              totalAssignments === 0
                ? 0
                : Math.round(
                    (completedAssignments /
                      totalAssignments) *
                      100,
                  );

            const colors = [
              "violet",
              "blue",
              "orange",
              "green",
            ];

            const color =
              colors[index % colors.length];

            return (
              <div
                className="progress-course"
                key={course.id}
              >
                <div
                  className={`course-icon ${color}`}
                >
                  {course.code.replace(" ", "")}
                </div>

                <div className="progress-info">
                  <div className="progress-label">
                    <b>{course.code}</b>
                    <span>
                      {completedAssignments}/
                      {totalAssignments}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${color}`}
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}

function Stat({ icon, label, value, hint, color }: { icon: React.ReactNode; label: string; value: string; hint: string; color: string }) { return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong><small>{hint}</small></div></div> }
function AssignmentRow({ assignment: a, onToggle }: { assignment: Assignment; onToggle: (id: number) => void }) { return <div className={`assignment-row ${a.status === 'Completed' ? 'done' : ''}`}><button className={`check-box ${a.status === 'Completed' ? 'checked' : ''}`} onClick={() => onToggle(a.id)}>{a.status === 'Completed' && <Check size={14} />}</button><div className="assignment-main"><b>{a.title}</b><span>{a.course} <i>•</i> {a.due}</span></div><span className={`priority ${a.priority.toLowerCase()}`}>{a.priority}</span><ChevronRight size={17} className="muted" /></div> }

function Courses() {
  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] =
    useState<ApiCourse | null>(null);

  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingCourseId, setDeletingCourseId] =
    useState<number | null>(null);

  useEffect(() => {
    getCourses()
      .then((data) => {
        setCourses(data);
      })
      .catch((error) => {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load courses",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  function openAddModal() {
    setEditingCourse(null);
    setCourseName("");
    setCourseCode("");
    setError("");
    setIsModalOpen(true);
  }

  function openEditModal(course: ApiCourse) {
    setEditingCourse(course);
    setCourseName(course.name);
    setCourseCode(course.code);
    setError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCourse(null);
    setCourseName("");
    setCourseCode("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (editingCourse) {
        const updatedCourse = await updateCourse(
          editingCourse.id,
          {
            name: courseName,
            code: courseCode,
          },
        );

        setCourses((currentCourses) =>
          currentCourses.map((course) =>
            course.id === updatedCourse.id
              ? updatedCourse
              : course,
          ),
        );
      } else {
        const newCourse = await createCourse({
          name: courseName,
          code: courseCode,
        });

        setCourses((currentCourses) => [
          ...currentCourses,
          newCourse,
        ]);
      }

      closeModal();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save course",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(course: ApiCourse) {
    const confirmed = window.confirm(
      `Delete ${course.code} - ${course.name}?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setDeletingCourseId(course.id);

    try {
      await deleteCourse(course.id);

      setCourses((currentCourses) =>
        currentCourses.filter(
          (currentCourse) =>
            currentCourse.id !== course.id,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not delete course",
      );
    } finally {
      setDeletingCourseId(null);
    }
  }

  if (isLoading) {
    return <p>Loading courses...</p>;
  }

  return (
    <>
      <div className="page-title-row">
        <div>
          <p className="eyebrow">YOUR CLASSES</p>
          <h1>Courses</h1>
          <p className="subtitle">
            Organize your semester one course at a time.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add course
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="course-grid">
        {courses.map((course, index) => {
          const colors = [
            "violet",
            "blue",
            "orange",
            "green",
          ];

          const color = colors[index % colors.length];

          return (
            <div className="course-card" key={course.id}>
              <div className={`course-card-top ${color}`}>
                <span>{course.code}</span>

                <button
                  type="button"
                  className="more-button"
                  onClick={() => openEditModal(course)}
                >
                  Edit
                </button>
              </div>

              <div className="course-card-body">
                <h3>{course.name}</h3>
                <p>{course.code}</p>

                <div className="course-card-progress">
                  <div className="progress-label">
                    <span>Progress</span>
                    <b>0%</b>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${color}`}
                      style={{ width: "0%" }}
                    />
                  </div>
                </div>

                <div className="course-footer">
                  <span>
                    <ClipboardList size={15} />
                    0 assignments
                  </span>

                  <button
                    type="button"
                    className="text-button"
                    disabled={
                      deletingCourseId === course.id
                    }
                    onClick={() => handleDelete(course)}
                  >
                    {deletingCourseId === course.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          onClick={closeModal}
        >
          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editingCourse
                    ? "Edit course"
                    : "New course"}
                </h2>

                <p>
                  {editingCourse
                    ? "Update your course information."
                    : "Add a course to your planner."}
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Course name
                <input
                  required
                  value={courseName}
                  onChange={(event) =>
                    setCourseName(event.target.value)
                  }
                  placeholder="Operating Systems"
                />
              </label>

              <label>
                Course code
                <input
                  required
                  value={courseCode}
                  onChange={(event) =>
                    setCourseCode(event.target.value)
                  }
                  placeholder="CS149"
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingCourse
                      ? "Save changes"
                      : "Add course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function AddModal({ onClose, onAdd }: { onClose: () => void; onAdd: (title: string, course: string, date: string) => void }) { const [title, setTitle] = useState(''); const [course, setCourse] = useState('CS 149'); const [date, setDate] = useState('Nov 21, 2026'); return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><div><h2>New assignment</h2><p>Add something to your study plan.</p></div><button className="icon-button" onClick={onClose}><X size={20} /></button></div><label>Assignment name<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Reading response" /></label><div className="form-row"><label>Course<select value={course} onChange={e => setCourse(e.target.value)}>{courses.map(c => <option key={c.id}>{c.code}</option>)}</select></label><label>Due date<input value={date} onChange={e => setDate(e.target.value)} /></label></div><div className="modal-actions"><button className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={!title.trim()} onClick={() => onAdd(title, course, date)}>Add assignment</button></div></div></div> }

function Assignments() {
  const [assignments, setAssignments] = useState<
    ApiAssignment[]
  >([]);

  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<ApiAssignment | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingAssignmentId, setUpdatingAssignmentId] =
    useState<number | null>(null);
  const [deletingAssignmentId, setDeletingAssignmentId] =
    useState<number | null>(null);

  useEffect(() => {
    Promise.all([getAssignments(), getCourses()])
      .then(([assignmentData, courseData]) => {
        setAssignments(assignmentData);
        setCourses(courseData);
      })
      .catch((error) => {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load assignments",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  function formatDueDate(value: string) {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  }

  function formatDateTimeInput(value: string) {
    const date = new Date(value);
    const timezoneOffset =
      date.getTimezoneOffset() * 60 * 1000;

    return new Date(date.getTime() - timezoneOffset)
      .toISOString()
      .slice(0, 16);
  }

  function getCourseLabel(courseId: number) {
    const course = courses.find(
      (item) => item.id === courseId,
    );

    return course
      ? `${course.code} - ${course.name}`
      : "Unknown course";
  }

  function openCreateModal() {
    setEditingAssignment(null);
    setTitle("");
    setDescription("");
    setCourseId(courses[0] ? String(courses[0].id) : "");
    setDueDate("");
    setError("");
    setIsModalOpen(true);
  }

  function openEditModal(assignment: ApiAssignment) {
    setEditingAssignment(assignment);
    setTitle(assignment.title);
    setDescription(assignment.description ?? "");
    setCourseId(String(assignment.course_id));
    setDueDate(formatDateTimeInput(assignment.due_date));
    setError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingAssignment(null);
    setTitle("");
    setDescription("");
    setCourseId("");
    setDueDate("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (!courseId) {
      setError("Please select a course");
      return;
    }

    if (!dueDate) {
      setError("Please select a due date");
      return;
    }

    setIsSubmitting(true);

    try {
      const dueDateIso = new Date(dueDate).toISOString();

      if (editingAssignment) {
        const updatedAssignment = await updateAssignment(
          editingAssignment.id,
          {
            title: title.trim(),
            description: description.trim(),
            due_date: dueDateIso,
          },
        );

        setAssignments((currentAssignments) =>
          currentAssignments.map((assignment) =>
            assignment.id === updatedAssignment.id
              ? updatedAssignment
              : assignment,
          ),
        );
      } else {
        const newAssignment = await createAssignment(
          Number(courseId),
          {
            title: title.trim(),
            description:
              description.trim() || undefined,
            due_date: dueDateIso,
          },
        );

        setAssignments((currentAssignments) => [
          ...currentAssignments,
          newAssignment,
        ]);
      }

      closeModal();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save assignment",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleComplete(
    assignment: ApiAssignment,
  ) {
    setError("");
    setUpdatingAssignmentId(assignment.id);

    try {
      const updatedAssignment =
        await setAssignmentCompleted(
          assignment.id,
          !assignment.is_completed,
        );

      setAssignments((currentAssignments) =>
        currentAssignments.map((item) =>
          item.id === updatedAssignment.id
            ? updatedAssignment
            : item,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not update assignment",
      );
    } finally {
      setUpdatingAssignmentId(null);
    }
  }

  async function handleDelete(
    assignment: ApiAssignment,
  ) {
    const confirmed = window.confirm(
      `Delete "${assignment.title}"?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setDeletingAssignmentId(assignment.id);

    try {
      await deleteAssignment(assignment.id);

      setAssignments((currentAssignments) =>
        currentAssignments.filter(
          (item) => item.id !== assignment.id,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not delete assignment",
      );
    } finally {
      setDeletingAssignmentId(null);
    }
  }

  const filteredAssignments = assignments.filter(
    (assignment) => {
      const matchesSearch =
        `${assignment.title} ${getCourseLabel(
          assignment.course_id,
        )}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCourse =
        courseFilter === "all" ||
        assignment.course_id === Number(courseFilter);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "completed" &&
          assignment.is_completed) ||
        (statusFilter === "incomplete" &&
          !assignment.is_completed);

      return (
        matchesSearch &&
        matchesCourse &&
        matchesStatus
      );
    },
  );

  if (isLoading) {
    return <p>Loading assignments...</p>;
  }

  return (
    <>
      <div className="page-title-row">
        <div>
          <p className="eyebrow">YOUR WORK</p>
          <h1>Assignments</h1>
          <p className="subtitle">
            Manage your deadlines and keep making progress.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateModal}
          disabled={courses.length === 0}
        >
          <Plus size={18} />
          Add assignment
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            placeholder="Search assignments..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={courseFilter}
          onChange={(event) =>
            setCourseFilter(event.target.value)
          }
        >
          <option value="all">All courses</option>

          {courses.map((course) => (
            <option
              key={course.id}
              value={course.id}
            >
              {course.code}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="all">All statuses</option>
          <option value="incomplete">Incomplete</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <section className="panel full-panel">
        <div className="table-head">
          <span>ASSIGNMENT</span>
          <span>COURSE</span>
          <span>DUE DATE</span>
          <span>STATUS</span>
          <span>ACTIONS</span>
        </div>

        {filteredAssignments.length === 0 && (
          <p>No assignments found.</p>
        )}

        {filteredAssignments.map((assignment) => (
          <div
            className="table-row"
            key={assignment.id}
          >
            <div className="table-assignment">
              <button
                type="button"
                className={`check-box ${
                  assignment.is_completed
                    ? "checked"
                    : ""
                }`}
                disabled={
                  updatingAssignmentId === assignment.id
                }
                onClick={() =>
                  handleToggleComplete(assignment)
                }
              >
                {assignment.is_completed && (
                  <Check size={14} />
                )}
              </button>

              <b>{assignment.title}</b>
            </div>

            <span>
              {getCourseLabel(assignment.course_id)}
            </span>

            <span>
              {formatDueDate(assignment.due_date)}
            </span>

            <span
              className={`status-pill ${
                assignment.is_completed
                  ? "completed"
                  : "not-started"
              }`}
            >
              {assignment.is_completed
                ? "Completed"
                : "Not started"}
            </span>

            <div className="assignment-actions">
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  openEditModal(assignment)
                }
              >
                Edit
              </button>

              <button
                type="button"
                className="text-button"
                disabled={
                  deletingAssignmentId === assignment.id
                }
                onClick={() =>
                  handleDelete(assignment)
                }
              >
                {deletingAssignmentId === assignment.id
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        ))}
      </section>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          onClick={closeModal}
        >
          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editingAssignment
                    ? "Edit assignment"
                    : "New assignment"}
                </h2>

                <p>
                  {editingAssignment
                    ? "Update assignment details."
                    : "Add something to your study plan."}
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Assignment title
                <input
                  required
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  placeholder="Reading response"
                />
              </label>

              <label>
                Description
                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Optional description"
                />
              </label>

              <label>
                Course
                <select
                  required
                  value={courseId}
                  disabled={Boolean(editingAssignment)}
                  onChange={(event) =>
                    setCourseId(event.target.value)
                  }
                >
                  {courses.map((course) => (
                    <option
                      key={course.id}
                      value={course.id}
                    >
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Due date
                <input
                  required
                  type="datetime-local"
                  value={dueDate}
                  onChange={(event) =>
                    setDueDate(event.target.value)
                  }
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingAssignment
                      ? "Save changes"
                      : "Add assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default App
