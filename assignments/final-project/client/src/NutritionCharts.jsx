// This component uses Chart.js to visualize calorie consumption and macronutrient trends using data retrieved from MongoDB.

import { useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
    chartOptions,
    filterByRange,
    groupByWeek
} from "./chartSetup";

function NutritionCharts({ history, goals, range, period }) {
    const [selectedDate, setSelectedDate] = useState("");

    // Limits the nutrition history to the selected date range.
    const filtered = filterByRange(history, range);

    // Determines whether the charts display daily or weekly nutrition totals.
    const data = period === "weekly"
        ? groupByWeek(filtered)
        : filtered;

    if (data.length === 0) {
        return (
            <section className="card">
                <h2>Nutrition Progress</h2>
                <p>No nutrition data for this date range.</p>
            </section>
        );
    }

    const labels = data.map(entry => entry._id);

    // Creates the dataset used by the calorie intake bar chart.
    const calorieData = {
        labels,
        datasets: [
            {
                label: period === "weekly"
                    ? "Weekly Calories"
                    : "Daily Calories",
                data: data.map(entry => entry.calories),
                backgroundColor: "#22c55e",
                borderRadius: 6
            },
            ...(period === "daily" ? [{
                label: "Current Daily Goal",
                data: data.map(() => goals.calories),
                backgroundColor: "#64748b",
                borderRadius: 6
            }] : [])
        ]
    };

    // Creates separate line chart datasets for protein, carbohydrates, and fat.
    const macroData = {
        labels,
        datasets: [
            {
                label: "Protein (g)",
                data: data.map(entry => entry.protein),
                borderColor: "#60a5fa",
                backgroundColor: "#60a5fa",
                tension: 0.3
            },
            {
                label: "Carbs (g)",
                data: data.map(entry => entry.carbs),
                borderColor: "#fbbf24",
                backgroundColor: "#fbbf24",
                tension: 0.3
            },
            {
                label: "Fat (g)",
                data: data.map(entry => entry.fat),
                borderColor: "#c084fc",
                backgroundColor: "#c084fc",
                tension: 0.3
            }
        ]
    };

    // Adds the calories consumed across all filtered nutrition records.
    const totalCalories = filtered.reduce(
        (sum, entry) => sum + entry.calories,
        0
    );

    // Calculates average calorie consumption using the number of logged days.
    const averageCalories = filtered.length
        ? Math.round(totalCalories / filtered.length)
        : 0;

    // Calculates the average protein intake across logged days.
    const averageProtein = filtered.length
        ? Math.round(
            filtered.reduce(
                (sum, entry) => sum + entry.protein,
                0
            ) / filtered.length
        )
        : 0;

    // Finds the nutrition record associated with the selected chart element.
    const selected = data.find(
        entry => entry._id === selectedDate
    );

    return (
        <div>
            <section className="card">
                <h2>Nutrition Statistics</h2>

                <div className="stat-grid">
                    <div>
                        <strong>{averageCalories}</strong>
                        <p>Average calories per logged day</p>
                    </div>

                    <div>
                        <strong>{averageProtein} g</strong>
                        <p>Average protein per logged day</p>
                    </div>
                </div>

                <p>{filtered.length} days of nutrition logged</p>
            </section>

            <section className="card">
                <h2>Calorie Intake</h2>

                <div className="chart-container">
                    <Bar
                        data={calorieData}
                        options={{
                            ...chartOptions,
                            onClick: (event, elements) => {
                                if (elements.length > 0) {
                                    setSelectedDate(
                                        labels[elements[0].index]
                                    );
                                }
                            }
                        }}
                    />
                </div>

                <p className="empty-message">
                    Click a bar to view its nutrition totals.
                </p>

                {selected && (
                    <div className="chart-selection">
                        <h3>{selected._id}</h3>
                        <p>
                            Calories: {Math.round(selected.calories)}
                        </p>
                        <p>
                            Protein: {Math.round(selected.protein)} g
                            {" | "}
                            Carbs: {Math.round(selected.carbs)} g
                            {" | "}
                            Fat: {Math.round(selected.fat)} g
                        </p>
                    </div>
                )}
            </section>

            <section className="card">
                <h2>Macronutrient Trends</h2>

                <div className="chart-container">
                    <Line
                        data={macroData}
                        options={chartOptions}
                    />
                </div>
            </section>
        </div>
    );
}

export default NutritionCharts;
