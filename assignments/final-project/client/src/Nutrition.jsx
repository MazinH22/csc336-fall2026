// This page manages food logging, barcode lookup, portion sizes, and the daily food diary.

import { useState, useEffect, useCallback } from "react";
import BarcodeScanner from "./BarcodeScanner";
import PortionCalculator from "./PortionCalculator";
import FoodDiary from "./FoodDiary";

const emptyFood = {
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: ""
};

function Nutrition() {
    const [date, setDate] = useState(
        new Date().toLocaleDateString("en-CA")
    );

    const [barcode, setBarcode] = useState("");
    const [showScanner, setShowScanner] = useState(false);
    const [food, setFood] = useState({ ...emptyFood });
    const [grams, setGrams] = useState("100");
    const [meal, setMeal] = useState("Breakfast");
    const [logs, setLogs] = useState([]);
    const [savedFoods, setSavedFoods] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Requests food diary entries for the currently selected date.
    async function loadLogs(selectedDate) {
        try {
            const response = await fetch(
                "/api/foodlogs?date=" + selectedDate
            );

            if (!response.ok) {
                throw new Error("Could not load food diary");
            }

            setLogs(await response.json());

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Loads previously scanned products from MongoDB.
    async function loadSavedFoods() {
        try {
            const response = await fetch("/api/foods/saved");

            if (response.ok) {
                setSavedFoods(await response.json());
            }
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        loadLogs(date);
    }, [date]);

    useEffect(() => {
        loadSavedFoods();
    }, []);

    // Handles manual barcode submissions from the lookup form.
    async function lookupBarcode(event) {
        event.preventDefault();
        await findFood(barcode);
    }

    // Sends the barcode to the backend and fills the form with the returned nutrition information.
    async function findFood(barcodeValue) {

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(
                "/api/food/barcode/" +
                encodeURIComponent(barcodeValue.trim())
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setFood({
                name: data.name,
                calories: data.calories,
                protein: data.protein,
                carbs: data.carbs,
                fat: data.fat
            });

            setMessage("Food found successfully!");

            loadSavedFoods();

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    // Receives the barcode from the camera scanner and automatically looks up the product.
    const handleBarcodeDetected = useCallback((value) => {
        setBarcode(value);
        setShowScanner(false);
        findFood(value);
    }, []);

    // Updates one nutrition field without replacing the other values in the food object.
    function updateFood(field, value) {
        setFood(previous => ({
            ...previous,
            [field]: value
        }));
    }

    // Fills the nutrition form using a previously saved product.
    function selectSavedFood(event) {
        const selected = savedFoods.find(
            item => item.barcode === event.target.value
        );

        if (selected) {
            setFood({
                name: selected.name,
                calories: selected.calories,
                protein: selected.protein,
                carbs: selected.carbs,
                fat: selected.fat
            });

            setBarcode(selected.barcode);
            setMessage("Saved food selected.");
        }
    }

    // Sends the food information, portion weight, date, and meal category to the backend.
    async function saveFood(event) {
        event.preventDefault();

        setMessage("");
        setSaving(true);

        try {
            const response = await fetch("/api/foodlogs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: food.name,
                    date,
                    meal,
                    grams: Number(grams),
                    calories: Number(food.calories),
                    protein: Number(food.protein),
                    carbs: Number(food.carbs),
                    fat: Number(food.fat)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setFood({ ...emptyFood });
            setBarcode("");
            setGrams("100");

            setMessage("Food added to your diary!");

            await loadLogs(date);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Removes a selected food entry and refreshes the diary.
    async function deleteFood(id) {
        if (!window.confirm("Remove this food entry?")) {
            return;
        }

        try {
            const response = await fetch(
                "/api/foodlogs/" + id,
                { method: "DELETE" }
            );

            if (!response.ok) {
                throw new Error("Could not remove food");
            }

            await loadLogs(date);

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Adds together the nutritional values of every food logged on the selected date.
    const totals = logs.reduce(
        (sum, entry) => ({
            calories: sum.calories + entry.calories,
            protein: sum.protein + entry.protein,
            carbs: sum.carbs + entry.carbs,
            fat: sum.fat + entry.fat
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return (
        <div>
            <div className="page-heading">
                <h1>Nutrition</h1>
                <p>Track your meals and daily macros.</p>
            </div>

            <section className="card">
                <label>
                    Diary Date
                    <input
                        type="date"
                        value={date}
                        required
                        onChange={event => {
                            if (event.target.value) {
                                setDate(event.target.value);
                            }
                        }}
                    />
                </label>

                <div className="nutrition-grid">
                    <div className="nutrient-box">
                        <span>Calories</span>
                        <strong style={{ color: "#22c55e" }}>
                            {Math.round(totals.calories)}
                        </strong>
                        <small>kcal</small>
                    </div>

                    <div className="nutrient-box">
                        <span>Protein</span>
                        <strong style={{ color: "#60a5fa" }}>
                            {Math.round(totals.protein)}
                        </strong>
                        <small>g</small>
                    </div>

                    <div className="nutrient-box">
                        <span>Carbs</span>
                        <strong style={{ color: "#fbbf24" }}>
                            {Math.round(totals.carbs)}
                        </strong>
                        <small>g</small>
                    </div>

                    <div className="nutrient-box">
                        <span>Fat</span>
                        <strong style={{ color: "#c084fc" }}>
                            {Math.round(totals.fat)}
                        </strong>
                        <small>g</small>
                    </div>
                </div>
            </section>

            <section className="card">
                <h2>Find Food</h2>

                <button
                    type="button"
                    className="primary-button scan-button"
                    disabled={loading}
                    onClick={() => setShowScanner(true)}
                >
                    Scan Barcode
                </button>

                {showScanner && (
                    <BarcodeScanner
                        onDetected={handleBarcodeDetected}
                        onClose={() => setShowScanner(false)}
                    />
                )}

                <form
                    className="barcode-form"
                    onSubmit={lookupBarcode}
                >
                    <label>
                        Product Barcode
                        <input
                            value={barcode}
                            inputMode="numeric"
                            pattern="[0-9]{8,14}"
                            placeholder="Enter barcode number"
                            onChange={event =>
                                setBarcode(event.target.value)
                            }
                            required
                        />
                    </label>

                    <button
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading ? "Searching..." : "Look Up Food"}
                    </button>
                </form>

                {savedFoods.length > 0 && (
                    <label>
                        Previously Scanned Foods

                        <select onChange={selectSavedFood}>
                            <option value="">
                                Select a saved food
                            </option>

                            {savedFoods.map(item => (
                                <option
                                    key={item.barcode}
                                    value={item.barcode}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}

                <p className="status-message" aria-live="polite">
                    {message}
                </p>
            </section>

            <section className="card">
                <h2>Log Food</h2>

                <form onSubmit={saveFood}>
                    <label>
                        Food Name

                        <input
                            value={food.name}
                            onChange={event =>
                                updateFood("name", event.target.value)
                            }
                            placeholder="Food name"
                            required
                        />
                    </label>

                    <p>Nutritional values per 100 grams</p>

                    <div className="form-grid">
                        {[
                            ["calories", "Calories"],
                            ["protein", "Protein (g)"],
                            ["carbs", "Carbs (g)"],
                            ["fat", "Fat (g)"]
                        ].map(([field, label]) => (
                            <label key={field}>
                                {label}

                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={food[field]}
                                    onChange={event =>
                                        updateFood(
                                            field,
                                            event.target.value
                                        )
                                    }
                                    required
                                />
                            </label>
                        ))}
                    </div>

                    <div className="form-grid">
                        <label>
                            Portion Weight (g)

                            <input
                                type="number"
                                min="0.1"
                                step="any"
                                value={grams}
                                onChange={event =>
                                    setGrams(event.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Meal

                            <select
                                value={meal}
                                onChange={event =>
                                    setMeal(event.target.value)
                                }
                            >
                                <option>Breakfast</option>
                                <option>Lunch</option>
                                <option>Dinner</option>
                                <option>Snack</option>
                            </select>
                        </label>
                    </div>

                    <PortionCalculator
                        food={food}
                        grams={grams}
                    />

                    <button
                        className="primary-button full-width"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Add to Food Diary"}
                    </button>
                </form>
            </section>

            <FoodDiary
                logs={logs}
                onDelete={deleteFood}
            />
        </div>
    );
}

export default Nutrition;
