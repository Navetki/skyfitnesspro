import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { authService } from "../../services/authService";
import styles from "./AuthModal.module.scss";
import logoImg from "../../assets/logo.svg";

interface AuthModalProps {
  onClose: () => void;
}

export const AuthModal = ({ onClose }: AuthModalProps) => {
  const { login } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");

  const validatePassword = (pass: string) => {
    if (pass.length < 6) return "Пароль должен быть не менее 6 символов";
    if (!/[A-Z]/.test(pass))
      return "Пароль должен содержать хотя бы одну заглавную букву";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass))
      return "Пароль должен содержать хотя бы один спецсимвол";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Заполните все поля");
      return;
    }

    if (isRegisterMode) {
      const passError = validatePassword(password);
      if (passError) {
        setError(passError);
        return;
      }
      if (password !== repeatPassword) {
        setError("Пароли не совпадают");
        return;
      }

      try {
        await authService.register(email, password);
        const loginData = await authService.login(email, password);

        localStorage.setItem("user", JSON.stringify(loginData));
        localStorage.setItem("login", email);

        login(loginData.token, email);
        onClose();
        window.location.reload();
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Произошла неизвестная ошибка");
        }
      }
    } else {
      try {
        const loginData = await authService.login(email, password);

        localStorage.setItem("user", JSON.stringify(loginData));
        localStorage.setItem("login", email);

        login(loginData.token, email);
        onClose();
        window.location.reload();
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Неверный логин или пароль");
        }
      }
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>
          ×
        </button>
        <img src={logoImg} alt="SkyFitnessPro" className={styles.logo} />
        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Пароль"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {isRegisterMode && (
            <input
              type="password"
              placeholder="Повторите пароль"
              className={styles.input}
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
            />
          )}
          {error && <span className={styles.errorText}>{error}</span>}
          <button type="submit" className={styles.submitBtn}>
            {isRegisterMode ? "Зарегистрироваться" : "Войти"}
          </button>
        </form>
        <button
          className={styles.switchBtn}
          onClick={() => {
            setIsRegisterMode(!isRegisterMode);
            setError("");
          }}
        >
          {isRegisterMode ? "Уже есть аккаунт? Войти" : "Зарегистрироваться"}
        </button>
      </div>
    </div>
  );
};
