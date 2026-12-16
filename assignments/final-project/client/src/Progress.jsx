// The Progress page brings together nutrition and strength analytics. Users can switch between chart categories and customize how the data is displayed.

import { useState, useEffect } from "react";
import { Link } from "react-router";
import NutritionCharts from "./NutritionCharts";
import StrengthCharts from "./StrengthCharts";

function Progress() {
    const [history, setHistory] = useState([]);
    const [goals, setGoals] = useState(null);
    const [exercises, setExercises] = useState([]);
    const [exerciseId, setExerciseId] = useState("");
    const [strength, setStrength] = useState([]);
    const [range, setRange] = useState("All");
    const [period, setPeriod] = useState("weekly");
    const [tab, setTab] = useState("nutrition");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Loads nutrition history, goals, exercises, and workouts from the backend.
        async function loadData() {
            try {
                const responses = await Promise.all([
                    fetch("/api/nutrition/history"),
                    fetch("/api/goals"),
                    fetch("/api/exercises"),
                    fetch("/api/workouts")
                ]);

                if (responses.some(response => !response.ok)) {
                    throw new Error("Could not load progress data");
                }

                const [nutrition, targets, library, workouts] =
                    await Promise.all(
                        responses.map(response => response.json())
                    );

                setHistory(nutrition);
                setGoals(targets);
                setExercises(library);

                if (workouts.length > 0) {
                    setExerciseId(workouts[0].exerciseId);
                } else if (library.length > 0) {
                    setExerciseId(library[0]._id);
                }

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, []);

    useEffect(() => {
        if (!exerciseId) {
            return;
        }

        // Cancels outdated requests when the user switches exercises.
        const controller = new AbortController();

        setStrength([]);

        // Requests progression data for the currently selected exercise.
        async function loadStrength() {
            try {
                const response = await fetch(
                    "/api/progress/" + exerciseId,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Could not load exercise progress");
                }

                setStrength(await response.json());

            } catch (error) {
                if (error.name !== "AbortError") {
                    setError(error.message);
                }
            }
        }

        loadStrength();

        return () => controller.abort();
    }, [exerciseId]);

    if (loading) {
        return <p>Loading progress...</p>;
    }

    if (error) {
        return <p className="error">{error}</p>;
    }

    return (
        <div>
            <div className="page-heading">
                <h1>Progress</h1>
                <p>See how your nutrition and training change over time.</p>
            </div>

            <div className="progress-tabs">
                <button
                    className={
                        tab === "nutrition" ? "selected-tab" : ""
                    }
                    onClick={() => setTab("nutrition")}
                >
                    Nutrition
                </button>

                <button
                    className={
                        tab === "strength" ? "selected-tab" : ""
                    }
                    onClick={() => setTab("strength")}
                >
                    Strength
                </button>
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

            {tab === "nutrition" && goals && (
                <NutritionCharts
                    history={history}
                    goals={goals}
                    range={range}
                    period={period}
                />
            )}

            {tab === "strength" && (
                <>
                    <section className="card">
                        <label>
                            Select Exercise

                            <select
                                value={exerciseId}
                                onChange={event =>
                                    setExerciseId(event.target.value)
                                }
                            >
                                {exercises.map(exercise => (
                                    <option
                                        key={exercise._id}
                                        value={exercise._id}
                                    >
                                        {exercise.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {exerciseId && (
                            <Link
                                to={"/exercise/" + exerciseId}
                                className="secondary-button history-link"
                            >
                                View Exercise Details
                            </Link>
                        )}
                    </section>

                    <StrengthCharts
                        key={exerciseId}
                        progress={strength}
                        range={range}
                        period={period}
                    />
                </>
            )}
        </div>
    );
}

export default Progress;
