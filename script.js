const form = document.querySelector('#form');
const cityInput = document.querySelector('#city');
const button = form.querySelector('button');
const statusText = document.querySelector('#status');
const result = document.querySelector('#result');

// Request a URL and return the JSON body
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

// Step 1: turn a city name into coordinates
async function findCity(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`;
  const data = await getJSON(url);
  if (!data.results) throw new Error('City not found');
  return data.results[0];
}

// Step 2: get the current weather for those coordinates
async function getWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
  const data = await getJSON(url);
  return data.current;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const name = cityInput.value.trim();
  if (!name) return;

  button.disabled = true;
  result.hidden = true;
  statusText.textContent = 'Loading…';

  try {
    const city = await findCity(name);
    const weather = await getWeather(city.latitude, city.longitude);

    document.querySelector('#place').textContent = `${city.name}, ${city.country}`;
    document.querySelector('#temp').textContent = `${Math.round(weather.temperature_2m)}°C`;
    document.querySelector('#details').textContent =
      `Humidity ${weather.relative_humidity_2m}%, wind ${weather.wind_speed_10m} km/h`;

    result.hidden = false;
    statusText.textContent = '';
  } catch (error) {
    statusText.textContent = `Could not load the weather: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});
