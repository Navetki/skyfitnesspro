import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Header.module.scss";
import logoImg from "../../assets/logo.svg";

interface HeaderProps {
  onLoginClick: () => void;
}

export const Header = ({ onLoginClick }: HeaderProps) => {
  const navigate = useNavigate();
  const { isAuthenticated, logout, userEmail } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <img src={logoImg} alt="SkyFitnessPro" />
      </Link>

      <div className={styles.userBlock}>
        {!isAuthenticated ? (
          <button className={styles.loginBtn} onClick={onLoginClick}>
            Войти
          </button>
        ) : (
          <div className={styles.profileWrapper}>
            <div
              className={styles.profileInfo}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className={styles.avatarPlaceholder}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://w3.org"
                >
                  <path
                    d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"
                    fill="#FFF"
                  />
                </svg>
              </div>
              <span className={styles.userName}>
                {userEmail || "Пользователь"}
              </span>
              <span
                className={`${styles.arrow} ${isMenuOpen ? styles.arrowOpen : ""}`}
              >
                <svg
                  width="14"
                  height="9"
                  viewBox="0 0 14 9"
                  fill="none"
                  xmlns="http://w3.org"
                >
                  <path
                    d="M1 1L7 7L13 1"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            {isMenuOpen && (
              <div className={styles.dropdownMenu}>
                <Link to="/profile" onClick={() => setIsMenuOpen(false)}>
                  Мой профиль
                </Link>
                <button onClick={handleLogout}>Выйти</button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
