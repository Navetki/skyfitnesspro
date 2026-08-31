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

interface Course {
  _id: string;
  nameRU: string;
  difficulty: string;
  order: number;
}
const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

export const MainPage = () => {
  const navigate = useNavigate();
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getCourseImage = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("йога")) return yogaImg;
    if (n.includes("стретчинг")) return stretchImg;
    if (n.includes("бодифлекс")) return aerobicsImg;
    if (n.includes("аэробика")) return bodyflexImg;
    if (n.includes("фитнес")) return fitnessImg;
    return fitnessImg;
  };

  const getCourseDifficulty = (diff: string) => {
    const d = diff ? diff.toLowerCase() : "средний";
    if (d === "начальный") return "Простой";
    if (d === "средний") return "Средний";
    if (d === "сложный") return "Сложный";
    return "Средний";
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(`${BASE_URL}/courses`);
        if (!response.ok) {
          throw new Error("Не удалось загрузить список курсов");
        }

        const data = await response.json();

        const rawArray: Course[] = Array.isArray(data)
          ? data.map((item) => ({
              _id: item._id || item.id || "",
              nameRU: item.nameRU || "Курс",
              difficulty: item.difficulty || "средний",
              order: item.order || 0,
            }))
          : Object.keys(data).map((key) => ({
              _id: key,
              nameRU: data[key].nameRU || "Курс",
              difficulty: data[key].difficulty || "средний",
              order: data[key].order || 0,
            }));

        const yoga = rawArray.find((c) =>
          c.nameRU.toLowerCase().includes("йога"),
        );
        const stretch = rawArray.find((c) =>
          c.nameRU.toLowerCase().includes("стретчинг"),
        );
        const fitness = rawArray.find((c) =>
          c.nameRU.toLowerCase().includes("фитнес"),
        );
        const aerobics = rawArray.find((c) =>
          c.nameRU.toLowerCase().includes("аэробика"),
        );
        const bodyflex = rawArray.find((c) =>
          c.nameRU.toLowerCase().includes("бодифлекс"),
        );

        const orderedCourses: Course[] = [];
        if (yoga) orderedCourses.push(yoga);
        if (stretch) orderedCourses.push(stretch);
        if (fitness) orderedCourses.push(fitness);
        if (aerobics) orderedCourses.push(aerobics);
        if (bodyflex) orderedCourses.push(bodyflex);

        setCourses(orderedCourses);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Что-то пошло не так");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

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

        {isLoading && <div className={styles.loading}>Загрузка курсов...</div>}

        {error && <div className={styles.error}>Ошибка: {error}</div>}

        {!isLoading && !error && (
          <div className={styles.coursesGrid}>
            {courses.map((course) => (
              <CourseCard
                key={course._id}
                id={course._id}
                _id={course._id}
                name={course.nameRU}
                duration="25 дней"
                timePerDay="20-30 мин/день"
                difficulty={getCourseDifficulty(course.difficulty)}
                image={getCourseImage(course.nameRU)}
                onClick={() => navigate(`/course/${course._id}`)}
              />
            ))}
          </div>
        )}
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
