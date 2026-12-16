// The Settings page allows users to customize their daily nutrition goals and save them permanently in MongoDB.

import { useState, useEffect } from "react";

function Settings() {
    const [goals, setGoals] = useState(null);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        // Retrieves the currently saved nutrition targets from the backend.
        async function loadGoals() {
            try {
                const response = await fetch("/api/goals");

                if (!response.ok) {
                    throw new Error("Could not load goals");
                }

                setGoals(await response.json());

            } catch (error) {
                setError(error.message);
            }
        }

        loadGoals();
    }, []);

    // Updates an individual nutrition goal in the form.
    function updateGoal(field, value) {
        setGoals(previous => ({
            ...previous,
            [field]: value
        }));
    }

    // Sends the updated nutrition goals to the Express server.
    async function saveGoals(event) {
        event.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch("/api/goals", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    calories: Number(goals.calories),
                    protein: Number(goals.protein),
                    carbs: Number(goals.carbs),
                    fat: Number(goals.fat)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setGoals(data);
            setMessage("Your nutrition goals have been saved!");

        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    if (!goals) {
        return (
            <p className={error ? "error" : ""}>
                {error || "Loading settings..."}
            </p>
        );
    }

    // Protein contains approximately four calories per gram.
    const proteinCalories = Number(goals.protein) * 4;
    // Carbohydrates contain approximately four calories per gram.
    const carbCalories = Number(goals.carbs) * 4;
    // Fat contains approximately nine calories per gram.
    const fatCalories = Number(goals.fat) * 9;

    // Calculates the combined calories represented by the macro targets.
    const macroCalories =
        proteinCalories + carbCalories + fatCalories;

    // Compares the macro calorie total with the user's daily calorie goal.
    const difference =
        Number(goals.calories) - macroCalories;

    return (
        <div>
            <div className="page-heading">
                <h1>Settings</h1>
                <p>Customize your FuelTrack experience.</p>
            </div>

            <section className="card">
                <h2>Daily Nutrition Goals</h2>

                <p>
                    Set your own daily calorie and macro targets.
                </p>

                <form onSubmit={saveGoals}>
                    <label>
                        Daily Calories (kcal)

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={goals.calories}
                            onChange={event =>
                                updateGoal(
                                    "calories",
                                    event.target.value
                                )
                            }
                            required
                        />
                    </label>

                    <label>
                        Protein (g)

                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={goals.protein}
                            onChange={event =>
                                updateGoal(
                                    "protein",
                                    event.target.value
                                )
                            }
                            required
                        />
                    </label>

                    <label>
                        Carbohydrates (g)

                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={goals.carbs}
                            onChange={event =>
                                updateGoal(
                                    "carbs",
                                    event.target.value
                                )
                            }
                            required
                        />
                    </label>

                    <label>
                        Fat (g)

                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={goals.fat}
                            onChange={event =>
                                updateGoal(
                                    "fat",
                                    event.target.value
                                )
                            }
                            required
                        />
                    </label>

                    <div className="macro-breakdown">
                        <h3>Macro Calorie Breakdown</h3>

                        {[
                            {
                                label: "Protein",
                                calories: proteinCalories,
                                color: "#60a5fa"
                            },
                            {
                                label: "Carbohydrates",
                                calories: carbCalories,
                                color: "#fbbf24"
                            },
                            {
                                label: "Fat",
                                calories: fatCalories,
                                color: "#c084fc"
                            }
                        ].map(item => (
                            <div
                                className="breakdown-row"
                                key={item.label}
                            >
                                <span style={{ color: item.color }}>
                                    {item.label}
                                </span>

                                <strong>
                                    {item.calories} kcal
                                </strong>
                            </div>
                        ))}

                        <div className="macro-distribution">
                            {macroCalories > 0 &&
                                [
                                    {
                                        value: proteinCalories,
                                        color: "#60a5fa"
                                    },
                                    {
                                        value: carbCalories,
                                        color: "#fbbf24"
                                    },
                                    {
                                        value: fatCalories,
                                        color: "#c084fc"
                                    }
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            width:
                                                item.value /
                                                macroCalories *
                                                100 + "%",
                                            backgroundColor: item.color
                                        }}
                                    />
                                ))
                            }
                        </div>

                        <div className="breakdown-row">
                            <strong>Total Macro Calories</strong>
                            <strong>{macroCalories} kcal</strong>
                        </div>

                        {Math.abs(difference) > 10 ? (
                            <p className="goal-warning">
                                Your macro targets differ from
                                your calorie goal by approximately
                                {" "}{Math.abs(difference)} kcal.
                            </p>
                        ) : (
                            <p className="status-message">
                                Your macro targets are consistent
                                with your calorie goal.
                            </p>
                        )}
                    </div>

                    <button
                        className="primary-button full-width"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Goals"}
                    </button>

                    {message && (
                        <p className="status-message">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="error">{error}</p>
                    )}
                </form>
            </section>

            <section className="card">
                <h2>About FuelTrack</h2>

                <p>
                    FuelTrack is a nutrition and workout tracking
                    application that helps users log meals,
                    calculate macros, record exercises and
                    visualize their progress over time.
                </p>

                <div className="breakdown-row">
                    <span>Version</span>
                    <strong>1.0</strong>
                </div>

                <div className="breakdown-row">
                    <span>Developer</span>
                    <strong>Mazin Hashem</strong>
                </div>

                <div className="breakdown-row">
                    <span>Course</span>
                    <strong>CSC336 Final Project</strong>
                </div>

                <p className="empty-message">
                    Food product data is provided by Open Food Facts.
                    Nutrition values may vary by product and preparation.
                </p>

                <a
                    href="https://world.openfoodfacts.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="secondary-button history-link"
                >
                    Open Food Facts
                </a>
            </section>
        </div>
    );
}

export default Settings;
