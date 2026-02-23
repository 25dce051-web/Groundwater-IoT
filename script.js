async function refreshData() {

    let area = document.getElementById("area").value;

    let channelID;
    let readAPI;

    // Replace with YOUR real details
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
        let data = await response.json();

        let latest = data.feeds[0];

        let ph = parseFloat(latest.field1);
        let turbidity = parseFloat(latest.field2);
        let tds = parseFloat(latest.field3);

        document.getElementById("ph").innerText = ph;
        document.getElementById("turbidity").innerText = turbidity + " NTU";
        document.getElementById("tds").innerText = tds + " mg/L";

        checkWaterQuality(area, ph, turbidity, tds);

    } catch (error) {
        alert("Error fetching data from ThingSpeak");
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