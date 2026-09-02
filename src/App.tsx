import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainPage } from "./pages/Main";
import { ProfilePage } from "./pages/Profile";
import { CoursePage } from "./pages/Course";
import { WorkoutPage } from "./pages/Workout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />

        <Route path="/course/:id" element={<CoursePage />} />

        <Route path="/profile" element={<ProfilePage />} />

        <Route path="/workout/:id" element={<WorkoutPage />} />

        <Route path="*" element={<div>Страница не найдена (404)</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
