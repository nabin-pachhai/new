let chart, candleSeries, data = [];
let isPlaying = false;
let currentIndex = 0;
let interval;
console.log("✅ script.js is connected!");


document.addEventListener("DOMContentLoaded", () => {
  chart = LightweightCharts.createChart(document.getElementById("chart"), {
    width: document.getElementById("chart").clientWidth,
    height: 500,
  });
  candleSeries = chart.addCandlestickSeries();

  document.getElementById("csvFile").addEventListener("change", handleFileUpload);
  document.getElementById("playPause").addEventListener("click", togglePlay);
  document.getElementById("reset").addEventListener("click", resetReplay);
});

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      data = results.data.map(row => ({
        time: Math.floor(new Date(row.Date).getTime() / 1000),
        open: parseFloat(row.Open),
        high: parseFloat(row.High),
        low: parseFloat(row.Low),
        close: parseFloat(row.Close),
      }));
      currentIndex = 0;
      candleSeries.setData([]);
    }
  });
}

function togglePlay() {
  if (isPlaying) {
    clearInterval(interval);
    isPlaying = false;
    document.getElementById("playPause").innerText = "Play";
  } else {
    interval = setInterval(() => {
      if (currentIndex < data.length) {
        candleSeries.update(data[currentIndex]);
        currentIndex++;
      } else {
        clearInterval(interval);
        isPlaying = false;
        document.getElementById("playPause").innerText = "Play";
      }
    }, 500);
    isPlaying = true;
    document.getElementById("playPause").innerText = "Pause";
  }
}

function resetReplay() {
  clearInterval(interval);
  isPlaying = false;
  currentIndex = 0;
  candleSeries.setData([]);
  document.getElementById("playPause").innerText = "Play";
}
fetch("getData.php")
  .then(res => res.json())
  .then(data => {
    console.log(data); // raw NEPSE response
    // Convert it into candlestick data format
    let candles = data.map(row => ({
      time: Math.floor(new Date(row.businessDate).getTime() / 1000),
      open: row.openPrice,
      high: row.highPrice,
      low: row.lowPrice,
      close: row.closePrice
    }));
    candleSeries.setData(candles);
  });

  document.getElementById("loadStock").addEventListener("click", () => {
  let symbol = document.getElementById("stockSearch").value.trim().toUpperCase();
  if (!symbol) return alert("Please enter a stock symbol!");

  fetch("getData.php")
    .then(res => res.json())
    .then(data => {
      // Find matching stock data
      let stockData = data.filter(row => row.symbol === symbol);

      if (stockData.length === 0) {
        alert("No data found for symbol: " + symbol);
        return;
      }

      // Convert into candlestick format
      let candles = stockData.map(row => ({
        time: Math.floor(new Date(row.businessDate).getTime() / 1000),
        open: row.openPrice,
        high: row.highPrice,
        low: row.lowPrice,
        close: row.closePrice
      }));

      candleSeries.setData(candles);
    })
    .catch(err => console.error("Error fetching data:", err));
});
