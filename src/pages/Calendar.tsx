import { useEffect, useMemo, useState } from "react";
import { getProjectsApi, getTasksApi } from "../services/api";

interface CalendarProject {
  id: number;
  name: string;
  description?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  manager?: {
    id: number;
    name: string;
    email: string;
  };
}

interface CalendarTask {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  dueDate?: string | null;
  projectId: number;
  project?: {
    id: number;
    name: string;
  };
  assignedTo?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

type CalendarEvent = {
  id: string;
  type: "PROJECT_START" | "PROJECT_END" | "TASK";
  title: string;
  date: string;
  project?: CalendarProject;
  task?: CalendarTask;
};

const Calendar = () => {
  const [projects, setProjects] = useState<CalendarProject[]>([]);
  const [tasks, setTasks] = useState<CalendarTask[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentDate, setCurrentDate] = useState(
    new Date()
  );

  const [selectedEvent, setSelectedEvent] =
    useState<CalendarEvent | null>(null);

  const loadCalendarData = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectsData, tasksData] =
        await Promise.all([
          getProjectsApi(),
          getTasksApi(),
        ]) as [
          { projects?: CalendarProject[] },
          { tasks?: CalendarTask[] },
        ];

      setProjects(projectsData.projects || []);
      setTasks(tasksData.tasks || []);
    } catch (error) {
      console.error(
        "Failed to load calendar data:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load calendar data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarData();
  }, []);

  const events = useMemo<CalendarEvent[]>(() => {
    const calendarEvents: CalendarEvent[] = [];

    projects.forEach((project) => {
      if (project.startDate) {
        calendarEvents.push({
          id: `project-start-${project.id}`,
          type: "PROJECT_START",
          title: `${project.name} starts`,
          date: project.startDate,
          project,
        });
      }

      if (project.endDate) {
        calendarEvents.push({
          id: `project-end-${project.id}`,
          type: "PROJECT_END",
          title: `${project.name} ends`,
          date: project.endDate,
          project,
        });
      }
    });

    tasks.forEach((task) => {
      if (task.dueDate) {
        calendarEvents.push({
          id: `task-${task.id}`,
          type: "TASK",
          title: task.title,
          date: task.dueDate,
          task,
        });
      }
    });

    return calendarEvents;
  }, [projects, tasks]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    year,
    month,
    1
  ).getDay();

  const previousMonth = () => {
    setCurrentDate(
      new Date(year, month - 1, 1)
    );
    setSelectedEvent(null);
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(year, month + 1, 1)
    );
    setSelectedEvent(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedEvent(null);
  };

  const isToday = (day: number) => {
    const today = new Date();

    return (
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === day
    );
  };

  const formatDate = (date?: string | null) => {
    if (!date) {
      return "Not set";
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Not set";
    }

    return parsed.toLocaleDateString();
  };

  const getEventsForDay = (day: number) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date);

      return (
        eventDate.getFullYear() === year &&
        eventDate.getMonth() === month &&
        eventDate.getDate() === day
      );
    });
  };

  const calendarCells = [];

  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(
      <div
        key={`empty-${i}`}
        className="calendar-day calendar-day-empty"
      />
    );
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dayEvents = getEventsForDay(day);

    calendarCells.push(
      <div
        key={day}
        className={`calendar-day ${
          isToday(day)
            ? "calendar-day-today"
            : ""
        }`}
      >
        <div className="calendar-day-number">
          <span>{day}</span>

          {isToday(day) && (
            <small>Today</small>
          )}
        </div>

        <div className="calendar-events">
          {dayEvents.map((event) => (
            <button
              key={event.id}
              type="button"
              className={`calendar-event calendar-event-${event.type.toLowerCase()}`}
              onClick={() =>
                setSelectedEvent(event)
              }
              title={event.title}
            >
              <span className="calendar-event-dot" />

              <span className="calendar-event-title">
                {event.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <span>Loading calendar...</span>
      </div>
    );
  }

  return (
    <div className="calendar-page">

      {/* HEADER */}

      <section className="calendar-hero">
        <div>
          <span className="dashboard-kicker">
            SCHEDULE
          </span>

          <h2>Calendar</h2>

          <p>
            Keep track of project milestones
            and task deadlines.
          </p>
        </div>

        <div className="calendar-header-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={goToToday}
          >
            Today
          </button>

          <button
            type="button"
            className="calendar-nav-button"
            onClick={previousMonth}
            aria-label="Previous month"
          >
            ←
          </button>

          <button
            type="button"
            className="calendar-nav-button"
            onClick={nextMonth}
            aria-label="Next month"
          >
            →
          </button>
        </div>
      </section>

      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* CALENDAR */}

      <section className="panel calendar-panel">

        <div className="calendar-toolbar">
          <div>
            <span className="panel-kicker">
              MONTH VIEW
            </span>

            <h3>{monthName}</h3>
          </div>

          <div className="calendar-legend">
            <span>
              <i className="legend-dot legend-task" />
              Task due
            </span>

            <span>
              <i className="legend-dot legend-project-start" />
              Project start
            </span>

            <span>
              <i className="legend-dot legend-project-end" />
              Project end
            </span>
          </div>
        </div>

        <div className="calendar-weekdays">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="calendar-grid">
          {calendarCells}
        </div>
      </section>

      {/* SELECTED EVENT */}

      {selectedEvent && (
        <section className="panel calendar-details-panel">

          <div className="panel-header">
            <div>
              <span className="panel-kicker">
                EVENT DETAILS
              </span>

              <h3>
                {selectedEvent.title}
              </h3>

              <p>
                {formatDate(
                  selectedEvent.date
                )}
              </p>
            </div>

            <button
              type="button"
              className="panel-action"
              onClick={() =>
                setSelectedEvent(null)
              }
            >
              Close
            </button>
          </div>

          {selectedEvent.type ===
            "TASK" &&
            selectedEvent.task && (
              <div className="calendar-event-details">

                <div className="detail-item">
                  <span>Status</span>
                  <strong>
                    {selectedEvent.task.status.replace(
                      "_",
                      " "
                    )}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Priority</span>
                  <strong>
                    {selectedEvent.task.priority}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Project</span>
                  <strong>
                    {
                      selectedEvent.task
                        .project?.name
                    }
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Assigned Developer</span>
                  <strong>
                    {
                      selectedEvent.task
                        .assignedTo?.name ||
                      "Unassigned"
                    }
                  </strong>
                </div>

                <div className="detail-item detail-item-wide">
                  <span>Description</span>
                  <strong>
                    {
                      selectedEvent.task
                        .description ||
                      "No description"
                    }
                  </strong>
                </div>

              </div>
            )}

          {(selectedEvent.type ===
            "PROJECT_START" ||
            selectedEvent.type ===
              "PROJECT_END") &&
            selectedEvent.project && (
              <div className="calendar-event-details">

                <div className="detail-item">
                  <span>Project</span>
                  <strong>
                    {
                      selectedEvent.project
                        .name
                    }
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Status</span>
                  <strong>
                    {selectedEvent.project.status.replace(
                      "_",
                      " "
                    )}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Project Manager</span>
                  <strong>
                    {
                      selectedEvent.project
                        .manager?.name ||
                      "Not assigned"
                    }
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Manager Email</span>
                  <strong>
                    {
                      selectedEvent.project
                        .manager?.email ||
                      "Not available"
                    }
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Start Date</span>
                  <strong>
                    {formatDate(
                      selectedEvent.project
                        .startDate
                    )}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>End Date</span>
                  <strong>
                    {formatDate(
                      selectedEvent.project
                        .endDate
                    )}
                  </strong>
                </div>

                <div className="detail-item detail-item-wide">
                  <span>Description</span>
                  <strong>
                    {
                      selectedEvent.project
                        .description ||
                      "No description"
                    }
                  </strong>
                </div>

              </div>
            )}

        </section>
      )}

      {/* SUMMARY */}

      <section className="calendar-summary-grid">

        <div className="panel calendar-summary-card">
          <span className="panel-kicker">
            PROJECTS
          </span>

          <strong>{projects.length}</strong>

          <p>Projects in workspace</p>
        </div>

        <div className="panel calendar-summary-card">
          <span className="panel-kicker">
            TASKS
          </span>

          <strong>{tasks.length}</strong>

          <p>Total tasks</p>
        </div>

        <div className="panel calendar-summary-card">
          <span className="panel-kicker">
            EVENTS
          </span>

          <strong>{events.length}</strong>

          <p>Scheduled events</p>
        </div>

        <div className="panel calendar-summary-card">
          <span className="panel-kicker">
            THIS MONTH
          </span>

          <strong>
            {
              events.filter((event) => {
                const date = new Date(
                  event.date
                );

                return (
                  date.getFullYear() ===
                    year &&
                  date.getMonth() === month
                );
              }).length
            }
          </strong>

          <p>Events this month</p>
        </div>

      </section>
    </div>
  );
};

export default Calendar;