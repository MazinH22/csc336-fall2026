// This component represents one workout set. Callback function props allow the parent component to update the weight, repetitions, or remove the set.

function WorkoutSet({ index, set, onChange, onRemove }) {
    return (
        <div className="workout-set">
            <span className="set-number">
                {index + 1}
            </span>

            <input
                type="number"
                min="0"
                step="0.5"
                value={set.weight}
                placeholder="Weight"
                aria-label={"Weight for set " + (index + 1)}
                onChange={event =>
                    onChange(index, "weight", event.target.value)
                }
                required
            />

            <input
                type="number"
                min="1"
                step="1"
                value={set.reps}
                placeholder="Reps"
                aria-label={"Reps for set " + (index + 1)}
                onChange={event =>
                    onChange(index, "reps", event.target.value)
                }
                required
            />

            <button
                type="button"
                className="delete-button"
                onClick={() => onRemove(index)}
                aria-label={"Remove set " + (index + 1)}
            >
                ×
            </button>
        </div>
    );
}

export default WorkoutSet;
