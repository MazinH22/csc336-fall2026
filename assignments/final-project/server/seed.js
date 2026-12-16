// This script populates MongoDB with the initial exercise library. Exercises are organized by muscle group so users can filter them in the workout tracker.

import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

await client.connect();

const db = client.db("fueltrack");
const exercises = db.collection("exercises");

const exerciseGroups = {
    "Chest": [
        "Barbell Bench Press",
        "Incline Barbell Bench Press",
        "Dumbbell Bench Press",
        "Incline Dumbbell Press",
        "Decline Bench Press",
        "Cable Fly",
        "Pec Deck",
        "Chest Press Machine",
        "Push Ups",
        "Chest Dips"
    ],
    "Back": [
        "Lat Pulldown",
        "Close Grip Lat Pulldown",
        "Barbell Row",
        "Dumbbell Row",
        "Seated Cable Row",
        "T-Bar Row",
        "Pull Ups",
        "Chin Ups",
        "Deadlift",
        "Straight Arm Pulldown"
    ],
    "Shoulders": [
        "Barbell Overhead Press",
        "Dumbbell Shoulder Press",
        "Machine Shoulder Press",
        "Dumbbell Lateral Raise",
        "Cable Lateral Raise",
        "Front Raise",
        "Rear Delt Fly",
        "Face Pull",
        "Arnold Press",
        "Dumbbell Shrugs"
    ],
    "Biceps": [
        "Barbell Curl",
        "Dumbbell Curl",
        "Hammer Curl",
        "Preacher Curl",
        "Cable Curl",
        "Incline Dumbbell Curl",
        "Concentration Curl",
        "EZ Bar Curl"
    ],
    "Triceps": [
        "Rope Pushdown",
        "Straight Bar Pushdown",
        "Overhead Cable Extension",
        "Dumbbell Triceps Extension",
        "Skull Crushers",
        "Close Grip Bench Press",
        "Triceps Dips"
    ],
    "Legs": [
        "Barbell Squat",
        "Front Squat",
        "Leg Press",
        "Leg Extension",
        "Seated Leg Curl",
        "Lying Leg Curl",
        "Romanian Deadlift",
        "Bulgarian Split Squat",
        "Hack Squat",
        "Standing Calf Raise"
    ],
    "Core": [
        "Cable Crunch",
        "Hanging Leg Raise",
        "Ab Crunch Machine",
        "Russian Twist",
        "Weighted Sit Ups"
    ]
};

let exerciseList = [];

for (const [muscleGroup, names] of Object.entries(exerciseGroups)) {
    for (const name of names) {
        exerciseList.push({
            name: name,
            muscleGroup: muscleGroup
        });
    }
}

await exercises.createIndex({ name: 1 }, { unique: true });

for (const exercise of exerciseList) {
    await exercises.updateOne(
        { name: exercise.name },
        { $setOnInsert: exercise },
        { upsert: true }
    );
}

console.log("Exercise database populated successfully!");
console.log("Total exercises:", await exercises.countDocuments());

await client.close();
