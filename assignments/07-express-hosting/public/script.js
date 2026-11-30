
// This variable stores the chart so I can update it later.
let statsChart = null;

// Get the dropdown menus and status message from the HTML.
const pokemon1Select = document.getElementById("pokemon1");
const pokemon2Select = document.getElementById("pokemon2");
const statusMessage = document.getElementById("status");

// This function gets Pokemon information from the API.
async function getPokemon(name) {
    const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${name}`
    );

    if (!response.ok) {
        throw new Error("Could not find Pokemon: " + name);
    }

    const data = await response.json();
    console.log(data);

    return data;
}

// This function displays each Pokemon's name, image, height, and weight.
function displayPokemon(pokemon, number) {
    document.getElementById("name" + number).textContent =
        pokemon.name;

    const image = document.getElementById("image" + number);
    image.src = pokemon.sprites.front_default;
    image.alt = pokemon.name;

    // The API gives height in decimeters and weight in hectograms.
    // Dividing by 10 converts them to meters and kilograms.
    document.getElementById("height" + number).textContent =
        "Height: " + (pokemon.height / 10).toFixed(1) + " m";

    document.getElementById("weight" + number).textContent =
        "Weight: " + (pokemon.weight / 10).toFixed(1) + " kg";
}

// This function uses Pokemon stats to make the bar chart.
function createChart(pokemon1, pokemon2) {

    // Get the six stat names for the chart labels.
    const labels = pokemon1.stats.map(function(stat) {
        return stat.stat.name;
    });

    // Get the actual stat numbers for both Pokemon.
    const stats1 = pokemon1.stats.map(function(stat) {
        return stat.base_stat;
    });

    const stats2 = pokemon2.stats.map(function(stat) {
        return stat.base_stat;
    });

    // Update the existing chart when someone changes a Pokemon.
    if (statsChart !== null) {
        statsChart.data.labels = labels;
        statsChart.data.datasets[0].label = pokemon1.name;
        statsChart.data.datasets[0].data = stats1;

        statsChart.data.datasets[1].label = pokemon2.name;
        statsChart.data.datasets[1].data = stats2;

        statsChart.update();
    } else {

        // Create the chart for the first time using Chart.js.
        const canvas = document.getElementById("statsChart");

        statsChart = new Chart(canvas, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: pokemon1.name,
                        data: stats1,
                        backgroundColor: "#e63946"
                    },
                    {
                        label: pokemon2.name,
                        data: stats2,
                        backgroundColor: "#457b9d"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Base Stat Value"
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: "top"
                    }
                }
            }
        });
    }
}

// This function loads both Pokemon and updates the webpage.
async function updateComparison() {
    const pokemon1Name = pokemon1Select.value;
    const pokemon2Name = pokemon2Select.value;

    statusMessage.textContent = "Loading Pokemon data...";

    try {
        // Fetch both Pokemon from the API.
        const pokemon1 = await getPokemon(pokemon1Name);
        const pokemon2 = await getPokemon(pokemon2Name);

        // Display the Pokemon information on the page.
        displayPokemon(pokemon1, 1);
        displayPokemon(pokemon2, 2);

        // Send the stats to Chart.js.
        createChart(pokemon1, pokemon2);

        statusMessage.textContent =
            "Showing real Pokemon stats from PokéAPI!";

    } catch (error) {
        console.error(error);

        statusMessage.textContent =
            "Error loading Pokemon. Please try again.";
    }
}

// Changing either dropdown makes a new API request.
pokemon1Select.addEventListener("change", updateComparison);
pokemon2Select.addEventListener("change", updateComparison);

// Load the default Pokemon when the page first opens.
updateComparison();
