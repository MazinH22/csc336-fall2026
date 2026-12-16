// The workout page allows users to select exercises, record multiple sets, and review previous training sessions.

import { useState, useEffect } from "react";
import ExerciseSelector from "./ExerciseSelector";
import WorkoutSet from "./WorkoutSet";
import WorkoutHistory from "./WorkoutHistory";

function Workout() {
    const [exercises, setExercises] = useState([]);
    const [workouts, setWorkouts] = useState([]);
    const [exerciseId, setExerciseId] = useState("");

    const [date, setDate] = useState(
        new Date().toLocaleDateString("en-CA")
    );

    const [sets, setSets] = useState([
        { weight: "", reps: "" }
    ]);

    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const [historyFilter, setHistoryFilter] = useState("All");

    // Retrieves the exercise library from MongoDB through the Express API.
    async function loadExercises() {
        try {
            const response = await fetch("/api/exercises");

            if (!response.ok) {
                throw new Error("Could not load exercises");
            }

            setExercises(await response.json());

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Loads previously recorded workouts so the user can review their training history.
    async function loadWorkouts() {
        try {
            const response = await fetch("/api/workouts");

            if (!response.ok) {
                throw new Error("Could not load workouts");
            }

            setWorkouts(await response.json());

        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadExercises();
        loadWorkouts();
    }, []);

    // Updates the selected field of one set while keeping the remaining sets unchanged.
    function updateSet(index, field, value) {
        setSets(previous =>
            previous.map((set, position) =>
                position === index
                    ? { ...set, [field]: value }
                    : set
            )
        );
    }

    // Adds another set and copies the previous set values for convenience.
    function addSet() {
        if (sets.length >= 50) {
            return;
        }

        const lastSet = sets[sets.length - 1];

        setSets(previous => [
            ...previous,
            {
                weight: lastSet?.weight || "",
                reps: lastSet?.reps || ""
            }
        ]);
    }

    // Removes the selected set while ensuring at least one set remains.
    function removeSet(index) {
        if (sets.length === 1) {
            return;
        }

        setSets(previous =>
            previous.filter((set, position) =>
                position !== index
            )
        );
    }

    // Calculates training volume by multiplying weight by repetitions and adding the results.
    const volume = sets.reduce(
        (total, set) =>
            total + Number(set.weight) * Number(set.reps),
        0
    );

    // Calculates the total repetitions across all sets.
    const totalReps = sets.reduce(
        (total, set) => total + Number(set.reps),
        0
    );

    // Finds previously recorded workouts for the currently selected exercise.
    const previousWorkouts = workouts.filter(
        workout => workout.exerciseId === exerciseId
    );

    const lastWorkout = previousWorkouts[0];

    // Determines the highest recorded weight for the selected exercise.
    const personalBest = previousWorkouts.length > 0
        ? Math.max(
            ...previousWorkouts.map(workout => workout.maxWeight)
        )
        : 0;

    // Allows the user to reuse the sets from their most recent workout.
    function copyPreviousWorkout() {
        if (lastWorkout) {
            setSets(
                lastWorkout.sets.map(set => ({
                    weight: String(set.weight),
                    reps: String(set.reps)
                }))
            );
        }
    }

    // Sends the exercise ID, date, and completed sets to the backend for storage.
    async function saveWorkout(event) {
        event.preventDefault();

        if (!exerciseId) {
            setMessage("Please select an exercise.");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            const response = await fetch("/api/workouts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    exerciseId,
                    date,
                    sets: sets.map(set => ({
                        weight: Number(set.weight),
                        reps: Number(set.reps)
                    }))
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            const newRecord =
                previousWorkouts.length > 0 &&
                data.maxWeight > personalBest;

            setMessage(
                newRecord
                    ? "Workout saved! New personal record!"
                    : "Workout saved successfully!"
            );

            setSets([{ weight: "", reps: "" }]);

            await loadWorkouts();

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Deletes a selected workout and reloads the workout history.
    async function deleteWorkout(id) {
        if (!window.confirm("Remove this workout?")) {
            return;
        }

        try {
            const response = await fetch(
                "/api/workouts/" + id,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error("Could not remove workout");
            }

            await loadWorkouts();

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Filters the displayed workout history by exercise.
    const visibleWorkouts = workouts.filter(workout =>
        historyFilter === "All" ||
        workout.exerciseId === historyFilter
    );

    return (
        <div>
            <div className="page-heading">
                <h1>Workout</h1>
                <p>Log your training and track your strength.</p>
            </div>

            <section className="card">
                <h2>Log Exercise</h2>

                <form onSubmit={saveWorkout}>
                    <label>
                        Workout Date

                        <input
                            type="date"
                            value={date}
                            onChange={event =>
                                setDate(event.target.value)
                            }
                            required
                        />
                    </label>

                    <ExerciseSelector
                        exercises={exercises}
                        selected={exerciseId}
                        onSelect={setExerciseId}
                    />

                    {lastWorkout && (
                        <div className="previous-workout">
                            <h3>Previous Performance</h3>

                            <p>
                                Last logged: {lastWorkout.date}
                            </p>

                            <p>
                                {lastWorkout.sets.map(set =>
                                    set.weight + " lbs × " + set.reps
                                ).join(" | ")}
                            </p>

                            <strong>
                                Personal Best: {personalBest} lbs
                            </strong>

                            <button
                                type="button"
                                className="secondary-button full-width"
                                onClick={copyPreviousWorkout}
                            >
                                Copy Previous Sets
                            </button>
                        </div>
                    )}

                    <h3>Sets</h3>

                    <div className="workout-set set-heading">
                        <span>Set</span>
                        <span>Weight (lbs)</span>
                        <span>Reps</span>
                        <span></span>
                    </div>

                    {sets.map((set, index) => (
                        <WorkoutSet
                            key={index}
                            index={index}
                            set={set}
                            onChange={updateSet}
                            onRemove={removeSet}
                        />
                    ))}

                    <button
                        type="button"
                        className="secondary-button full-width"
                        onClick={addSet}
                        disabled={sets.length >= 50}
                    >
                        + Add Set
                    </button>

                    <div className="training-totals">
                        <div>
                            <strong>{sets.length}</strong>
                            <span>Sets</span>
                        </div>

                        <div>
                            <strong>{totalReps}</strong>
                            <span>Reps</span>
                        </div>

                        <div>
                            <strong>
                                {volume.toLocaleString()}
                            </strong>
                            <span>Volume (lbs)</span>
                        </div>
                    </div>

                    <button
                        className="primary-button full-width"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Exercise"}
                    </button>

                    <p
                        className="status-message"
                        aria-live="polite"
                    >
                        {message}
                    </p>
                </form>
            </section>

            <section className="card">
                <label>
                    Filter Workout History

                    <select
                        value={historyFilter}
                        onChange={event =>
                            setHistoryFilter(event.target.value)
                        }
                    >
                        <option value="All">All Exercises</option>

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
            </section>

            <WorkoutHistory
                workouts={visibleWorkouts}
                onDelete={deleteWorkout}
            />
        </div>
    );
}

export default Workout;
