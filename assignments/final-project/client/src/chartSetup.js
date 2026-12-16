// This file registers the Chart.js features used throughout FuelTrack and provides shared chart settings and data processing functions.

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from "chart.js";

// Registers the Chart.js elements required for bar charts and line charts.
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

ChartJS.defaults.color = "#94a3b8";
ChartJS.defaults.borderColor = "#283548";
ChartJS.defaults.font.family = "Arial";

// Provides consistent styling, tooltips, and axis settings for all charts.
export const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        mode: "index",
        intersect: false
    },
    plugins: {
        legend: {
            position: "bottom"
        },
        tooltip: {
            backgroundColor: "#111827",
            padding: 12
        }
    },
    scales: {
        y: {
            beginAtZero: true
        },
        x: {
            grid: {
                display: false
            }
        }
    }
};

// Filters historical data based on the selected number of days.
export function filterByRange(data, days) {
    if (days === "All") {
        return data;
    }

    const start = new Date();
    start.setDate(start.getDate() - Number(days) + 1);

    const cutoff =
        start.getFullYear() + "-" +
        String(start.getMonth() + 1).padStart(2, "0") + "-" +
        String(start.getDate()).padStart(2, "0");

    return data.filter(entry => entry._id >= cutoff);
}

// Combines daily records into weekly totals beginning on Monday.
export function groupByWeek(data) {
    const weeks = {};

    for (const entry of data) {
        const date = new Date(entry._id + "T12:00:00Z");

        const offset = (date.getUTCDay() + 6) % 7;

        date.setUTCDate(date.getUTCDate() - offset);

        const week = date.toISOString().slice(0, 10);

        if (!weeks[week]) {
            weeks[week] = {
                _id: week,
                calories: 0,
                protein: 0,
                carbs: 0,
                fat: 0,
                maxWeight: 0,
                totalVolume: 0
            };
        }

        const total = weeks[week];

        total.calories += entry.calories || 0;
        total.protein += entry.protein || 0;
        total.carbs += entry.carbs || 0;
        total.fat += entry.fat || 0;
        total.totalVolume += entry.totalVolume || 0;

        total.maxWeight = Math.max(
            total.maxWeight,
            entry.maxWeight || 0
        );
    }

    return Object.values(weeks).sort(
        (a, b) => a._id.localeCompare(b._id)
    );
}
