import express from "express";
import "dotenv/config";
import { MongoClient } from "mongodb";

// Create the Express server.
const app = express();

// Allow the server to receive JSON and serve the website files.
app.use(express.json());
app.use(express.static("public"));

// Connect to MongoDB using the connection string stored in .env.
const client = new MongoClient(process.env.MONGODB_URI);

await client.connect();

// Select the database and collection where player scores are stored.
const db = client.db("pokemonGame");
const scores = db.collection("scores");

await db.command({ ping: 1 });

console.log("Connected to MongoDB!");

// List of Pokemon stats that can be selected for each round.
const stats = [
    "hp",
    "attack",
    "defense",
    "special-attack",
    "special-defense",
    "speed"
];

app.get("/api/test", (req, res) => {
    res.json({ message: "MongoDB is connected!" });
});

// Get a Pokemon from PokeAPI and find its selected base stat.
async function getPokemon(id, stat) {
    const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon/" + id
    );

    if (!response.ok) {
        throw new Error("Could not fetch Pokemon");
    }

    const data = await response.json();

    const selectedStat = data.stats.find(
        item => item.stat.name === stat
    );

    return {
        id: data.id,
        name: data.name,
        image: data.sprites.front_default,
        value: selectedStat.base_stat
    };
}

// Randomly select two different Pokemon and a stat for the next round.
app.get("/api/round", async (req, res) => {
    try {
        const firstId = Math.floor(Math.random() * 1025) + 1;

        let secondId = Math.floor(Math.random() * 1025) + 1;

        while (secondId === firstId) {
            secondId = Math.floor(Math.random() * 1025) + 1;
        }

        const stat = stats[
            Math.floor(Math.random() * stats.length)
        ];

        const pokemon1 = await getPokemon(firstId, stat);
        const pokemon2 = await getPokemon(secondId, stat);

        res.json({
            stat: stat,
            pokemon1: pokemon1,
            pokemon2: pokemon2
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Could not load Pokemon"
        });
    }
});

// Receive and validate the player name and score before saving to MongoDB.
app.post("/api/scores", async (req, res) => {
    try {
        const { name, score } = req.body;

        if (typeof name !== "string" || !name.trim() ||
            name.trim().length > 30 ||
            !Number.isInteger(score) || score < 0) {
            return res.status(400).json({
                error: "Invalid name or score"
            });
        }

        await scores.insertOne({
            name: name.trim(),
            score: score,
            date: new Date()
        });

        res.json({
            message: "Score saved successfully!"
        });

    } catch (error) {
        res.status(500).json({
            error: "Could not save score"
        });
    }
});

// Retrieve the ten highest scores from the database.
app.get("/api/leaderboard", async (req, res) => {
    try {
        const leaderboard = await scores.find({})
            .sort({ score: -1, date: 1 })
            .limit(10)
            .toArray();

        res.json(leaderboard);

    } catch (error) {
        res.status(500).json({
            error: "Could not load leaderboard"
        });
    }
});

// Use the port provided by Render or port 3000 when running locally.
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log("Server running on http://localhost:" + port);
});
