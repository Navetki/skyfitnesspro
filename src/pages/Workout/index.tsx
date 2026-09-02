import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "../../components/Header/index";
import styles from "./WorkoutPage.module.scss";

interface Exercise {
  id: string;
  name: string;
  quantity: number;
}

interface WorkoutData {
  id: string;
  name: string;
  video: string;
  exercises: Exercise[];
}

interface UserProgressData {
  _id: string;
  workoutId: string;
  progress: number[];
}

interface UserMeResponse {
  _id: string;
  email: string;
  selectedCourses: string[];
  progress?: UserProgressData[];
}
const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

export const WorkoutPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState<WorkoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressValues, setProgressValues] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const serverWorkoutId = id && id !== "undefined" ? id : "17oz5f";

  const getAuthToken = (): string | null => {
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
    return token;
  };

  useEffect(() => {
    const fetchWorkoutAndProgress = async () => {
      const token = getAuthToken();
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      try {
        const workoutRes = await fetch(
          `${BASE_URL}/workouts/${serverWorkoutId}`,
          {
            method: "GET",
            headers,
          },
        );
        if (!workoutRes.ok) throw new Error();
        const workoutData = await workoutRes.json();

        const currentWorkout: WorkoutData = {
          id: workoutData._id || workoutData.id || serverWorkoutId,
          name: workoutData.name,
          video: workoutData.video || "https://youtube.com",
          exercises: workoutData.exercises || [],
        };

        setWorkout(currentWorkout);

        if (token) {
          const userRes = await fetch(`${BASE_URL}/users/me`, {
            method: "GET",
            headers,
          });

          if (userRes.ok) {
            const userData = (await userRes.json()) as UserMeResponse;
            const currentProgressObj = userData.progress?.find(
              (p: UserProgressData) => p.workoutId === serverWorkoutId,
            );

            if (
              currentProgressObj &&
              Array.isArray(currentProgressObj.progress)
            ) {
              setProgressValues(currentProgressObj.progress);
              return;
            }
          }
        }

        setProgressValues(new Array(currentWorkout.exercises.length).fill(0));
      } catch (error) {
        console.error("Ошибка загрузки:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkoutAndProgress();
  }, [serverWorkoutId]);

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getAuthToken();

    if (!token) {
      alert("Авторизация не найдена. Войдите заново.");
      return;
    }

    let courseId = "ab1c3f";
    if (
      serverWorkoutId === "e9ghsb" ||
      serverWorkoutId === "alrqtt" ||
      serverWorkoutId === "mstcbg" ||
      serverWorkoutId === "t3cpno"
    ) {
      courseId = "6i67sm";
    } else if (
      serverWorkoutId === "9mefwq" ||
      serverWorkoutId === "9yo1z2" ||
      serverWorkoutId === "pi5vtr"
    ) {
      courseId = "kfqp0e";
    } else if (
      serverWorkoutId === "xlpkqy" ||
      serverWorkoutId === "17oz5f" ||
      serverWorkoutId === "pyvaec"
    ) {
      courseId = "q02a6i";
    } else if (
      serverWorkoutId === "gh7bd5" ||
      serverWorkoutId === "hwsut5" ||
      serverWorkoutId === "n18r8v" ||
      serverWorkoutId === "dq9rzo" ||
      serverWorkoutId === "rr701e"
    ) {
      courseId = "ypox9r";
    }

    try {
      const cleanProgressData: number[] = (workout?.exercises || []).map(
        (_, index) => {
          const val = progressValues[index];
          const num = Number(val);
          return isNaN(num) ? 0 : num;
        },
      );

      const response = await fetch(
        `${BASE_URL}/courses/${courseId}/workouts/${serverWorkoutId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            progressData: cleanProgressData,
          }),
        },
      );

      if (response.status === 400) {
        const errorData = (await response
          .clone()
          .json()
          .catch(() => ({}))) as { message?: string };
        if (errorData.message?.includes("Пользователь не был добавлен")) {
          const enrollResponse = await fetch(`${BASE_URL}/users/me/courses`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ courseId }),
          });

          if (enrollResponse.ok) {
            await fetch(
              `${BASE_URL}/courses/${courseId}/workouts/${serverWorkoutId}`,
              {
                method: "PATCH",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ progressData: cleanProgressData }),
              },
            );
          }
        }
      }

      alert("Прогресс успешно сохранен на сервере!");
      navigate("/profile");
    } catch (error) {
      console.error("Ошибка сохранения:", error);
      alert("Не удалось сохранить прогресс.");
    } finally {
      setIsModalOpen(false);
    }
  };

  const handleInputChange = (index: number, value: string) => {
    const updatedValues = [...progressValues];
    updatedValues[index] = Number(value) || 0;
    setProgressValues(updatedValues);
  };

  if (loading)
    return <div className={styles.loading}>Загрузка тренировки...</div>;
  if (!workout)
    return <div className={styles.error}>Тренировка не найдена</div>;

  return (
    <div className={styles.container}>
      <Header onLoginClick={() => navigate("/")} />
      <main className={styles.mainContent}>
        <h1 className={styles.courseTitle}>Тренировка</h1>
        <h2 className={styles.workoutTitle}>{workout.name}</h2>

        <div className={styles.videoWrapper}>
          <iframe
            src={workout.video}
            className={styles.videoPlayer}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={workout.name}
          />
        </div>

        <section className={styles.exercisesSection}>
          <h3 className={styles.sectionTitle}>Упражнения тренировки</h3>
          <div className={styles.exercisesList}>
            {workout.exercises.map((item, index) => {
              const currentProgress = progressValues[index] || 0;
              const percent = Math.min(
                Math.round((currentProgress / item.quantity) * 100),
                100,
              );

              return (
                <div key={item.id || index} className={styles.exerciseCard}>
                  <div className={styles.exerciseInfoRow}>
                    <span className={styles.exerciseName}>{item.name}</span>
                    <span className={styles.exerciseQty}>
                      {percent}% ({currentProgress} / {item.quantity} повт.)
                    </span>
                  </div>
                  <div className={styles.progressBarBg}>
                    <div
                      className={styles.progressBarFill}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <button
            className={styles.progressBtn}
            onClick={() => setIsModalOpen(true)}
          >
            Заполнить свой прогресс
          </button>
        </section>
      </main>

      {isModalOpen && (
        <div className={styles.overlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.closeBtn}
              onClick={() => setIsModalOpen(false)}
            >
              ×
            </button>
            <h3 className={styles.modalTitle}>Мой прогресс</h3>
            <form onSubmit={handleProgressSubmit} className={styles.form}>
              {workout.exercises.map((item, index) => (
                <div key={item.id || index} className={styles.inputGroup}>
                  <label className={styles.label}>
                    Сколько раз вы сделали "{item.name}"?
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    className={styles.input}
                    value={progressValues[index] || ""}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                  />
                </div>
              ))}
              <button type="submit" className={styles.submitBtn}>
                Сохранить результаты
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
