import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "../../components/Header/index";
import { useAuth } from "../../hooks/useAuth";
import styles from "./CoursePage.module.scss";
import runManImg from "../../assets/Run-man.svg";

import yogaImg from "../../assets/yoga.png";
import stretchImg from "../../assets/stretching.png";
import fitnessImg from "../../assets/fitness.png";
import bodyflexImg from "../../assets/bodyflex.png";
import aerobicsImg from "../../assets/aerobics.png";

interface CourseData {
  _id: string;
  nameRU: string;
  directions?: string[];
}

const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

export const CoursePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);

  const courseName = course?.nameRU || "";
  const lowerName = courseName.toLowerCase();

  const currentImg = lowerName.includes("йога")
    ? yogaImg
    : lowerName.includes("стретчинг")
      ? stretchImg
      : lowerName.includes("фитнес")
        ? fitnessImg
        : lowerName.includes("степ") || lowerName.includes("аэробика")
          ? bodyflexImg
          : lowerName.includes("бодифлекс")
            ? aerobicsImg
            : fitnessImg;

  const styleId = lowerName.includes("йога")
    ? "1"
    : lowerName.includes("стретчинг")
      ? "2"
      : lowerName.includes("фитнес")
        ? "3"
        : lowerName.includes("степ") || lowerName.includes("аэробика")
          ? "4"
          : lowerName.includes("бодифлекс")
            ? "5"
            : "1";

  useEffect(() => {
    if (!id) return;
    fetch(`${BASE_URL}/courses/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setCourse({
          _id: id,
          nameRU: data.nameRU || "Курс",
          directions: data.directions || [],
        });
        setLoading(false);
      })
      .catch(() => {
        setCourse({
          _id: id,
          nameRU: "Курс",
          directions: [],
        });
        setLoading(false);
      });
  }, [id]);

  const handleActionClick = async () => {
    if (!isAuthenticated) {
      alert(
        "Пожалуйста, авторизуйтесь на главной странице, чтобы добавить курс.",
      );
      navigate("/");
      return;
    }

    const token =
      localStorage.getItem("token") ||
      JSON.parse(localStorage.getItem("user") || "{}").token;

    if (!token) {
      alert("Авторизация не найдена. Войдите заново.");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/courses/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) throw new Error();

      alert("Курс успешно добавлен!");
      navigate("/profile");
    } catch {
      alert("Не удалось добавить курс");
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <Header onLoginClick={() => navigate("/")} />
        <main className={styles.mainContent}>
          <p className={styles.loadingText}>Загрузка курса...</p>
        </main>
      </div>
    );
  }

  const directions = course?.directions || [];

  return (
    <div className={styles.container} data-course-id={styleId}>
      <Header onLoginClick={() => navigate("/")} />
      <main className={styles.mainContent}>
        <section className={styles.heroSection}>
          <div className={styles.heroBanner}>
            <h1 className={styles.title}>{courseName}</h1>
            <img src={currentImg} alt="Banner" className={styles.heroImg} />
          </div>
        </section>

        {directions.length > 0 && (
          <section className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Подойдет для вас, если:</h2>
            <div className={styles.benefitsGrid}>
              {directions.map((text, index) => (
                <div className={styles.benefitCard} key={index}>
                  <span className={styles.benefitNum}>{index + 1}</span>
                  <p className={styles.benefitText}>{text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={styles.actionSection}>
          <div className={styles.actionCard}>
            <div className={styles.actionInfo}>
              <h3 className={styles.actionTitle}>Начните путь к новому телу</h3>
              <ul className={styles.actionList}>
                <li>• проработка всех групп мышц</li>
                <li>• тренировка суставов</li>
                <li>• улучшение циркуляции крови</li>
              </ul>
              <button className={styles.actionBtn} onClick={handleActionClick}>
                Добавить курс
              </button>
            </div>
            <img src={runManImg} alt="Runner" className={styles.runnerImg} />
          </div>
        </section>
      </main>
    </div>
  );
};
