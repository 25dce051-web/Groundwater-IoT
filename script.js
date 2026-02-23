async function refreshData() {

    let area = document.getElementById("area").value;

    let channelID;
    let readAPI;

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

    let url = `https://api.thingspeak.com/channels/${channelID}/feeds.json?api_key=${readAPI}&results=1`;

    try {

        let response = await fetch(url);

        if (!response.ok) {
            throw new Error("Network response not OK");
        }

        let data = await response.json();

        if (!data.feeds || data.feeds.length === 0) {
            document.getElementById("status").innerText = "No Data Available from ESP32";
            document.getElementById("status").style.color = "orange";
            return;
        }

        let latest = data.feeds[0];

        let ph = parseFloat(latest.field1) || 0;
        let turbidity = parseFloat(latest.field2) || 0;
        let tds = parseFloat(latest.field3) || 0;

        document.getElementById("ph").innerText = ph;
        document.getElementById("turbidity").innerText = turbidity + " NTU";
        document.getElementById("tds").innerText = tds + " mg/L";

        checkWaterQuality(area, ph, turbidity, tds);

    } catch (error) {
        console.error("Fetch Error:", error);
        document.getElementById("status").innerText = "Error Fetching Data";
        document.getElementById("status").style.color = "red";
    }
}

function checkWaterQuality(area, ph, turbidity, tds) {

    let status = document.getElementById("status");
    let safe = true;

    if (area === "home") {
        if (ph < 6.5 || ph > 8.5 || turbidity > 5 || tds > 500) {
            safe = false;
        }
    }
    else if (area === "industrial") {
        if (ph < 6 || ph > 9 || turbidity > 10 || tds > 1000) {
            safe = false;
        }
    }
    else if (area === "farming") {
        if (ph < 6 || ph > 8.5 || turbidity > 15 || tds > 1500) {
            safe = false;
        }
    }

    if (!safe) {
        status.innerText = "Water Quality is Unsafe!";
        status.style.color = "red";
    } else {
        status.innerText = "Water Quality is Safe.";
        status.style.color = "green";
    }
}

/* Auto refresh every 20 seconds */
setInterval(refreshData, 20000);

/* Load data when page opens */
window.onload = refreshData;