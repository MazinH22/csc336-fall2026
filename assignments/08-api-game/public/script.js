// Keep track of the current round, streak, and game status.
let currentRound = null;
let streak = 0;
let best = Number(localStorage.getItem("pokemonBest")) || 0;
let answered = true;
let gameOver = false;

// Get the HTML elements that will be updated during the game.
const question = document.getElementById("question");
const streakDisplay = document.getElementById("streak");
const bestDisplay = document.getElementById("best");
const feedback = document.getElementById("feedback");

const choose1 = document.getElementById("choose1");
const choose2 = document.getElementById("choose2");

const nextRound = document.getElementById("next-round");
const gameOverSection = document.getElementById("game-over");
const scoreForm = document.getElementById("score-form");
const saveMessage = document.getElementById("save-message");

// Convert API stat names into readable names for the question.
const statNames = {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Special Attack",
    "special-defense": "Special Defense",
    speed: "Speed"
};

bestDisplay.textContent = best;

// Request two new Pokemon from our server and display them on the page.
async function loadRound() {
    answered = true;
    currentRound = null;

    choose1.disabled = true;
    choose2.disabled = true;
    nextRound.hidden = true;

    question.textContent = "Loading Pokémon...";
    feedback.textContent = "";
    feedback.className = "";

    document.getElementById("pokemon1-stat").textContent = "";
    document.getElementById("pokemon2-stat").textContent = "";

    try {
        const response = await fetch("/api/round");

        if (!response.ok) {
            throw new Error("Could not load round");
        }

        currentRound = await response.json();

        const pokemon1 = currentRound.pokemon1;
        const pokemon2 = currentRound.pokemon2;

        question.textContent =
            "Which Pokémon has higher " +
            statNames[currentRound.stat] + "?";

        document.getElementById("pokemon1-name").textContent =
            pokemon1.name.replaceAll("-", " ");

        document.getElementById("pokemon2-name").textContent =
            pokemon2.name.replaceAll("-", " ");

        document.getElementById("pokemon1-image").src =
            pokemon1.image;

        document.getElementById("pokemon2-image").src =
            pokemon2.image;

        document.getElementById("pokemon1-image").alt =
            pokemon1.name;

        document.getElementById("pokemon2-image").alt =
            pokemon2.name;

        choose1.textContent = "Choose " + pokemon1.name;
        choose2.textContent = "Choose " + pokemon2.name;

        answered = false;
        choose1.disabled = false;
        choose2.disabled = false;

    } catch (error) {
        feedback.textContent =
            "Could not load Pokémon. Please try again.";

        feedback.className = "incorrect";

        nextRound.textContent = "Try Again";
        nextRound.hidden = false;
    }
}

// Compare the selected Pokemon stats to check if the player is correct.
function checkAnswer(choice) {
    if (answered || !currentRound || gameOver) {
        return;
    }

    answered = true;

    choose1.disabled = true;
    choose2.disabled = true;

    const pokemon1 = currentRound.pokemon1;
    const pokemon2 = currentRound.pokemon2;

    document.getElementById("pokemon1-stat").textContent =
        pokemon1.value;

    document.getElementById("pokemon2-stat").textContent =
        pokemon2.value;

    const correct =
        (choice === 1 && pokemon1.value >= pokemon2.value) ||
        (choice === 2 && pokemon2.value >= pokemon1.value);

    // Increase the streak for a correct answer and update the personal best.
if (correct) {
        streak++;
        streakDisplay.textContent = streak;

        if (streak > best) {
            best = streak;
            bestDisplay.textContent = best;
            localStorage.setItem("pokemonBest", best);
        }

        feedback.textContent = "Correct! Keep your streak going!";
        feedback.className = "correct";

        nextRound.textContent = "Next Round";
        nextRound.hidden = false;

    } else {
        feedback.textContent = "Incorrect!";
        feedback.className = "incorrect";

        endGame();
    }
}

// End the game and display the final streak and score form.
function endGame() {
    gameOver = true;

    document.getElementById("final-score").textContent =
        "Your final streak was " + streak + ".";

    gameOverSection.hidden = false;
}

// Fetch the highest scores from our server and display the leaderboard.
async function loadLeaderboard() {
    const list = document.getElementById("leaderboard-list");

    try {
        const response = await fetch("/api/leaderboard");

        if (!response.ok) {
            throw new Error("Could not load leaderboard");
        }

        const scores = await response.json();

        list.replaceChildren();

        if (scores.length === 0) {
            const empty = document.createElement("li");
            empty.textContent = "No scores yet!";
            list.appendChild(empty);
            return;
        }

        scores.forEach(entry => {
            const item = document.createElement("li");

            const row = document.createElement("div");
            row.className = "score-row";

            const name = document.createElement("span");
            name.textContent = entry.name;

            const score = document.createElement("span");
            score.className = "leaderboard-score";
            score.textContent = entry.score + " pts";

            row.append(name, score);
            item.appendChild(row);
            list.appendChild(item);
        });

    } catch (error) {
        list.textContent = "Unable to load leaderboard.";
    }
}

// Send the player name and final score to the server without reloading.
scoreForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!gameOver) {
        return;
    }

    const name =
        document.getElementById("player-name").value.trim();

    const saveButton =
        scoreForm.querySelector("button");

    if (!name || saveButton.disabled) {
        return;
    }

    saveButton.disabled = true;
    saveMessage.textContent = "Saving score...";

    try {
        const response = await fetch("/api/scores", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                score: streak
            })
        });

        if (!response.ok) {
            throw new Error("Could not save score");
        }

        saveMessage.textContent = "Score saved successfully!";
        scoreForm.hidden = true;

        await loadLeaderboard();

    } catch (error) {
        saveMessage.textContent =
            "Could not save score. Try again.";

        saveButton.disabled = false;
    }
});

// Reset the streak and game status so the player can start again.
function restartGame() {
    streak = 0;
    gameOver = false;

    streakDisplay.textContent = streak;

    gameOverSection.hidden = true;
    scoreForm.hidden = false;
    scoreForm.querySelector("button").disabled = false;

    saveMessage.textContent = "";

    loadRound();
}

// Connect the game buttons to their corresponding functions.
choose1.addEventListener("click", () => checkAnswer(1));
choose2.addEventListener("click", () => checkAnswer(2));

nextRound.addEventListener("click", loadRound);

document.getElementById("play-again")
    .addEventListener("click", restartGame);

// Load the first round and leaderboard when the website opens.
loadRound();
loadLeaderboard();
