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
  name: string;
  description?: string;
  directions?: string[];
  workouts?: string[];
}

const imagesMap: Record<string, string> = {
  "1": yogaImg,
  "2": stretchImg,
  "3": fitnessImg,
  "4": bodyflexImg,
  "5": aerobicsImg,
  йога: yogaImg,
  стретчинг: stretchImg,
  фитнес: fitnessImg,
  бодифлекс: bodyflexImg,
  аэробика: aerobicsImg,
};

const fallbacks: Record<
  string,
  { name: string; directions: string[]; tags: string[] }
> = {
  "1": {
    name: "Йога",
    directions: [
      "Давно хотели попробовать йогу, но не решались начать.",
      "Хотите укрепить позвоночник, избавиться от болей в спине и суставах.",
      "Ищете активность, полезную для тела и души.",
    ],
    tags: [
      "Йога для новичков",
      "Кундалини-йога",
      "Хатха-йога",
      "Классическая йога",
      "Йогатерапия",
      "Аштанга-йога",
    ],
  },
  "2": {
    name: "Стретчинг",
    directions: [
      "Вы хотите развить гибкость тела и улучшить осанку.",
      "Ищете безопасные тренировки для снятия напряжения после работы.",
      "Желаете укрепить суставы и сделать мышцы более эластичными.",
    ],
    tags: [
      "Разминка",
      "Мышечный тонус",
      "Гибкость связок",
      "Релаксация",
      "Осанка",
      "Снижение стресса",
    ],
  },
};

export const CoursePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/fitness/courses/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setCourse(data);
        setLoading(false);
      })
      .catch(() => {
        const local = fallbacks[id] || fallbacks["2"];
        setCourse({ _id: id, name: local.name, directions: local.directions });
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

    const token = localStorage.getItem("token");
    try {
      const response = await fetch("/api/fitness/users/me/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId: id }),
      });

      if (!response.ok) throw new Error();

      const updatedCourses = [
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
      localStorage.setItem("userCourses", JSON.stringify(updatedCourses));

      alert("Курс успешно добавлен!");
      navigate("/profile");
    } catch {
      const updatedCourses = [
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
      localStorage.setItem("userCourses", JSON.stringify(updatedCourses));

      alert("Курс добавлен!");
      navigate("/profile");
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

  const courseKey = course?.name?.toLowerCase() || "";
  const currentImg =
    (id ? imagesMap[id] : null) || imagesMap[courseKey] || stretchImg;
  const directions = course?.directions || fallbacks[id || "2"].directions;
  const tags = fallbacks[id || "1"]?.tags || ["Спорт", "Здоровье"];

  return (
    <div className={styles.container} data-course-id={id || "1"}>
      <Header onLoginClick={() => navigate("/")} />
      <main className={styles.mainContent}>
        <section className={styles.heroSection}>
          <div className={styles.heroBanner}>
            <h1 className={styles.title}>{course?.name || "Курс"}</h1>
            <img src={currentImg} alt="Banner" className={styles.heroImg} />
          </div>
        </section>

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

        <section className={styles.tagsSection}>
          <h2 className={styles.tagsTitle}>Направления</h2>
          <div className={styles.tagsBlockContainer}>
            <div className={styles.tagsGrid}>
              {tags.map((tag, index) => (
                <div key={index} className={styles.tagItem}>
                  <span className={styles.tagPlus}>✦</span> {tag}
                </div>
              ))}
            </div>
          </div>
        </section>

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
