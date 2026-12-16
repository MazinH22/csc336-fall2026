// This is the main Express server for FuelTrack. It connects the React frontend to MongoDB and handles nutrition, workouts, goals, and barcode requests.

import express from "express";
import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

const app = express();

// Allows the server to read JSON data sent from the React frontend.
app.use(express.json());
// Serves the compiled React application from the public folder.
app.use(express.static("public"));

const client = new MongoClient(process.env.MONGODB_URI);

await client.connect();

const db = client.db("fueltrack");

await db.command({ ping: 1 });

console.log("Connected to MongoDB!");

const foodLogs = db.collection("foodLogs");
const workouts = db.collection("workouts");
const exercises = db.collection("exercises");
const goals = db.collection("goals");
const savedFoods = db.collection("savedFoods");

await savedFoods.createIndex({ barcode: 1 }, { unique: true });

const defaultGoals = {
    calories: 2400,
    protein: 180,
    carbs: 240,
    fat: 80
};

function validDate(date) {
    return typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date);
}

function validNumber(value) {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0;
}

function validId(id) {
    return ObjectId.isValid(id);
}

app.get("/api/test", (req, res) => {
    res.json({ message: "FuelTrack server is working!" });
});

// Retrieves exercises from MongoDB and optionally filters them by muscle group.
app.get("/api/exercises", async (req, res) => {
    const filter = {};

    if (req.query.group) {
        filter.muscleGroup = req.query.group;
    }

    const data = await exercises.find(filter)
        .sort({ muscleGroup: 1, name: 1 })
        .toArray();

    res.json(data);
});

// Uses the exercise ID to retrieve one specific exercise document.
app.get("/api/exercises/:id", async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({ error: "Invalid exercise ID" });
    }

    const exercise = await exercises.findOne({
        _id: new ObjectId(req.params.id)
    });

    if (!exercise) {
        return res.status(404).json({ error: "Exercise not found" });
    }

    res.json(exercise);
});

// Checks for previously saved products before requesting nutrition information from Open Food Facts.
app.get("/api/food/barcode/:barcode", async (req, res) => {
    const barcode = req.params.barcode;

    if (!/^\d{8,14}$/.test(barcode)) {
        return res.status(400).json({ error: "Invalid barcode" });
    }

    const saved = await savedFoods.findOne({ barcode });

    if (saved) {
        return res.json(saved);
    }

    const response = await fetch(
        "https://world.openfoodfacts.org/api/v2/product/" +
        barcode + ".json?fields=product_name,brands,image_front_url,nutriments",
        {
            headers: {
                "User-Agent": "FuelTrack-StudentProject/1.0"
            },
            signal: AbortSignal.timeout(15000)
        }
    );

    if (response.status === 404) {
        return res.status(404).json({ error: "Food not found" });
    }

    if (!response.ok) {
        return res.status(502).json({
            error: "Food database is unavailable"
        });
    }

    const data = await response.json();

    if (data.status !== 1 || !data.product) {
        return res.status(404).json({ error: "Food not found" });
    }

    const product = data.product;
    const nutrients = product.nutriments || {};

    const food = {
        barcode: barcode,
        name: product.product_name || "Unknown Food",
        brand: product.brands || "",
        image: product.image_front_url || "",
        calories: nutrients["energy-kcal_100g"],
        protein: nutrients.proteins_100g,
        carbs: nutrients.carbohydrates_100g,
        fat: nutrients.fat_100g
    };

    if (![food.calories, food.protein, food.carbs, food.fat]
        .every(validNumber)) {
        return res.status(422).json({
            error: "Nutrition information is incomplete. Enter it manually."
        });
    }

    await savedFoods.updateOne(
        { barcode },
        { $set: food },
        { upsert: true }
    );

    res.json(food);
});

// Retrieves previously scanned foods so users can select them again.
app.get("/api/foods/saved", async (req, res) => {
    const foods = await savedFoods.find({})
        .sort({ name: 1 })
        .toArray();

    res.json(foods);
});

// Loads food diary entries and allows filtering by date.
app.get("/api/foodlogs", async (req, res) => {
    const filter = {};

    if (req.query.date) {
        filter.date = req.query.date;
    }

    const logs = await foodLogs.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .toArray();

    res.json(logs);
});

// Calculates nutritional values using the selected portion weight and saves the food entry.
app.post("/api/foodlogs", async (req, res) => {
    const {
        name,
        meal,
        date,
        grams,
        calories,
        protein,
        carbs,
        fat
    } = req.body;

    if (
        typeof name !== "string" ||
        !name.trim() ||
        !validDate(date) ||
        !["Breakfast", "Lunch", "Dinner", "Snack"].includes(meal) ||
        ![grams, calories, protein, carbs, fat].every(validNumber) ||
        grams <= 0
    ) {
        return res.status(400).json({ error: "Invalid food information" });
    }

    const multiplier = grams / 100;

    const entry = {
        name: name.trim(),
        meal,
        date,
        grams,
        per100g: {
            calories,
            protein,
            carbs,
            fat
        },
        calories: Math.round(calories * multiplier * 10) / 10,
        protein: Math.round(protein * multiplier * 10) / 10,
        carbs: Math.round(carbs * multiplier * 10) / 10,
        fat: Math.round(fat * multiplier * 10) / 10,
        createdAt: new Date()
    };

    const result = await foodLogs.insertOne(entry);

    res.status(201).json({
        ...entry,
        _id: result.insertedId
    });
});

