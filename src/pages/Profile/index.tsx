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
  durationInDays?: number;
}

interface ServerCourseItem {
  _id: string;
  nameRU: string;
  nameEN: string;
  description: string;
  difficulty: string;
  order: number;
  workouts: string[];
  durationInDays: number;
}

interface WorkoutProgress {
  workoutId: string;
  workoutCompleted: boolean;
  progressData: number[];
}

interface CourseProgress {
  courseId: string;
  courseCompleted: boolean;
  workoutsProgress: WorkoutProgress[];
}

interface UserMeResponse {
  user: {
    _id: string;
    email: string;
    selectedCourses: string[];
    courseProgress: CourseProgress[];
  };
}

const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

const globalWorkoutsDetails: Record<
  string,
  { nameRU: string; description: string }
> = {
  "3yvozj": { nameRU: "Поклон солнцу", description: "Йога / Урок 1" },
  hfgxlo: { nameRU: "Асаны стоя", description: "Йога / Урок 2" },
  kcx5ai: { nameRU: "Раскрытие таза", description: "Йога / Урок 3" },
  kt6ah4: { nameRU: "Баланс на руках", description: "Йога / Урок 4" },
  mrhuag: { nameRU: "Релаксация", description: "Йога / Урок 5" },

  e9ghsb: {
    nameRU: "Техника дыхания",
    description: "Степ-аэробика / Разминка",
  },
  a1rqtt: { nameRU: "Базовые шаги", description: "Степ-аэробика / Урок 1" },
  mstcbg: { nameRU: "Связки шагов", description: "Степ-аэробика / Урок 2" },
  t3cpno: {
    nameRU: "Танцевальный степ",
    description: "Степ-аэробика / Интенсив",
  },

  "9mefwq": {
    nameRU: "Основы стретчинга",
    description: "Стретчинг / Разминка",
  },
  "9yolz2": { nameRU: "Разогрев мышц", description: "Стретчинг / Урок 1" },
  pi5vtr: { nameRU: "Глубокая растяжка", description: "Стретчинг / Урок 2" },

  xlpkqy: { nameRU: "Красота и здоровье", description: "Бодифлекс / Начало" },
  "17oz5f": { nameRU: "Утренняя практика", description: "Бодифлекс / Урок 1" },
  pyvaec: {
    nameRU: "Интенсивный комплекс",
    description: "Бодифлекс / Продвинутый",
  },

  gh7bd5: { nameRU: "Кардио-тренировка", description: "Фитнес / Урок 1" },
  hwsut5: { nameRU: "Силовой комплекс", description: "Фитнес / Урок 2" },
  n18r8v: { nameRU: "Прокачка пресса", description: "Фитнес / Урок 3" },
  dq9rzo: { nameRU: "Выносливость", description: "Фитнес / Урок 4" },
  rr70ie: { nameRU: "Растяжка и отдых", description: "Фитнес / Финал" },
  bc7bd5: { nameRU: "Кардио-тренировка", description: "Фитнес / Урок 1" },
  wsut5a: { nameRU: "Силовой комплекс", description: "Фитнес / Урок 2" },
  "18r8vn": { nameRU: "Прокачка пресса", description: "Фитнес / Урок 3" },
  q9rzod: { nameRU: "Выносливость", description: "Фитнес / Урок 4" },
  r701ee: { nameRU: "Растяжка и отдых", description: "Фитнес / Урок 5" },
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

    if (id === "kfpq8e") return stretchImg;

    if (id === "q02a6i") return aerobicsImg;

    if (id === "6i67sm") return bodyflexImg;

    if (id === "ypox9r") return fitnessImg;

    return "";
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
        const headers = { Authorization: `Bearer ${token}` };

        const userRes = await fetch(`${BASE_URL}/users/me`, { headers });
        if (!userRes.ok) throw new Error();
        const userData = (await userRes.json()) as UserMeResponse;

        const selectedIds: string[] = userData.user?.selectedCourses || [];

        const coursesRes = await fetch(`${BASE_URL}/courses`);
        if (!coursesRes.ok) throw new Error();
        const allCoursesData = (await coursesRes.json()) as ServerCourseItem[];

        const allCoursesArray: CourseItem[] = allCoursesData.map(
          (item: ServerCourseItem) => {
            const courseProgress = userData?.user?.courseProgress?.find(
              (cp: {
                courseId: string;
                workoutsProgress: {
                  workoutId: string;
                  workoutCompleted: boolean;
                  progressData: number[];
                }[];
              }) => cp.courseId === item._id,
            );

            const completedWorkouts =
              courseProgress?.workoutsProgress?.filter(
                (workout: { workoutCompleted: boolean }) =>
                  workout.workoutCompleted,
              ).length ?? 0;

            const coursePercent = item.workouts?.length
              ? Math.min(
                  Math.max(
                    Math.round(
                      (completedWorkouts / item.workouts.length) * 100,
                    ),
                    0,
                  ),
                  100,
                )
              : 0;

            return {
              id: item._id || "",
              name: item.nameRU || "Курс",
              progress: coursePercent,

              image: getCourseImage(item._id || ""),

              workouts: item.workouts || [],
              btnText: coursePercent > 0 ? "Продолжить" : "Начать тренировки",
              durationInDays: item.durationInDays,
            };
          },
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

  if (loading) return <div className={styles.loading}>Загрузка профиля...</div>;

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
              {myCourses.map((course) => (
                <div className={styles.courseCard} key={course.id}>
                  <img
                    src={course.image}
                    alt={course.name}
                    className={styles.courseImg}
                  />
                  <div className={styles.courseInfo}>
                    <h3 className={styles.courseName}>{course.name}</h3>

                    <div className={styles.progressBlock}>
                      <span className={styles.progressLabel}>
                        Прогресс {course.progress}%
                      </span>
                      <div className={styles.progressContainer}>
                        <div
                          className={styles.progressBar}
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>

                    <button
                      className={styles.courseBtn}
                      onClick={() => handleCourseClick(course.id)}
                    >
                      {course.btnText}
                    </button>
                  </div>
                </div>
              ))}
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
                  (
                    workoutItem:
                      | string
                      | {
                          _id?: string;
                          id?: string;
                          nameRU?: string;
                          description?: string;
                        },
                    index: number,
                  ) => {
                    const isObject =
                      typeof workoutItem === "object" && workoutItem !== null;

                    const id = isObject
                      ? workoutItem._id || workoutItem.id || ""
                      : workoutItem;
                    const nameRU = isObject
                      ? workoutItem.nameRU || `Тренировка ${index + 1}`
                      : globalWorkoutsDetails[id]?.nameRU ||
                        `Тренировка ${index + 1}`;
                    const description = isObject
                      ? workoutItem.description || "Описание тренировки"
                      : globalWorkoutsDetails[id]?.description ||
                        "Описание тренировки";

                    return (
                      <div
                        key={id || index}
                        className={styles.workoutItem}
                        onClick={() => {
                          setIsWorkoutModalOpen(false);
                          navigate(`/workout/${id}`);
                        }}
                      >
                        <div className={styles.radioCircle} />
                        <div className={styles.workoutMeta}>
                          <span className={styles.wName}>{nameRU}</span>
                          <span className={styles.wDesc}>{description}</span>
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
