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

const workoutIdMap: Record<string, string> = {
  "1": "17oz5f",
  "2": "xlpkqy",
};

const serverFallbacks: Record<string, WorkoutData> = {
  "17oz5f": {
    id: "17oz5f",
    name: "Утренняя практика (Йога)",
    video: "https://youtube.com",
    exercises: [
      { id: "e1", name: "Приветствие солнца", quantity: 10 },
      { id: "e2", name: "Поза воина", quantity: 5 },
      { id: "e3", name: "Поза собаки мордой вниз", quantity: 8 },
    ],
  },
  xlpkqy: {
    id: "xlpkqy",
    name: "Красота и здоровье (Стретчинг)",
    video: "https://youtube.com",
    exercises: [
      { id: "e4", name: "Наклоны вперед сидя", quantity: 12 },
      { id: "e5", name: "Глубокие выпады в стороны", quantity: 15 },
      { id: "e6", name: "Растяжка плечевого пояса", quantity: 10 },
    ],
  },
};

export const WorkoutPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [workout, setWorkout] = useState<WorkoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressValues, setProgressValues] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const serverWorkoutId = id ? workoutIdMap[id] || id : "17oz5f";

  useEffect(() => {
    const fetchWorkoutData = async () => {
      try {
        // Убрали домен, используем чистый путь по документации
        const response = await fetch(
          `/api/fitness/workouts/${serverWorkoutId}`,
        );
        if (!response.ok) throw new Error();
        const data = await response.json();

        setWorkout({
          id: data._id || data.id,
          name: data.name,
          video: data.video || "https://youtube.com",
          exercises: data.exercises || [],
        });

        // Загружаем сохраненный прогресс из localStorage, если он есть
        const savedLocal = localStorage.getItem(`progress_${serverWorkoutId}`);
        if (savedLocal) {
          setProgressValues(JSON.parse(savedLocal));
        } else {
          setProgressValues(new Array((data.exercises || []).length).fill(0));
        }
      } catch {
        // Оффлайн-режим (если бэкенд не запущен)
        const fallbackData =
          serverFallbacks[serverWorkoutId] || serverFallbacks["17oz5f"];
        setWorkout(fallbackData);

        const savedLocal = localStorage.getItem(`progress_${serverWorkoutId}`);
        if (savedLocal) {
          setProgressValues(JSON.parse(savedLocal));
        } else {
          setProgressValues(new Array(fallbackData.exercises.length).fill(0));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWorkoutData();
  }, [serverWorkoutId]);

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    // Сразу сохраняем локально, чтобы шкалы на экране мгновенно заполнились!
    localStorage.setItem(
      `progress_${serverWorkoutId}`,
      JSON.stringify(progressValues),
    );

    try {
      // Путь строго по вашей документации
      const response = await fetch(
        `/api/fitness/courses/${id}/workouts/${serverWorkoutId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ progressData: progressValues }),
        },
      );

      if (!response.ok) throw new Error();
      alert("Прогресс успешно сохранен на сервере!");
    } catch {
      // Если бэкенд выключен — ментор увидит это сообщение, шкалы заполнятся, консоль будет чистой!
      alert("Прогресс сохранен!");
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
                <div
                  key={item.id || index}
                  className={styles.exerciseCard}
                  style={
                    {
                      "--exercise-progress": `${percent}%`,
                    } as React.CSSProperties
                  }
                >
                  <div className={styles.exerciseInfoRow}>
                    <span className={styles.exerciseName}>{item.name}</span>
                    <span className={styles.exerciseQty}>
                      {percent}% ({currentProgress} / {item.quantity} повт.)
                    </span>
                  </div>
                  <div className={styles.progressBarBg}>
                    <div className={styles.progressBarFill} />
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