// Removes a specific food entry using its MongoDB ID.
app.delete("/api/foodlogs/:id", async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({ error: "Invalid food ID" });
    }

    const result = await foodLogs.deleteOne({
        _id: new ObjectId(req.params.id)
    });

    res.json({ deleted: result.deletedCount === 1 });
});

// Uses aggregation to calculate the total nutrients consumed on a selected date.
app.get("/api/nutrition/daily", async (req, res) => {
    const date = req.query.date;

    if (!validDate(date)) {
        return res.status(400).json({ error: "A valid date is required" });
    }

    const totals = await foodLogs.aggregate([
        {
            $match: { date: date }
        },
        {
            $group: {
                _id: null,
                calories: { $sum: "$calories" },
                protein: { $sum: "$protein" },
                carbs: { $sum: "$carbs" },
                fat: { $sum: "$fat" }
            }
        }
    ]).toArray();

    res.json(totals[0] || {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    });
});

// Groups nutrition entries by date so the frontend can display historical charts.
app.get("/api/nutrition/history", async (req, res) => {
    const history = await foodLogs.aggregate([
        {
            $group: {
                _id: "$date",
                calories: { $sum: "$calories" },
                protein: { $sum: "$protein" },
                carbs: { $sum: "$carbs" },
                fat: { $sum: "$fat" }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]).toArray();

    res.json(history);
});

// Loads the saved nutrition goals or returns the default values.
app.get("/api/goals", async (req, res) => {
    const data = await goals.findOne({ _id: "personal" });

    res.json(data || defaultGoals);
});

// Updates the nutrition goals in MongoDB so they persist after refreshing.
app.put("/api/goals", async (req, res) => {
    const { calories, protein, carbs, fat } = req.body;

    if (![calories, protein, carbs, fat].every(validNumber) ||
        calories <= 0) {
        return res.status(400).json({ error: "Invalid nutrition goals" });
    }

    const updatedGoals = { calories, protein, carbs, fat };

    await goals.updateOne(
        { _id: "personal" },
        { $set: updatedGoals },
        { upsert: true }
    );

    res.json(updatedGoals);
});

// Retrieves recorded workouts and optionally filters them by exercise.
app.get("/api/workouts", async (req, res) => {
    const filter = {};

    if (req.query.exerciseId) {
        if (!validId(req.query.exerciseId)) {
            return res.status(400).json({ error: "Invalid exercise ID" });
        }

        filter.exerciseId = new ObjectId(req.query.exerciseId);
    }

    const data = await workouts.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .toArray();

    res.json(data);
});

// Validates workout sets and calculates training volume before saving the workout.
app.post("/api/workouts", async (req, res) => {
    const { exerciseId, date, sets } = req.body;

    if (
        !validId(exerciseId) ||
        !validDate(date) ||
        !Array.isArray(sets) ||
        sets.length === 0 ||
        sets.length > 50
    ) {
        return res.status(400).json({ error: "Invalid workout" });
    }

    const exercise = await exercises.findOne({
        _id: new ObjectId(exerciseId)
    });

    if (!exercise) {
        return res.status(404).json({ error: "Exercise not found" });
    }

    const cleanSets = sets.map(set => ({
        weight: Number(set.weight),
        reps: Number(set.reps)
    }));

    if (!cleanSets.every(set =>
        validNumber(set.weight) &&
        Number.isInteger(set.reps) &&
        set.reps > 0
    )) {
        return res.status(400).json({ error: "Invalid sets" });
    }

    const volume = cleanSets.reduce(
        (total, set) => total + set.weight * set.reps,
        0
    );

    const entry = {
        exerciseId: exercise._id,
        exerciseName: exercise.name,
        muscleGroup: exercise.muscleGroup,
        date,
        sets: cleanSets,
        volume,
        maxWeight: Math.max(...cleanSets.map(set => set.weight)),
        createdAt: new Date()
    };

    const result = await workouts.insertOne(entry);

    res.status(201).json({
        ...entry,
        _id: result.insertedId
    });
});

// Deletes a workout document using its unique MongoDB ID.
app.delete("/api/workouts/:id", async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({ error: "Invalid workout ID" });
    }

    const result = await workouts.deleteOne({
        _id: new ObjectId(req.params.id)
    });

    res.json({ deleted: result.deletedCount === 1 });
});

// Uses an aggregation pipeline to calculate maximum weight and training volume by date.
app.get("/api/progress/:exerciseId", async (req, res) => {
    if (!validId(req.params.exerciseId)) {
        return res.status(400).json({ error: "Invalid exercise ID" });
    }

    const progress = await workouts.aggregate([
        {
            $match: {
                exerciseId: new ObjectId(req.params.exerciseId)
            }
        },
        {
            $group: {
                _id: "$date",
                maxWeight: { $max: "$maxWeight" },
                totalVolume: { $sum: "$volume" }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]).toArray();

    res.json(progress);
});

app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found" });
});

// Returns the React application for frontend routes so refreshing a page does not cause a server error.
app.get("/{*splat}", (req, res) => {
    res.sendFile("index.html", { root: "public" });
});

app.use((error, req, res, next) => {
    console.error(error.message);

    res.status(500).json({
        error: "Something went wrong on the server"
    });
});

const port = process.env.PORT || 3000;

// Starts the Express server using the configured port.
app.listen(port, () => {
    console.log("FuelTrack running on http://localhost:" + port);
});
