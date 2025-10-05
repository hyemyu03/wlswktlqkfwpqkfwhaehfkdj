
// Mapping funny names to real tickers
export const STOCKS = {
  "샘숭전자": "005930.KS",       // Samsung Elec
  "에스케이닉스": "000660.KS",   // SK hynix
  "현다차": "005380.KS",         // Hyundai Motor
  "엘쥐솔라": "373220.KS",       // LG Energy Solution
  "애쁠": "AAPL",
  "테슬나": "TSLA"
};

// Yahoo Finance Spark API helper
export async function fetchSpark(tickers, range="1mo", interval="1d"){
  const syms = Array.isArray(tickers) ? tickers.join(",") : tickers;
  const url = `https://query1.finance.yahoo.com/v7/finance/spark?symbols=${encodeURIComponent(syms)}&range=${range}&interval=${interval}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error("가격을 불러오지 못했어요.");
  const data = await res.json();
  return data.spark.result; // array per symbol
}

// Build a chart for one symbol; returns controller
export async function makeChart(canvas, symbol, {range="1mo", interval="1d"}={}){
  const [result] = await fetchSpark(symbol, range, interval);
  const prices = result.response[0].indicators.quote[0].close;
  const timestamps = result.response[0].timestamp.map(ts => new Date(ts*1000));
  const ctx = canvas.getContext("2d");
  const chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: timestamps,
      datasets: [{
        label: symbol,
        data: prices,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {legend:{display:false}},
      scales: {
        x: { type: "time", time: { unit: guessTimeUnit(interval) }},
        y: { ticks: { callback:v=>v.toLocaleString() } }
      }
    }
  });
  const last = prices.at(-1);
  const first = prices.at(0);
  const deltaPct = ((last-first)/first)*100;
  return { chart, last, deltaPct };
}

function guessTimeUnit(interval){
  if(interval.includes("m")) return "hour";
  if(interval.includes("d")) return "day";
  if(interval.includes("wk")) return "week";
  return "month";
}

// Populate a select with stock names
export function populateSelect(selectEl){
  selectEl.innerHTML = "";
  Object.keys(STOCKS).forEach(name => {
    const opt = document.createElement("option");
    opt.value = STOCKS[name];
    opt.textContent = name;
    selectEl.appendChild(opt);
  });
}

// Format helpers
export function formatWon(n){
  try{
    return new Intl.NumberFormat("ko-KR",{maximumFractionDigits:2}).format(n);
  }catch(e){ return n }
}
export function formatDelta(pct){
  const klass = pct>=0? "positive":"negative";
  const sign = pct>=0? "+":"";
  return `<span class="delta ${klass}">${sign}${pct.toFixed(2)}%</span>`;
}
