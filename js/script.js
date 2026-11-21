async function loadCovidData() {
    try {
        const dataUrl = new URL("../data/covid-19.json", document.currentScript.src);
        const response = await fetch(dataUrl);

        if (!response.ok) {
            throw new Error(`Could not load COVID-19 data (${response.status})`);
        }

        const covidData = await response.json();
        const countrySelect = document.getElementById("country-select");

        if (!countrySelect) {
            throw new Error("Country selector was not found");
        }

        let covidLineChart;
        let covidBarChart;

        function updateDashboard() {
            const selectedCountry = countrySelect.value;
            const countryData = covidData.countries.find(
                country => country.country === selectedCountry
            );

            if (!countryData || countryData.data.length === 0) {
                throw new Error(`No data is available for ${selectedCountry}`);
            }

            const latestRecord = countryData.data[countryData.data.length - 1];
            const activeCases = Math.max(
                0,
                latestRecord.confirmed -
                latestRecord.deaths -
                latestRecord.recovered
            );

            document.getElementById("confirmed-cases").textContent =
                latestRecord.confirmed.toLocaleString();
            document.getElementById("deaths").textContent =
                latestRecord.deaths.toLocaleString();
            document.getElementById("recoveries").textContent =
                latestRecord.recovered.toLocaleString();
            document.getElementById("active-cases").textContent =
                activeCases.toLocaleString();

            const dates = countryData.data.map(record => record.date);
            const confirmedCases = countryData.data.map(record => record.confirmed);
            const deaths = countryData.data.map(record => record.deaths);
            const recoveries = countryData.data.map(record => record.recovered);
            const newCases = countryData.data.map((record, index) => {
                if (index === 0) {
                    return 0;
                }

                return Math.max(
                    0,
                    record.confirmed - countryData.data[index - 1].confirmed
                );
            });

            if (typeof Chart === "undefined") {
                throw new Error("Chart.js could not be loaded");
            }

            const chartCanvas = document.getElementById("covidLineChart");
            const barChartCanvas = document.getElementById("covidBarChart");

            if (covidLineChart) {
                covidLineChart.destroy();
            }

            covidLineChart = new Chart(chartCanvas, {
                type: "line",
                data: {
                    labels: dates,
                    datasets: [
                        {
                            label: "Confirmed Cases",
                            data: confirmedCases,
                            borderColor: "blue",
                            backgroundColor: "rgba(0, 0, 255, 0.1)",
                            tension: 0.3
                        },
                        {
                            label: "Deaths",
                            data: deaths,
                            borderColor: "red",
                            backgroundColor: "rgba(255, 0, 0, 0.1)",
                            tension: 0.3
                        },
                        {
                            label: "Recoveries",
                            data: recoveries,
                            borderColor: "green",
                            backgroundColor: "rgba(0, 128, 0, 0.1)",
                            tension: 0.3
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: true
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: "Number of Cases"
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: "Date"
                            }
                        }
                    }
                }
            });

            if (covidBarChart) {
                covidBarChart.destroy();
            }

            covidBarChart = new Chart(barChartCanvas, {
                type: "bar",
                data: {
                    labels: dates,
                    datasets: [
                        {
                            label: "Increase Since Previous Recorded Date",
                            data: newCases,
                            backgroundColor: "rgba(54, 162, 235, 0.7)",
                            borderColor: "blue",
                            borderWidth: 1
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: true
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: "Increase in Confirmed Cases"
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: "Recorded Date"
                            }
                        }
                    }
                }
            });
        }

        countrySelect.addEventListener("change", updateDashboard);
        updateDashboard();
    } catch (error) {
        console.error("Error:", error);
        const dashboard = document.querySelector(".dashboard");

        if (dashboard) {
            dashboard.insertAdjacentHTML(
                "beforebegin",
                `<p role="alert" style="color: #b00020; text-align: center;">${error.message}</p>`
            );
        }
    }
}

loadCovidData();
