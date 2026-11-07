
// Load COVID-19 data from the JSON file
async function loadCovidData() {
    try {
        const response = await fetch("./data/covid-19.json");

        if (!response.ok) {
            throw new Error("Could not load COVID-19 data");
        }

        const covidData = await response.json();

        console.log("COVID-19 data loaded successfully:", covidData);

        displayCountries(covidData.countries);

    } catch (error) {
        console.error("Error loading COVID-19 data:", error);
    }
}

// Display the available countries in the dropdown
function displayCountries(countries) {
    const countrySelect = document.getElementById("countrySelect");

    if (!countrySelect) {
        console.error("Country selector was not found");
        return;
    }

    countries.forEach(country => {
        const option = document.createElement("option");

        option.value = country.code;
        option.textContent = country.country;

        countrySelect.appendChild(option);
    });
}

// Start loading the data when the page loads
document.addEventListener("DOMContentLoaded", loadCovidData);
