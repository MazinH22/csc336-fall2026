// This component calculates the nutrients in a selected portion using nutritional information measured per 100 grams.

function PortionCalculator({ food, grams }) {
    // Dividing the portion weight by 100 gives the multiplier used for every nutrient.
    const multiplier = Number(grams) / 100;

    // Stores the nutrient labels, values, units, and colors used to display the results.
    const nutrients = [
        {
            label: "Calories",
            value: Number(food.calories),
            unit: "kcal",
            color: "#22c55e"
        },
        {
            label: "Protein",
            value: Number(food.protein),
            unit: "g",
            color: "#60a5fa"
        },
        {
            label: "Carbs",
            value: Number(food.carbs),
            unit: "g",
            color: "#fbbf24"
        },
        {
            label: "Fat",
            value: Number(food.fat),
            unit: "g",
            color: "#c084fc"
        }
    ];

    return (
        <div className="portion-preview">
            <h3>Nutrition for {grams || 0} g</h3>

            <div className="nutrition-grid">
                {nutrients.map(nutrient => (
                    <div
                        className="nutrient-box"
                        key={nutrient.label}
                    >
                        <span>{nutrient.label}</span>

                        <strong style={{ color: nutrient.color }}>
                            {(nutrient.value * multiplier).toFixed(1)}
                        </strong>

                        <small>{nutrient.unit}</small>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PortionCalculator;
