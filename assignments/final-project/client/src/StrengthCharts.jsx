// This component visualizes strength progression and training volume for an individual exercise.

import { useState } from "react";
import { Line, Bar } from "react-chartjs-2";
import {
    chartOptions,
    filterByRange,
    groupByWeek
} from "./chartSetup";

function StrengthCharts({ progress, range, period }) {
    const [selectedDate, setSelectedDate] = useState("");

    // Filters exercise progression data using the selected date range.
    const filtered = filterByRange(progress, range);

    const data = period === "weekly"
        ? groupByWeek(filtered)
        : filtered;

    if (data.length === 0) {
        return (
            <section className="card">
                <p>No workouts logged for this date range.</p>
            </section>
        );
    }

    // Finds the highest recorded weight across the entire exercise history.
    const personalBest = Math.max(
        ...progress.map(entry => entry.maxWeight)
    );

    // Stores the maximum weight from the first displayed period.
    const startingWeight = data[0].maxWeight;

    // Stores the maximum weight from the most recent displayed period.
    const latestWeight = data[data.length - 1].maxWeight;

    // Calculates the percentage change between the first and latest displayed weights.
    const improvement = startingWeight > 0
        ? (
            (latestWeight - startingWeight) /
            startingWeight * 100
        ).toFixed(1)
        : "N/A";

    // Adds the training volume across the filtered workout history.
    const totalVolume = filtered.reduce(
        (sum, entry) => sum + entry.totalVolume,
        0
    );

    const labels = data.map(entry => entry._id);

    // Creates the line chart dataset for maximum recorded weight.
    const strengthData = {
        labels,
        datasets: [
            {
                label: "Heaviest Set (lbs)",
                data: data.map(entry => entry.maxWeight),
                borderColor: "#22c55e",
                backgroundColor: "rgba(34, 197, 94, 0.15)",
                fill: true,
                tension: 0.3,
                pointRadius: 5,
                pointHoverRadius: 8
            }
        ]
    };

    // Creates the bar chart dataset for training volume.
    const volumeData = {
        labels,
        datasets: [
            {
                label: "Training Volume (lbs)",
                data: data.map(entry => entry.totalVolume),
                backgroundColor: "#60a5fa",
                borderRadius: 6
            }
        ]
    };

    // Retrieves the details associated with a selected chart point.
    const selected = data.find(
        entry => entry._id === selectedDate
    );

    return (
        <div>
            <section className="card">
                <h2>Strength Statistics</h2>

                <div className="performance-grid">
                    <div>
                        <strong>{personalBest}</strong>
                        <span>All-time best (lbs)</span>
                    </div>

                    <div>
                        <strong>{latestWeight}</strong>
                        <span>Latest period max</span>
                    </div>

                    <div>
                        <strong>
                            {improvement === "N/A"
                                ? improvement
                                : improvement + "%"}
                        </strong>
                        <span>Weight change</span>
                    </div>

                    <div>
                        <strong>
                            {totalVolume.toLocaleString()}
                        </strong>
                        <span>Total volume (lbs)</span>
                    </div>
                </div>
            </section>

            <section className="card">
                <h2>Weight Progression</h2>

                <div className="chart-container">
                    <Line
                        data={strengthData}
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
                    Click a point to see its training details.
                </p>

                {selected && (
                    <div className="chart-selection">
                        <h3>{selected._id}</h3>
                        <p>
                            Heaviest set: {selected.maxWeight} lbs
                        </p>
                        <p>
                            Volume: {
                                selected.totalVolume.toLocaleString()
                            } lbs
                        </p>
                    </div>
                )}
            </section>

            <section className="card">
                <h2>Training Volume</h2>

                <div className="chart-container">
                    <Bar
                        data={volumeData}
                        options={chartOptions}
                    />
                </div>
            </section>
        </div>
    );
}

export default StrengthCharts;
