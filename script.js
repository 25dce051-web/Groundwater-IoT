let chart;

async function refreshData() {

    let area = document.getElementById("area").value;

    let channelID;
    let readAPI;

    // ✅ YOUR REAL CHANNEL DATA
    if (area === "home") {
        channelID = "3264105";
        readAPI = "XTLZIUB4O6MX2I4C";
    }

    else if (area === "industrial") {
        channelID = "3272883";
        readAPI = "NAUVB6D2H30QR3NT";
    }

    else if (area === "farming") {
        channelID = "3272884";
        readAPI = "B5BHPL3MHRTQBAVA";
    }

    let url = `https://api.thingspeak.com/channels/${channelID}/feeds.json?api_key=${readAPI}&results=10`;

    try {
        let response = await fetch(url);
        let data = await response.json();

        let feeds = data.feeds;
        let latest = feeds[feeds.length - 1];

        let ph = parseFloat(latest.field1);
        let turbidity = parseFloat(latest.field2);
        let tds = parseFloat(latest.field3);

        document.getElementById("ph").innerText = ph.toFixed(2);
        document.getElementById("turbidity").innerText = turbidity.toFixed(2) + " NTU";
        document.getElementById("tds").innerText = tds.toFixed(2) + " mg/L";

        checkWaterQuality(area, ph, turbidity, tds);
        updateChart(feeds);

    } catch (error) {
        alert("Error fetching data from ThingSpeak");
    }
}

function checkWaterQuality(area, ph, turbidity, tds) {

    let status = document.getElementById("status");
    let safe = true;

    if (area === "home") {
        if (ph < 6.5 || ph > 8.5 || turbidity > 5 || tds > 500) safe = false;
    }
    else if (area === "industrial") {
        if (ph < 6 || ph > 9 || turbidity > 10 || tds > 1000) safe = false;
    }
    else if (area === "farming") {
        if (ph < 6 || ph > 8.5 || turbidity > 15 || tds > 1500) safe = false;
    }

    if (!safe) {
        status.innerText = "⚠ Water Quality is Unsafe!";
        status.style.color = "red";
    } else {
        status.innerText = "✅ Water Quality is Safe";
        status.style.color = "green";
    }
}

function updateChart(feeds) {

    let labels = feeds.map(feed => feed.created_at.substring(11,19));
    let phData = feeds.map(feed => parseFloat(feed.field1));
    let turbData = feeds.map(feed => parseFloat(feed.field2));
    let tdsData = feeds.map(feed => parseFloat(feed.field3));

    if (chart) chart.destroy();

    chart = new Chart(document.getElementById("waterChart"), {
        type: "line",
        data: {
            labels: labels,
            datasets: [
                { label: "pH", data: phData, borderColor: "blue", fill: false },
                { label: "Turbidity", data: turbData, borderColor: "orange", fill: false },
                { label: "TDS", data: tdsData, borderColor: "green", fill: false }
            ]
        }
    });
}

// 🌙 Dark Mode Toggle
document.getElementById("toggleMode").addEventListener("click", function () {
    document.body.classList.toggle("dark");
});

// 🔄 Auto refresh every 15 seconds
setInterval(refreshData, 15000);

// Load first time
refreshData();