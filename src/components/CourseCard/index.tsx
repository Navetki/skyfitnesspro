import styles from "./CourseCard.module.scss";

interface CourseCardProps {
  id?: string;
  _id?: string;
  name: string;
  duration: string;
  timePerDay: string;
  difficulty: string;
  image: string;
  onClick: () => void;
}

export const CourseCard = ({
  id,
  _id,
  name,
  duration,
  timePerDay,
  difficulty,
  image,
  onClick,
}: CourseCardProps) => {
  const actualId = _id || id || "";

  return (
    <div className={styles.card} id={actualId} onClick={onClick}>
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
