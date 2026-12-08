


const form = document.getElementById("searchForm");
    const input = document.getElementById("cityInput");
    const message = document.getElementById("message");
    const weatherSection = document.getElementById("weather");
    const favoriteButton = document.getElementById("favoriteButton");
    const favoriteCityButton = document.getElementById("favoriteCityButton");

    let currentPlace = null;

    const weatherCodes = {
      0: ["Clear sky", "☀️"],
      1: ["Mainly clear", "🌤️"],
      2: ["Partly cloudy", "⛅"],
      3: ["Overcast", "☁️"],
      45: ["Fog", "🌫️"],
      48: ["Rime fog", "🌫️"],
      51: ["Light drizzle", "🌦️"],
      53: ["Drizzle", "🌦️"],
      55: ["Heavy drizzle", "🌧️"],
      61: ["Light rain", "🌧️"],
      63: ["Rain", "🌧️"],
      65: ["Heavy rain", "🌧️"],
      71: ["Light snow", "🌨️"],
      73: ["Snow", "🌨️"],
      75: ["Heavy snow", "❄️"],
      80: ["Rain showers", "🌦️"],
      81: ["Rain showers", "🌧️"],
      82: ["Heavy showers", "⛈️"],
      95: ["Thunderstorm", "⛈️"],
      96: ["Thunderstorm with hail", "⛈️"],
      99: ["Thunderstorm with hail", "⛈️"]
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const city = input.value.trim();

      if (city) {
        await loadWeather(city);
      }
    });

    favoriteButton.addEventListener("click", () => {
      if (!currentPlace) return;

      const savedFavorite = getFavorite();

      if (isCurrentPlaceFavorite(savedFavorite)) {
        localStorage.removeItem("favoriteCity");
      } else {
        localStorage.setItem("favoriteCity", JSON.stringify({
          name: currentPlace.name,
          country: currentPlace.country,
          latitude: currentPlace.latitude,
          longitude: currentPlace.longitude
        }));
      }

      updateFavoriteButton();
      updateFavoriteCityButton();
    });

    favoriteCityButton.addEventListener("click", async () => {
      const favorite = getFavorite();
      if (!favorite) return;

      await loadWeatherByCoordinates(favorite);
    });

    function getFavorite() {
      try {
        return JSON.parse(localStorage.getItem("favoriteCity") || "null");
      } catch {
        return null;
      }
    }

    function isCurrentPlaceFavorite(favorite) {
      return favorite &&
        currentPlace &&
        favorite.latitude === currentPlace.latitude &&
        favorite.longitude === currentPlace.longitude;
    }

    function updateFavoriteButton() {
      const isFavorite = isCurrentPlaceFavorite(getFavorite());
      favoriteButton.textContent = isFavorite
        ? "★ Remove from favorites"
        : "☆ Add to favorites";
    }

    function updateFavoriteCityButton() {
      const favorite = getFavorite();
      favoriteCityButton.hidden = !favorite;

      if (favorite) {
        favoriteCityButton.textContent =
          `Load favorite: ${favorite.name}${favorite.country ? `, ${favorite.country}` : ""}`;
      }
    }

    async function loadWeather(city) {
      message.textContent = "Loading…";
      weatherSection.style.display = "none";

      try {
        const geoUrl =
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) {
          throw new Error("Could not search for that city.");
        }

        const geoData = await geoResponse.json();
        const place = geoData.results?.[0];

        if (!place) {
          throw new Error("City not found. Check the spelling and try again.");
        }

        await loadWeatherForPlace(place);
      } catch (error) {
        message.textContent = error.message || "Something went wrong. Please try again.";
      }
    }

    async function loadWeatherByCoordinates(place) {
      message.textContent = "Loading favorite city…";
      weatherSection.style.display = "none";

      try {
        await loadWeatherForPlace(place);
      } catch (error) {
        message.textContent = error.message || "Could not load the favorite city.";
      }
    }

    async function loadWeatherForPlace(place) {
      const weatherUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;

      const weatherResponse = await fetch(weatherUrl);
      if (!weatherResponse.ok) {
        throw new Error("Could not load weather data.");
      }

      const weatherData = await weatherResponse.json();
      showWeather(place, weatherData.current);
    }

    function showWeather(place, current) {
      currentPlace = place;

      const [description, icon] =
        weatherCodes[current.weather_code] || ["Unknown", "🌡️"];

      document.getElementById("cityName").textContent =
        [place.name, place.country].filter(Boolean).join(", ");
      document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);
      document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature);
      document.getElementById("wind").textContent =
        Math.round(current.wind_speed_10m);
      document.getElementById("description").textContent = description;
      document.getElementById("icon").textContent = icon;

      updateFavoriteButton();
      updateFavoriteCityButton();

      message.textContent = "";
      weatherSection.style.display = "block";
    }

    updateFavoriteCityButton();