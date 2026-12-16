// This component displays previously saved workouts, including their sets, maximum weight, and total training volume.

import { Link } from "react-router";

function WorkoutHistory({ workouts, onDelete }) {
    return (
        <section className="card">
            <h2>Workout History</h2>

            {workouts.length === 0 && (
                <p>No workouts logged yet.</p>
            )}

            {workouts.map(workout => (
                <div
                    className="workout-history-entry"
                    key={workout._id}
                >
                    <div className="meal-heading">
                        <h3>{workout.exerciseName}</h3>

                        <button
                            className="delete-button"
                            onClick={() => onDelete(workout._id)}
                        >
                            Remove
                        </button>
                    </div>

                    <p>
                        {workout.date} · {workout.muscleGroup}
                    </p>

                    <div className="history-sets">
                        {workout.sets.map((set, index) => (
                            <div key={index}>
                                <span>Set {index + 1}</span>
                                <strong>
                                    {set.weight} lbs × {set.reps}
                                </strong>
                            </div>
                        ))}
                    </div>

                    <div className="workout-summary">
                        <span>
                            Max: {workout.maxWeight} lbs
                        </span>

                        <span>
                            Volume: {workout.volume.toLocaleString()} lbs
                        </span>
                    </div>

                    <Link
                        className="secondary-button history-link"
                        to={"/exercise/" + workout.exerciseId}
                    >
                        View Exercise Progress
                    </Link>
                </div>
            ))}
        </section>
    );
}

export default WorkoutHistory;
