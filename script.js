const apiKey = "83e388b4322edb3925bbe59e08f0d010";

const loader = document.getElementById("loader");
const currentBox = document.getElementById("currentWeather");
const forecastBox = document.getElementById("forecast");
const error = document.getElementById("error");
const bgToggle = document.getElementById("bgToggle");
const modeToggle = document.getElementById("modeToggle");

let bgEnabled = true;

/* TOGGLES */
modeToggle.onclick = ()=>{
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
};

bgToggle.onclick = ()=>{
  bgEnabled = !bgEnabled;
  if(!bgEnabled){
    document.body.className="light normal-bg";
  }
};

/* LOAD LAST CITY */
window.onload = ()=>{
  const last = localStorage.getItem("city");
  if(last) fetchWeather(last);
};
function getWeather(){
  const city = cityInput.value.trim();
  if(city === "") return;
  localStorage.setItem("city", city);
  fetchWeather(city);
}


  
async function fetchWeather(city){
  showLoader();

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
    );

    const data = await res.json();

    if (!res.ok || Number(data.cod) !== 200) {
      throw new Error("City not found");
    }

    showCurrent(data);
    fetchForecast(data.coord.lat, data.coord.lon);
    setBackground(data.weather[0].main);

  } catch (err) {
    loader.style.display = "none";
    currentBox.style.display = "none";
    forecastBox.innerHTML = "";
    error.innerText = "❌ City not found. Try correct spelling.";
  }
}




async function fetchForecast(lat, lon){
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  );
  const data = await res.json();
  forecastBox.innerHTML="";
  for(let i=0;i<5;i++){
    const d = data.list[i*8];
    forecastBox.innerHTML += `
      <div class="day">
        ${new Date(d.dt_txt).toDateString().slice(0,3)}<br>
        <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png">
        ${Math.round(d.main.temp)}°
      </div>`;
  }
}

function showCurrent(d){
  loader.style.display="none";
  currentBox.style.display="block";
  document.getElementById("temp").innerText=Math.round(d.main.temp)+"°C";
  document.getElementById("city").innerText=d.name;
  document.getElementById("humidity").innerText=d.main.humidity;
  document.getElementById("wind").innerText=d.wind.speed;
  document.getElementById("feels").innerText=Math.round(d.main.feels_like);
  document.getElementById("icon").src=
    `https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png`;
}

function showLoader(){
  loader.style.display="block";
  currentBox.style.display="none";
  error.innerText="";
}

function setBackground(type){
  if(!bgEnabled) return;
  document.body.className="";
  if(type.includes("Rain")) document.body.classList.add("rainy");
  else if(type.includes("Cloud")) document.body.classList.add("cloudy");
  else document.body.classList.add("sunny");
}

function getLocationWeather(){
  navigator.geolocation.getCurrentPosition(pos=>{
    fetchWeatherByCoords(pos.coords.latitude,pos.coords.longitude);
  });
}

async function fetchWeatherByCoords(lat,lon){
  showLoader();
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  );
  const data = await res.json();
  showCurrent(data);
  fetchForecast(lat,lon);
  setBackground(data.weather[0].main);
}
let animationEnabled = true;

/* Toggle Button */
const toggleBtn = document.createElement("button");
toggleBtn.innerText = "Animations ON/OFF";
toggleBtn.style.cssText = `
  position:fixed;
  bottom:20px;
  right:20px;
  padding:10px 14px;
  border-radius:20px;
  border:none;
  background:#0ea5e9;
  color:#fff;
  font-weight:600;
  z-index:999;
`;
document.body.appendChild(toggleBtn);

toggleBtn.onclick = () => {
  animationEnabled = !animationEnabled;
  document.querySelectorAll(".rain,.sun,.cloud")
    .forEach(el => el.remove());
};

/* ===== WEATHER EFFECTS ===== */

function rainEffect() {
  if (!animationEnabled) return;
  const rain = document.createElement("div");
  rain.className = "rain";
  for (let i = 0; i < 100; i++) {
    const drop = document.createElement("div");
    drop.className = "drop";
    drop.style.left = Math.random() * 100 + "vw";
    drop.style.animationDuration = Math.random() * 1 + 0.5 + "s";
    rain.appendChild(drop);
  }
  document.body.appendChild(rain);
}

function sunEffect() {
  if (!animationEnabled) return;
  const sun = document.createElement("div");
  sun.className = "sun";
  document.body.appendChild(sun);
}

function cloudEffect() {
  if (!animationEnabled) return;
  for (let i = 0; i < 3; i++) {
    const cloud = document.createElement("div");
    cloud.className = "cloud";
    cloud.style.top = 60 + i * 80 + "px";
    cloud.style.animationDuration = 30 + i * 10 + "s";
    document.body.appendChild(cloud);
  }
}
