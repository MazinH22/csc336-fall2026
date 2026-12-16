// This reusable component displays how much of a particular nutrition goal has been completed. Props allow the same component to display protein, carbohydrates, and fat.

function MacroBar({ label, value, goal, color }) {
    const percentage = goal > 0
        ? Math.min(value / goal * 100, 100)
        : 0;

    return (
        <div className="macro-bar">
            <div className="macro-label">
                <span>{label}</span>
                <span>
                    {Math.round(value)} / {goal} g
                </span>
            </div>

            <div className="progress-track">
                <div
                    className="progress-fill"
                    style={{
                        width: percentage + "%",
                        backgroundColor: color
                    }}
                />
            </div>
        </div>
    );
}

export default MacroBar;
