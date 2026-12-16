// The dashboard provides an overview of daily nutrition goals, calorie consumption, and workout activity.

import { useState, useEffect } from "react";
import { Link } from "react-router";
import MacroBar from "./MacroBar";

function Dashboard() {
    const [totals, setTotals] = useState(null);
    const [goals, setGoals] = useState(null);
    const [workouts, setWorkouts] = useState([]);
    const [error, setError] = useState("");

    const today = new Date().toLocaleDateString("en-CA");

    // Loads the latest nutrition totals, goals, and workout information when the dashboard opens.
    useEffect(() => {
        async function loadDashboard() {
            try {
                const responses = await Promise.all([
                    fetch("/api/nutrition/daily?date=" + today),
                    fetch("/api/goals"),
                    fetch("/api/workouts")
                ]);

                if (responses.some(response => !response.ok)) {
                    throw new Error("Unable to load dashboard");
                }

                const [nutrition, targets, training] =
                    await Promise.all(
                        responses.map(response => response.json())
                    );

                setTotals(nutrition);
                setGoals(targets);
                setWorkouts(training);

            } catch (error) {
                setError(error.message);
            }
        }

        loadDashboard();
    }, [today]);

    if (error) {
        return <p className="error">{error}</p>;
    }

    if (!totals || !goals) {
        return <p>Loading dashboard...</p>;
    }

    const remaining = goals.calories - totals.calories;

    const percentage = Math.min(
        totals.calories / goals.calories * 100,
        100
    );

    const todayWorkouts = workouts.filter(
        workout => workout.date === today
    );

    const todaySets = todayWorkouts.reduce(
        (total, workout) => total + workout.sets.length,
        0
    );

    return (
        <div>
            <div className="page-heading">
                <h1>Daily Overview</h1>
                <p>
                    {new Date().toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric"
                    })}
                </p>
            </div>

            <section className="card">
                <h2>Daily Nutrition</h2>

                <div className="nutrition-summary">
                    <div
                        className="calorie-ring"
                        style={{
                            background:
                                "conic-gradient(#22c55e " +
                                percentage +
                                "%, #283548 0)"
                        }}
                    >
                        <div className="ring-center">
                            <strong>
                                {Math.abs(Math.round(remaining))}
                            </strong>
                            <span>
                                {remaining >= 0
                                    ? "kcal remaining"
                                    : "kcal over goal"}
                            </span>
                        </div>
                    </div>

                    <div className="calorie-details">
                        <p>Calories consumed</p>
                        <h2>{Math.round(totals.calories)}</h2>
                        <p>Daily goal: {goals.calories} kcal</p>
                    </div>
                </div>

                <MacroBar
                    label="Protein"
                    value={totals.protein}
                    goal={goals.protein}
                    color="#60a5fa"
                />

                <MacroBar
                    label="Carbohydrates"
                    value={totals.carbs}
                    goal={goals.carbs}
                    color="#fbbf24"
                />

                <MacroBar
                    label="Fat"
                    value={totals.fat}
                    goal={goals.fat}
                    color="#c084fc"
                />
            </section>

            <div className="quick-actions">
                <Link to="/nutrition" className="action-card">
                    <span>🍴</span>
                    <h3>Log Food</h3>
                    <p>Track your macros</p>
                </Link>

                <Link to="/workout" className="action-card">
                    <span>🏋</span>
                    <h3>Log Workout</h3>
                    <p>Track your training</p>
                </Link>
            </div>

            <section className="card">
                <h2>Today's Training</h2>

                <div className="stat-grid">
                    <div>
                        <strong>{todayWorkouts.length}</strong>
                        <p>Exercise entries</p>
                    </div>

                    <div>
                        <strong>{todaySets}</strong>
                        <p>Sets logged</p>
                    </div>
                </div>

                <Link to="/progress" className="primary-button">
                    View Progress
                </Link>
            </section>
        </div>
    );
}

export default Dashboard;
