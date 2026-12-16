// This reusable component allows users to search and filter the exercise library before selecting an exercise.

import { useState } from "react";

function ExerciseSelector({ exercises, selected, onSelect }) {
    const [group, setGroup] = useState("All");
    const [search, setSearch] = useState("");

    // Creates the list of unique muscle groups from the exercise database.
    const groups = [
        "All",
        ...new Set(exercises.map(item => item.muscleGroup))
    ];

    // Filters exercises using both the selected muscle group and the search text.
    const filtered = exercises.filter(exercise =>
        (group === "All" || exercise.muscleGroup === group) &&
        exercise.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <label>
                Muscle Group

                <select
                    value={group}
                    onChange={event => {
                        setGroup(event.target.value);
                        onSelect("");
                    }}
                >
                    {groups.map(item => (
                        <option key={item}>{item}</option>
                    ))}
                </select>
            </label>

            <label>
                Search Exercises

                <input
                    value={search}
                    placeholder="Search by exercise name"
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />
            </label>

            <label>
                Exercise

                <select
                    value={selected}
                    onChange={event =>
                        onSelect(event.target.value)
                    }
                    required
                >
                    <option value="">Select an exercise</option>

                    {filtered.map(exercise => (
                        <option
                            key={exercise._id}
                            value={exercise._id}
                        >
                            {exercise.name}
                        </option>
                    ))}
                </select>
            </label>

            <p className="empty-message">
                {filtered.length} exercises available
            </p>
        </div>
    );
}

export default ExerciseSelector;
