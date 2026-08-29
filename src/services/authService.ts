const BASE_URL = "https://wedev-api.sky.pro/api/fitness";

export const authService = {
  async register(email: string, password: string) {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Ошибка регистрации");
    }
    return response.json();
  },

  async login(email: string, password: string) {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Неверный логин или пароль");
    }
    return response.json();
  },
};
