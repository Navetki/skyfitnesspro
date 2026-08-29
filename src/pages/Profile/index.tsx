import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../../components/Header/index";
import { useAuth } from "../../hooks/useAuth";
import styles from "./ProfilePage.module.scss";

import yogaImg from "../../assets/yoga.png";
import stretchImg from "../../assets/stretching.png";

interface CourseItem {
  id: string;
  name: string;
  progress: number;
  image: string;
  btnText: string;
}

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { logout, userEmail } = useAuth();
  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);

  // Получаем актуальный список курсов напрямую при каждом рендере (как просил ментор)
  const getMyCourses = (): CourseItem[] => {
    const defaultCourses = [
      {
        id: "1",
        name: "Йога",
        progress: 40,
        image: yogaImg,
        btnText: "Продолжить",
      },
      {
        id: "2",
        name: "Стретчинг",
        progress: 0,
        image: stretchImg,
        btnText: "Начать тренировки",
      },
    ];

    const hasAddedCourse = localStorage.getItem("userCourses");
    if (hasAddedCourse) {
      try {
        return JSON.parse(hasAddedCourse);
      } catch {
        return defaultCourses;
      }
    }
    return defaultCourses;
  };

  const myCourses = getMyCourses();

  const workoutsList = [
    {
      id: "w1",
      name: "Утренняя практика",
      desc: "Йога на каждый день / 1 день",
      done: true,
    },
    {
      id: "w2",
      name: "Красота и здоровье",
      desc: "Йога на каждый день / 2 день",
      done: true,
    },
    {
      id: "w3",
      name: "Асаны стоя",
      desc: "Йога на каждый день / 3 день",
      done: false,
    },
    {
      id: "w4",
      name: "Растягиваем мышцы бедра",
      desc: "Йога на каждый день / 4 day",
      done: false,
    },
    {
      id: "w5",
      name: "Гибкость спины",
      desc: "Йога на каждый день / 5 день",
      done: false,
    },
  ];

  const handleCourseBtnClick = (courseId: string) => {
    setActiveCourseId(courseId);
    setIsWorkoutModalOpen(true);
  };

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
                {userEmail ? userEmail.split("@")[0] : "Сергей"}
              </h2>
              <p className={styles.joinedText}>
                Логин: {userEmail || "sergey.petrov96"}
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
          <div className={styles.coursesGrid}>
            {myCourses.map((course) => (
              <div
                key={course.id}
                className={styles.courseCard}
                style={
                  {
                    "--progress-width": `${course.progress}%`,
                  } as React.CSSProperties
                }
              >
                <div className={styles.imgWrapper}>
                  <img
                    src={course.image}
                    alt={course.name}
                    className={styles.courseImg}
                  />
                </div>
                <div className={styles.cardContent}>
                  <h3 className={styles.courseName}>{course.name}</h3>
                  <div className={styles.progressBlock}>
                    <div className={styles.progressInfo}>
                      <span>Прогресс {course.progress}%</span>
                    </div>
                    <div className={styles.progressBarBg}>
                      <div className={styles.progressBarFill} />
                    </div>
                  </div>
                  <button
                    className={styles.goWorkoutBtn}
                    onClick={() => handleCourseBtnClick(course.id)}
                  >
                    {course.btnText}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {isWorkoutModalOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsWorkoutModalOpen(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Выберите тренировку</h3>
            <div className={styles.workoutsScrollList}>
              {workoutsList.map((w) => (
                <div
                  key={w.id}
                  className={styles.workoutItem}
                  onClick={() => {
                    setIsWorkoutModalOpen(false);
                    navigate(`/workout/${activeCourseId || "1"}`);
                  }}
                >
                  <div className={styles.radioCircle} data-done={w.done} />
                  <div className={styles.workoutMeta}>
                    <span className={styles.wName} data-done={w.done}>
                      {w.name}
                    </span>
                    <span className={styles.wDesc}>{w.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
