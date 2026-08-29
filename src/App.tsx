import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainPage } from "./pages/Main";
import { ProfilePage } from "./pages/Profile";
import { CoursePage } from "./pages/Course";
import { WorkoutPage } from "./pages/Workout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Главная страница со всеми курсами */}
        <Route path="/" element={<MainPage />} />

        {/* Страница конкретного курса (динамический id) */}
        <Route path="/course/:id" element={<CoursePage />} />

        {/* Личный кабинет пользователя */}
        <Route path="/profile" element={<ProfilePage />} />

        {/* Страница конкретной тренировки (динамический id) */}
        <Route path="/workout/:id" element={<WorkoutPage />} />

        {/* Заглушка для несуществующих страниц (404) */}
        <Route path="*" element={<div>Страница не найдена (404)</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
