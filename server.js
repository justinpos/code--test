const http = require("http");
const fs = require("fs/promises");
const path = require("path");

// This application was put together quickly for an internal dashboard.
// It works, so please be careful when changing it.

let cachedStuff = null;
let cachedAt = 0;

function page() {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Stock Watch</title>
    <style>
      body { margin: 0; font-family: Arial, sans-serif; background: #f4f7fb; color: #10233f; }
      header { background: #102a43; color: white; padding: 24px max(24px, calc((100% - 1000px) / 2)); }
      main { max-width: 1000px; margin: 28px auto; padding: 0 24px; }
      #status { min-height: 24px; color: #52606d; margin-bottom: 16px; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
      .card { background: white; border-radius: 10px; padding: 20px; box-shadow: 0 3px 14px rgba(16,42,67,.09); }
      .symbol { color: #627d98; font-size: 13px; font-weight: bold; letter-spacing: .08em; }
      .price { font-size: 31px; margin: 8px 0; font-weight: bold; }
      .up { color: #16803c; } .down { color: #bd2c2c; }
      .meta { color: #627d98; font-size: 13px; line-height: 1.5; }
      .error { border-left: 5px solid #bd2c2c; }
      button { background: #1677be; border: 0; border-radius: 6px; color: white; padding: 10px 15px; cursor: pointer; }
    </style>
  </head>
  <body>
    <header>
      <h1>Stock Watch</h1>
      <p>Latest available end-of-day prices</p>
    </header>
    <main>
      <button onclick="getTheStocks()">Refresh prices</button>
      <div id="status"></div>
      <div id="stocks" class="grid"></div>
    </main>
    <script>
      async function getTheStocks() {
        document.getElementById("status").innerHTML = "Loading prices...";
        try {
          const response = await fetch("/api/stocks");
          const result = await response.json();
          let html = "";

          for (let i = 0; i < result.length; i++) {
            if (result[i].error) {
              html += '<section class="card error"><div class="symbol">' +
                result[i].symbol + '</div><h2>' + result[i].company +
                '</h2><p>Price unavailable</p><div class="meta">' +
                result[i].error + '</div></section>';
            } else {
              let movementClass = result[i].change >= 0 ? "up" : "down";
              let movementSign = result[i].change >= 0 ? "+" : "";
              html += '<section class="card"><div class="symbol">' +
                result[i].symbol + '</div><h2>' + result[i].company +
                '</h2><div class="price">$' + Number(result[i].price).toFixed(2) +
                '</div><div class="' + movementClass + '">' + movementSign +
                Number(result[i].change).toFixed(2) + ' (' + movementSign +
                Number(result[i].changePercent).toFixed(2) +
                '%)</div><div class="meta">Market date: ' + result[i].date +
                '<br>Source: ' + result[i].source + '</div></section>';
            }
          }

          document.getElementById("stocks").innerHTML = html;
          document.getElementById("status").innerHTML =
            "Updated " + new Date().toLocaleTimeString();
        } catch (e) {
          document.getElementById("status").innerHTML =
            "Could not load prices: " + e.message;
        }
      }

      getTheStocks();
    </script>
  </body>
</html>`;
}

const server = http.createServer(async function (req, res) {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(page());
    return;
  }

  if (req.url === "/api/stocks" && req.method === "GET") {
    // Five minutes sounded about right when this was first written.
    if (cachedStuff && Date.now() - cachedAt < 300000) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(cachedStuff));
      return;
    }

    let results = [];

    // Google
    try {
      let googleText = await fs.readFile(
        path.join(__dirname, "price-data", "goog.csv"),
        "utf8"
      );
      let googleLines = googleText.trim().split(/\r?\n/);
      let googleParts = googleLines[1].split(",");
      let googleOpen = Number(googleParts[3]);
      let googleClose = Number(googleParts[6]);
      results.push({
        company: "Alphabet (Google)",
        symbol: "GOOG",
        price: googleClose,
        change: googleClose - googleOpen,
        changePercent: ((googleClose - googleOpen) / googleOpen) * 100,
        date: googleParts[1],
        source: "Local CSV"
      });
    } catch (googleError) {
      console.log("Google failed", googleError);
      results.push({
        company: "Alphabet (Google)", symbol: "GOOG", price: 198.45,
        change: 1.14, changePercent: 0.58, date: "Demonstration data",
        source: "Fallback", error: null
      });
    }

    // Amazon
    try {
      let amazonText = await fs.readFile(
        path.join(__dirname, "price-data", "amzn.csv"),
        "utf8"
      );
      let amazonLines = amazonText.trim().split(/\r?\n/);
      let amazonParts = amazonLines[1].split(",");
      let amazonOpen = Number(amazonParts[3]);
      let amazonClose = Number(amazonParts[6]);
      results.push({
        company: "Amazon",
        symbol: "AMZN",
        price: amazonClose,
        change: amazonClose - amazonOpen,
        changePercent: ((amazonClose - amazonOpen) / amazonOpen) * 100,
        date: amazonParts[1],
        source: "Local CSV"
      });
    } catch (amazonError) {
      console.log("Amazon failed", amazonError);
      results.push({
        company: "Amazon", symbol: "AMZN", price: 225.02,
        change: -0.76, changePercent: -0.34, date: "Demonstration data",
        source: "Fallback", error: null
      });
    }

    // Microsoft
    try {
      let microsoftText = await fs.readFile(
        path.join(__dirname, "price-data", "msft.csv"),
        "utf8"
      );
      let microsoftLines = microsoftText.trim().split(/\r?\n/);
      let microsoftParts = microsoftLines[1].split(",");
      let microsoftOpen = Number(microsoftParts[3]);
      let microsoftClose = Number(microsoftParts[6]);
      results.push({
        company: "Microsoft",
        symbol: "MSFT",
        price: microsoftClose,
        change: microsoftClose - microsoftOpen,
        changePercent: ((microsoftClose - microsoftOpen) / microsoftOpen) * 100,
        date: microsoftParts[1],
        source: "Local CSV"
      });
    } catch (microsoftError) {
      console.log("Microsoft failed", microsoftError);
      results.push({
        company: "Microsoft", symbol: "MSFT", price: 512.33,
        change: 2.19, changePercent: 0.43, date: "Demonstration data",
        source: "Fallback", error: null
      });
    }

    cachedStuff = results;
    cachedAt = Date.now();

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(results));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(3000, function () {
  console.log("Stock Watch is running at http://localhost:3000");
});
