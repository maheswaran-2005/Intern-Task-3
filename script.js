

const STORAGE_KEY = 'skycast_owm_api_key';
const DEFAULT_API_KEY = 'fb9a705259d05edac9b27218d43acee7';

const els = {
  searchForm:   document.getElementById('searchForm'),
  cityInput:    document.getElementById('cityInput'),
  geoBtn:       document.getElementById('geoBtn'),
  errorMsg:     document.getElementById('errorMsg'),
  loader:       document.getElementById('loader'),
  weatherCard:  document.getElementById('weatherCard'),
  heroCity:     document.getElementById('heroCity'),

  cityName:     document.getElementById('cityName'),
  countryDate:  document.getElementById('countryDate'),
  weatherIcon:  document.getElementById('weatherIcon'),
  weatherCondition: document.getElementById('weatherCondition'),
  temp:         document.getElementById('temp'),
  feelsLike:    document.getElementById('feelsLike'),
  minMax:       document.getElementById('minMax'),
  humidity:     document.getElementById('humidity'),
  wind:         document.getElementById('wind'),
  pressure:     document.getElementById('pressure'),
  visibility:   document.getElementById('visibility'),
  sunrise:      document.getElementById('sunrise'),
  sunset:       document.getElementById('sunset'),

  navClock:     document.getElementById('navClock'),
  skyGradient:  document.getElementById('skyGradient'),

  apiKeyBtn:    document.getElementById('apiKeyBtn'),
  modalBackdrop:document.getElementById('modalBackdrop'),
  apiKeyInput:  document.getElementById('apiKeyInput'),
  saveKeyBtn:   document.getElementById('saveKeyBtn'),

  carouselTrack:document.getElementById('carouselTrack'),
  prevBtn:      document.getElementById('prevBtn'),
  nextBtn:      document.getElementById('nextBtn'),
  dots:         document.getElementById('dots'),
  rainDrops:    document.getElementById('rainDrops'),
  snowFlakes:   document.getElementById('snowFlakes'),
};

function tickClock(){
  const now = new Date();
  els.navClock.textContent = now.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}
tickClock();
setInterval(tickClock, 1000 * 30);

function getApiKey(){
  const storedKey = localStorage.getItem(STORAGE_KEY);
  if (storedKey) return storedKey;

  localStorage.setItem(STORAGE_KEY, DEFAULT_API_KEY);
  return DEFAULT_API_KEY;
}
function setApiKey(key){
  localStorage.setItem(STORAGE_KEY, key.trim());
}
function openKeyModal(){
  els.apiKeyInput.value = getApiKey();
  els.modalBackdrop.classList.add('active');
}
function closeKeyModal(){
  els.modalBackdrop.classList.remove('active');
}
els.apiKeyBtn.addEventListener('click', openKeyModal);
els.modalBackdrop.addEventListener('click', (e) => {
  if (e.target === els.modalBackdrop) closeKeyModal();
});
els.saveKeyBtn.addEventListener('click', () => {
  const val = els.apiKeyInput.value.trim();
  if (!val){ showError('Please paste a valid API key.'); return; }
  setApiKey(val);
  closeKeyModal();
  showError('');
});

function showError(msg){
  els.errorMsg.textContent = msg;
}
function setLoading(isLoading){
  els.loader.classList.toggle('active', isLoading);
  if (isLoading) els.weatherCard.classList.remove('active');
}

async function fetchWeatherByCity(city){
  const key = getApiKey();
  if (!key){
    showError('Add your free OpenWeatherMap API key first (top-right "Key" button).');
    openKeyModal();
    return;
  }
  showError('');
  setLoading(true);
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${key}&units=metric`;
    const res = await fetch(url);
    if (!res.ok){
      if (res.status === 404) throw new Error(`Couldn't find a city called "${city}". Check the spelling and try again.`);
      if (res.status === 401) throw new Error('That API key was rejected. Double-check it in the Key panel.');
      throw new Error('Something went wrong fetching the weather. Please try again.');
    }
    const data = await res.json();
    renderWeather(data);
  }catch(err){
    showError(err.message || 'Unable to fetch weather right now.');
  }finally{
    setLoading(false);
  }
}

async function fetchWeatherByCoords(lat, lon){
  const key = getApiKey();
  if (!key){
    showError('Add your free OpenWeatherMap API key first (top-right "Key" button).');
    openKeyModal();
    return;
  }
  showError('');
  setLoading(true);
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Could not load weather for your location right now.');
    const data = await res.json();
    renderWeather(data);
  }catch(err){
    showError(err.message || 'Unable to fetch weather right now.');
  }finally{
    setLoading(false);
  }
}

els.geoBtn.addEventListener('click', () => {
  if (!navigator.geolocation){
    showError('Geolocation is not supported by this browser.');
    return;
  }
  showError('');
  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
    },
    (err) => {
      setLoading(false);
      showError('Location access denied or unavailable. Try searching a city instead.');
    },
    { timeout: 10000 }
  );
});

els.searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const city = els.cityInput.value.trim();
  if (!city){
    showError('Type a city name to search.');
    return;
  }
  fetchWeatherByCity(city);
});

