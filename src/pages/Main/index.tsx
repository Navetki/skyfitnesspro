import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../../components/Header/index";
import { CourseCard } from "../../components/CourseCard/index";
import { AuthModal } from "../../components/AuthModal/index";
import styles from "./MainPage.module.scss";

import yogaImg from "../../assets/yoga.png";
import stretchImg from "../../assets/stretching.png";
import fitnessImg from "../../assets/fitness.png";
import bodyflexImg from "../../assets/bodyflex.png";
import aerobicsImg from "../../assets/aerobics.png";

export const MainPage = () => {
  const navigate = useNavigate();
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollBtn(true);
      } else {
        setShowScrollBtn(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const coursesData = [
    {
      id: "1",
      name: "Йога",
      duration: "25 дней",
      timePerDay: "20-30 мин/день",
      difficulty: "Простой",
      image: yogaImg,
    },
    {
      id: "2",
      name: "Стретчинг",
      duration: "25 дней",
      timePerDay: "20-30 мин/день",
      difficulty: "Средний",
      image: stretchImg,
    },
    {
      id: "3",
      name: "Фитнес",
      duration: "25 дней",
      timePerDay: "20-30 мин/день",
      difficulty: "Сложный",
      image: fitnessImg,
    },
    {
      id: "4",
      name: "Бодифлекс",
      duration: "25 дней",
      timePerDay: "20-30 мин/день",
      difficulty: "Простой",
      image: bodyflexImg,
    },
    {
      id: "5",
      name: "Аэробика",
      duration: "25 дней",
      timePerDay: "20-30 мин/день",
      difficulty: "Средний",
      image: aerobicsImg,
    },
  ];

  return (
    <div className={styles.container}>
      <Header onLoginClick={() => setIsAuthModalOpen(true)} />

      <main className={styles.mainContent}>
        <section className={styles.heroSection}>
          <h1 className={styles.title}>
            Начните заниматься спортом
            <br />и улучшите качество жизни
          </h1>

          <div className={styles.promoBanner}>
            <span className={styles.promoText}>
              Измени своё
              <br />
              тело за полгода!
            </span>
          </div>
        </section>

        <h2 className={styles.subtitle}>Online-тренировки для занятий дома</h2>

        <div className={styles.coursesGrid}>
          {coursesData.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              name={course.name}
              duration={course.duration}
              timePerDay={course.timePerDay}
              difficulty={course.difficulty}
              image={course.image}
              onClick={() => navigate(`/course/${course.id}`)}
            />
          ))}
        </div>
      </main>

      {showScrollBtn && (
        <button className={styles.scrollTopBtn} onClick={scrollToTop}>
          Наверх ↑
        </button>
      )}

      {isAuthModalOpen && (
        <AuthModal onClose={() => setIsAuthModalOpen(false)} />
      )}
    </div>
  );
};
