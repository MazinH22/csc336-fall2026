// This page displays detailed information for an individual exercise using its MongoDB ID in the URL.

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import StrengthCharts from "./StrengthCharts";
import WorkoutHistory from "./WorkoutHistory";

function ExerciseDetail() {
    // Retrieves the exercise ID from the React Router URL.
    const { id } = useParams();
    // Allows the component to return the user to the Progress page.
    const navigate = useNavigate();

    const [exercise, setExercise] = useState(null);
    const [progress, setProgress] = useState([]);
    const [workouts, setWorkouts] = useState([]);
    const [range, setRange] = useState("All");
    const [period, setPeriod] = useState("weekly");
    const [error, setError] = useState("");

    // Loads exercise information, progression statistics, and workout history for the selected ID.
    async function loadExercise() {
        try {
            const responses = await Promise.all([
                fetch("/api/exercises/" + id),
                fetch("/api/progress/" + id),
                fetch("/api/workouts?exerciseId=" + id)
            ]);

            if (responses.some(response => !response.ok)) {
                throw new Error("Could not load exercise details");
            }

            const [details, history, training] =
                await Promise.all(
                    responses.map(response => response.json())
                );

            setExercise(details);
            setProgress(history);
            setWorkouts(training);

        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        setExercise(null);
        setError("");
        loadExercise();
    }, [id]);

    // Removes a workout and refreshes the exercise details and charts.
    async function deleteWorkout(workoutId) {
        if (!window.confirm("Remove this workout?")) {
            return;
        }

        try {
            const response = await fetch(
                "/api/workouts/" + workoutId,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error("Could not delete workout");
            }

            await loadExercise();

        } catch (error) {
            setError(error.message);
        }
    }

    if (error) {
        return (
            <section className="card">
                <p className="error">{error}</p>

                <button
                    className="secondary-button"
                    onClick={() => navigate("/progress")}
                >
                    Return to Progress
                </button>
            </section>
        );
    }

    if (!exercise) {
        return <p>Loading exercise...</p>;
    }

    return (
        <div>
            <button
                className="secondary-button back-button"
                onClick={() => navigate("/progress")}
            >
                Return to Progress
            </button>

            <div className="page-heading">
                <h1>{exercise.name}</h1>
                <p>{exercise.muscleGroup}</p>
            </div>

            <section className="card">
                <div className="form-grid">
                    <label>
                        Date Range

                        <select
                            value={range}
                            onChange={event =>
                                setRange(event.target.value)
                            }
                        >
                            <option value="7">Last 7 Days</option>
                            <option value="30">Last 30 Days</option>
                            <option value="90">Last 90 Days</option>
                            <option value="All">All Time</option>
                        </select>
                    </label>

                    <label>
                        Display By

                        <select
                            value={period}
                            onChange={event =>
                                setPeriod(event.target.value)
                            }
                        >
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                        </select>
                    </label>
                </div>
            </section>

            <StrengthCharts
                key={id}
                progress={progress}
                range={range}
                period={period}
            />

            <WorkoutHistory
                workouts={workouts}
                onDelete={deleteWorkout}
            />
        </div>
    );
}

export default ExerciseDetail;
