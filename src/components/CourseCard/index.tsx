import styles from "./CourseCard.module.scss";

// Описываем типы данных, которые карточка будет принимать
interface CourseCardProps {
  id: string;
  name: string;
  duration: string;
  timePerDay: string;
  difficulty: string;
  image: string;
  onClick: () => void;
}

export const CourseCard = ({
  name,
  duration,
  timePerDay,
  difficulty,
  image,
  onClick,
}: CourseCardProps) => {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.imageWrapper}>
        <img src={image} alt={name} className={styles.courseImg} />
      </div>
      <div className={styles.infoBlock}>
        <h3 className={styles.courseName}>{name}</h3>
        <div className={styles.metaList}>
          <span className={styles.metaItem}>⏱️ {duration}</span>
          <span className={styles.metaItem}>🔥 {timePerDay}</span>
          <span className={styles.metaItem}>📈 {difficulty}</span>
        </div>
      </div>
    </div>
  );
};