const WEATHER_ICONS = {
  Clear:        '☀️',
  Clouds:       '☁️',
  Rain:         '🌧️',
  Drizzle:      '🌦️',
  Thunderstorm: '⛈️',
  Snow:         '❄️',
  Mist:         '🌫️',
  Smoke:        '🌫️',
  Haze:         '🌫️',
  Dust:         '🌫️',
  Fog:          '🌫️',
  Sand:         '🌫️',
  Ash:          '🌫️',
  Squall:       '🌬️',
  Tornado:      '🌪️',
};

function formatTime(unixSeconds, timezoneOffsetSeconds){
  const d = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
  return d.toUTCString().match(/(\d{2}:\d{2})/)[1];
}

function renderWeather(data){
  const main = data.weather && data.weather[0] ? data.weather[0].main : 'Clear';
  const desc = data.weather && data.weather[0] ? data.weather[0].description : '—';

  els.cityName.textContent = data.name || 'Unknown';
  els.heroCity.textContent = data.name || 'your city';

  const now = new Date((data.dt + data.timezone) * 1000);
  const dateStr = now.toUTCString().slice(0, 16);
  els.countryDate.textContent = `${data.sys?.country || ''} · ${dateStr}`;

  els.weatherIcon.textContent = WEATHER_ICONS[main] || '🌡️';
  els.weatherIcon.style.fontSize = '40px';
  els.weatherIcon.style.lineHeight = '1';
  els.weatherCondition.textContent = desc;

  els.temp.textContent = `${Math.round(data.main.temp)}°`;
  els.feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}°`;
  els.minMax.textContent = `H ${Math.round(data.main.temp_max)}° / L ${Math.round(data.main.temp_min)}°`;

  els.humidity.textContent = `${data.main.humidity}%`;
  els.wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
  els.pressure.textContent = `${data.main.pressure} hPa`;
  els.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;

  els.sunrise.textContent = formatTime(data.sys.sunrise, data.timezone);
  els.sunset.textContent = formatTime(data.sys.sunset, data.timezone);

  els.weatherCard.classList.add('active');
  updateAmbient(main);
  goToSlideForCondition(main);
}

function updateAmbient(main){
  const map = {
    Clear: 'linear-gradient(180deg, #1B3A66 0%, #0B1026 60%, #0d1533 100%)',
    Clouds: 'linear-gradient(180deg, #2A3A5C 0%, #12193A 60%, #0d1533 100%)',
    Rain: 'linear-gradient(180deg, #1B2A4A 0%, #0B1026 60%, #0d1533 100%)',
    Drizzle: 'linear-gradient(180deg, #1B2A4A 0%, #0B1026 60%, #0d1533 100%)',
    Thunderstorm: 'linear-gradient(180deg, #1A1F3A 0%, #05060F 60%, #05060F 100%)',
    Snow: 'linear-gradient(180deg, #3A4A6C 0%, #16214A 60%, #0d1533 100%)',
  };
  els.skyGradient.style.background = map[main] || map.Clear;
}

const slides = Array.from(document.querySelectorAll('.slide'));
let currentSlide = 0;
let autoTimer = null;

function buildDots(){
  els.dots.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i, true));
    els.dots.appendChild(dot);
  });
}

function goToSlide(index, userInitiated){
  currentSlide = (index + slides.length) % slides.length;
  els.carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  Array.from(els.dots.children).forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  if (userInitiated) restartAutoplay();
}

function goToSlideForCondition(main){
  const conditionMap = {
    Clear: 'Sunny',
    Clouds: 'Cloudy',
    Rain: 'Rainy',
    Drizzle: 'Rainy',
    Thunderstorm: 'Thunderstorm',
    Snow: 'Snow',
  };
  const target = conditionMap[main];
  if (!target) return;
  const idx = slides.findIndex(s => s.dataset.condition === target);
  if (idx !== -1) goToSlide(idx, true);
}

function nextSlide(){ goToSlide(currentSlide + 1); }
function prevSlide(){ goToSlide(currentSlide - 1); }

function startAutoplay(){
  autoTimer = setInterval(nextSlide, 3000);
}
function restartAutoplay(){
  clearInterval(autoTimer);
  startAutoplay();
}

els.nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1, true));
els.prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1, true));

buildDots();
startAutoplay();

function seedParticles(container, count, className){
  if (!container) return;
  for (let i = 0; i < count; i++){
    const el = document.createElement('span');
    el.className = className;
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDelay = `${Math.random() * 2}s`;
    container.appendChild(el);
  }
}
seedParticles(els.rainDrops, 0, 'drop');   
seedParticles(els.snowFlakes, 0, 'flake'); 

const canvas = document.getElementById('skyCanvas');
const ctx = canvas.getContext('2d');
let stars = [];

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  seedStars();
}
function seedStars(){
  const count = Math.floor((canvas.width * canvas.height) / 18000);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.3,
    speed: Math.random() * 0.15 + 0.02,
    phase: Math.random() * Math.PI * 2,
  }));
}
function drawStars(t){
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(240,244,255,0.8)';
  stars.forEach(s => {
    const twinkle = 0.5 + 0.5 * Math.sin(t / 900 + s.phase);
    ctx.globalAlpha = twinkle * 0.8;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    s.y += s.speed;
    if (s.y > canvas.height) s.y = 0;
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(drawStars);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
requestAnimationFrame(drawStars);

if (!getApiKey()){
  setTimeout(() => {
    showError('Welcome! Add your free OpenWeatherMap API key to start (top-right "Key" button).');
  }, 400);
}