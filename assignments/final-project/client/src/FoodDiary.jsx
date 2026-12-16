// The food diary organizes saved food entries into breakfast, lunch, dinner, and snacks.

// Defines the meal categories displayed in the diary.
const meals = ["Breakfast", "Lunch", "Dinner", "Snack"];

function FoodDiary({ logs, onDelete }) {
    return (
        <section className="card">
            <h2>Food Diary</h2>

            {meals.map(meal => {
                const entries = logs.filter(
                    food => food.meal === meal
                );

                const calories = entries.reduce(
                    (total, food) => total + food.calories,
                    0
                );

                return (
                    <div className="meal-section" key={meal}>
                        <div className="meal-heading">
                            <h3>{meal}</h3>
                            <span>
                                {Math.round(calories)} kcal
                            </span>
                        </div>

                        {entries.length === 0 && (
                            <p className="empty-message">
                                No foods logged.
                            </p>
                        )}

                        {entries.map(food => (
                            <div className="food-entry" key={food._id}>
                                <div>
                                    <strong>{food.name}</strong>

                                    <p>
                                        {food.grams} g ·
                                        {" "}{Math.round(food.calories)} kcal
                                    </p>

                                    <small>
                                        P: {food.protein} g ·
                                        {" "}C: {food.carbs} g ·
                                        {" "}F: {food.fat} g
                                    </small>
                                </div>

                                <button
                                    className="delete-button"
                                    onClick={() => onDelete(food._id)}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                );
            })}
        </section>
    );
}

export default FoodDiary;
