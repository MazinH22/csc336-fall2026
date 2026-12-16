// This file controls the application routes. React Router allows users to navigate between pages without reloading the entire website.

import {
    BrowserRouter,
    Routes,
    Route,
    Link
} from "react-router";

import Layout from "./Layout";
import Dashboard from "./Dashboard";
import Nutrition from "./Nutrition";
import Workout from "./Workout";
import Progress from "./Progress";
import ExerciseDetail from "./ExerciseDetail";
import Settings from "./Settings";

function ComingSoon({ title }) {
    return (
        <section className="card">
            <h1>{title}</h1>
            <p>This page is currently under development.</p>
        </section>
    );
}

// Displays an error page when the user visits a route that does not exist.
function NotFound() {
    return (
        <section className="card">
            <h1>Page Not Found</h1>
            <p>This page does not exist.</p>
            <Link to="/" className="primary-button">
                Return Home
            </Link>
        </section>
    );
}

// Defines the main application and connects each URL to its corresponding component.
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route index element={<Dashboard />} />

                    <Route
                        path="nutrition"
                        element={<Nutrition />}
                    />

                    <Route
                        path="workout"
                        element={<Workout />}
                    />

                    <Route
                        path="progress"
                        element={<Progress />}
                    />

                    <Route
                        path="settings"
                        element={<Settings />}
                    />

                    <Route path="exercise/:id" element={<ExerciseDetail />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
