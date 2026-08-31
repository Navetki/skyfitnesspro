import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../../components/Header/index";
import { useAuth } from "../../hooks/useAuth";
import styles from "./ProfilePage.module.scss";

import yogaImg from "../../assets/yoga.png";
import stretchImg from "../../assets/stretching.png";
import fitnessImg from "../../assets/fitness.png";
import bodyflexImg from "../../assets/bodyflex.png";
import aerobicsImg from "../../assets/aerobics.png";

interface CourseItem {
  id: string;
  name: string;
  progress: number;
  image: string;
  btnText: string;
  workouts: string[];
}

interface ServerCourseItem {
  _id: string;
  nameRU: string;
  nameEN: string;
  description: string;
  difficulty: string;
  order: number;
  workouts: string[];
}

interface UserDataResponse {
  _id: string;
  email: string;
  selectedCourses?: string[];
  user?: {
    selectedCourses?: string[];
  };
}
const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

const globalWorkoutsDetails: Record<
  string,
  { nameRU: string; description: string }
> = {
  "17oz5f": {
    nameRU: "Утренняя практика",
    description: "Йога / Начальный уровень",
  },
  xlpkqy: {
    nameRU: "Красота и здоровье",
    description: "Стретчинг / Для гибкости",
  },
  x8abc2: {
    nameRU: "Интенсивный бодифлекс",
    description: "Дыхательные упражнения",
  },
};

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { logout, userEmail } = useAuth();
  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [myCourses, setMyCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  const getCourseImage = (id: string) => {
    if (id === "ab1c3f") return yogaImg;
    if (id === "kfqp0e") return stretchImg;
    if (id === "ypox9r") return fitnessImg;
    if (id === "6i67sm") return aerobicsImg;
    if (id === "q02a6i") return bodyflexImg;
    return fitnessImg;
  };

  useEffect(() => {
    const fetchProfileData = async () => {
      let token = localStorage.getItem("token");

      if (!token) {
        const userRaw = localStorage.getItem("user");
        if (userRaw) {
          try {
            const parsedUser = JSON.parse(userRaw);
            token = parsedUser.token || parsedUser.id || null;
          } catch {
            token = null;
          }
        }
      }

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userRes = await fetch(`${BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!userRes.ok) throw new Error();
        const userData = (await userRes.json()) as UserDataResponse;

        const selectedIds: string[] =
          userData.user?.selectedCourses || userData.selectedCourses || [];

        const coursesRes = await fetch(`${BASE_URL}/courses`);
        if (!coursesRes.ok) throw new Error();
        const allCoursesData = (await coursesRes.json()) as ServerCourseItem[];

        const allCoursesArray: CourseItem[] = allCoursesData.map(
          (item: ServerCourseItem) => ({
            id: item._id || "",
            name: item.nameRU || "Курс",
            progress: 0,
            image: getCourseImage(item._id || ""),
            workouts: item.workouts || [],
            btnText: "Начать тренировки",
          }),
        );

        const userCoursesArray = allCoursesArray.filter((course) =>
          selectedIds.includes(course.id),
        );

        setMyCourses(userCoursesArray);
      } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleCourseClick = (courseId: string) => {
    setActiveCourseId(courseId);
    setIsWorkoutModalOpen(true);
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка профиля...</div>;
  }

  return (
    <div className={styles.container}>
      <Header onLoginClick={() => navigate("/")} />

      <main className={styles.mainContent}>
        <section className={styles.userSection}>
          <h1 className={styles.title}>Профиль</h1>
          <div className={styles.userInfoCard}>
            <div className={styles.avatarLarge}>
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://w3.org"
              >
                <path
                  d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"
                  fill="#ABAEB6"
                />
              </svg>
            </div>
            <div className={styles.userText}>
              <h2 className={styles.loginName}>
                {userEmail ? userEmail.split("@")[0] : "test11"}
              </h2>
              <p className={styles.joinedText}>
                Логин: {userEmail || "test11@test.test"}
              </p>
              <button
                className={styles.logoutBtn}
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Выйти
              </button>
            </div>
          </div>
        </section>

        <section className={styles.coursesSection}>
          <h2 className={styles.sectionTitle}>Мои курсы</h2>
          {myCourses.length === 0 ? (
            <p className={styles.emptyText}>
              Вы пока не записались ни на один курс.
            </p>
          ) : (
            <div className={styles.coursesGrid}>
              {myCourses.map((course) => {
                const isStarted = course.progress > 0;
                return (
                  <div className={styles.courseCard} key={course.id}>
                    <img
                      src={course.image}
                      alt={course.name}
                      className={styles.courseImg}
                    />
                    <div className={styles.courseInfo}>
                      <h3 className={styles.courseName}>{course.name}</h3>

                      <div className={styles.metaBadgeRow}>
                        <span className={styles.metaBadge}>
                          <span className={styles.icon}>📅</span> 21 день
                        </span>
                        <span className={styles.metaBadge}>
                          <span className={styles.icon}>⚡</span> 20-30 мин/день
                        </span>
                      </div>

                      <div className={styles.difficultyBlock}>
                        Сложность:{" "}
                        {course.id === "ab1c3f" ? "Новичок" : "Средняя"}
                      </div>

                      <div className={styles.progressBlock}>
                        <span className={styles.progressLabel}>
                          Прогресс: {course.progress}%
                        </span>
                        <div className={styles.progressContainer}>
                          <div
                            className={styles.progressBar}
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>

                      <button
                        className={`${styles.courseBtn} ${isStarted ? styles.btnStarted : styles.btnNotStarted}`}
                        onClick={() => handleCourseClick(course.id)}
                      >
                        {isStarted ? "Продолжить" : "Начать тренировки"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {isWorkoutModalOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsWorkoutModalOpen(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.closeBtn}
              onClick={() => setIsWorkoutModalOpen(false)}
              style={{
                float: "right",
                background: "none",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
              }}
            >
              ×
            </button>
            <h3 className={styles.modalTitle}>Выберите тренировку</h3>
            <div className={styles.workoutsScrollList}>
              {(() => {
                const currentCourse = myCourses.find(
                  (c) => c.id === activeCourseId,
                );
                const currentWorkoutIds = currentCourse?.workouts || [];

                if (currentWorkoutIds.length === 0) {
                  return (
                    <div className={styles.noWorkouts}>
                      У этого курса пока нет тренировок
                    </div>
                  );
                }

                return currentWorkoutIds.map(
                  (workoutId: string, index: number) => {
                    const details = globalWorkoutsDetails[workoutId] || {
                      nameRU: `Тренировка ${index + 1}`,
                      description: "Описание тренировки",
                    };

                    return (
                      <div
                        key={workoutId || index}
                        className={styles.workoutItem}
                        onClick={() => {
                          setIsWorkoutModalOpen(false);
                          navigate(`/workout/${workoutId}`);
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <div className={styles.radioCircle} />
                        <div className={styles.workoutMeta}>
                          <span className={styles.wName}>{details.nameRU}</span>
                          <span className={styles.wDesc}>
                            {details.description}
                          </span>
                        </div>
                      </div>
                    );
                  },
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
