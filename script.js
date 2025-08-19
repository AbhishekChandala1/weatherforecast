function dateFormat(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString();
}

async function fetchAQIData(lat, lon) {
  try {
    let fetchAQIData = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=d28274b5fe592e1f1e558103a5e66370`
    );
    let formattedData = await fetchAQIData.json();
    let list = formattedData.list[0].components;

    $("#no2Value")[0].innerText = list.no2;
    $("#o3Value")[0].innerText = list.o3;
    $("#coValue")[0].innerText = list.co;
    $("#so2Value")[0].innerText = list.so2;
  } catch (error) {
    console.error("Error fetching AQI data:", error);
    // Set default values on error
    $("#no2Value")[0].innerText = "-";
    $("#o3Value")[0].innerText = "-";
    $("#coValue")[0].innerText = "-";
    $("#so2Value")[0].innerText = "-";
  }
}

async function nextFiveDays(lat, lon) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=d28274b5fe592e1f1e558103a5e66370&units=metric`;
  try {
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();

    let dailyForecasts = {};
    data.list.forEach(item => {
      let date = item.dt_txt.split(" ")[0];
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          temp: item.main.temp.toFixed(1),
          day: new Date(date).toLocaleDateString("en-US", { weekday: "long" })
        };
      }
    });

    let forecastHtml = "";
    Object.keys(dailyForecasts).slice(0, 5).forEach(date => {
      let forecast = dailyForecasts[date];
      forecastHtml += `
        <div class="forecastRow d-flex align-items-center justify-content-between">
          <div class="d-flex gap-1 align-items-center">
            <img src="./cloud.png" alt="" width="35px">
            <h6 class="m-0">${forecast.temp} &deg;C</h6>
          </div>
          <h6 class="m-0">${forecast.day}</h6>
          <h6 class="m-0">${date}</h6>
        </div>`;
    });

    document.getElementById("forecastContainer").innerHTML = forecastHtml;
  } catch (error) {
    console.error("Error fetching 5-day forecast:", error);
    document.getElementById("forecastContainer").innerHTML = "<p>Unable to load forecast data</p>";
  }
}

async function todayTemps(lat, lon) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=d28274b5fe592e1f1e558103a5e66370&units=metric`;
  try {
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();

    let todayDate = new Date().toISOString().split("T")[0];
    let todayForecasts = data.list.filter(item => item.dt_txt.startsWith(todayDate));
    let selectedHours = todayForecasts.slice(0, 6);

    let todayHtml = "";
    selectedHours.forEach(item => {
      let time = new Date(item.dt_txt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
      let temp = item.main.temp.toFixed(1);

      todayHtml += `
        <div class="todayTemp">
          <h6 class="m-0">${time}</h6>
          <img src="./cloudy.png" alt="" width="35px">
          <h5>${temp}&deg;C</h5>
        </div>`;
    });

    document.getElementById("todayTempContainer").innerHTML = todayHtml;
  } catch (error) {
    console.error("Error fetching today's temperatures:", error);
    document.getElementById("todayTempContainer").innerHTML = "<p>Unable to load today's data</p>";
  }
}

async function fetchData() {
  try {
    let cityName = document.getElementsByClassName("inputfield")[0].value;
    
    if (!cityName.trim()) {
      alert("Please enter a city name");
      return;
    }

    // Show loading state
    $("#cityName")[0].innerText = "Loading...";
    $("#cityTemp")[0].innerText = "-";
    $("#skyDesc")[0].innerText = "Please wait...";

    let requestData = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=d28274b5fe592e1f1e558103a5e66370&units=metric`
    );
    
    if (!requestData.ok) {
      throw new Error(`HTTP error! status: ${requestData.status}`);
    }
    
    let formattedData = await requestData.json();
    
    if (formattedData.cod === "404") {
      alert("City not found. Please check the city name and try again.");
      $("#cityName")[0].innerText = "City Name";
      $("#cityTemp")[0].innerText = "-";
      $("#skyDesc")[0].innerText = "Sky Description";
      return;
    }

    let responseCityName = formattedData.name;
    let responseTemp = formattedData.main.temp;
    let skyDescription = formattedData.weather[0].description;

    $("#cityName")[0].innerText = responseCityName;
    $("#cityTemp")[0].innerText = responseTemp;
    $("#skyDesc")[0].innerText = skyDescription;
    $("#humidity")[0].innerText = formattedData.main.humidity;
    $("#pressure")[0].innerText = formattedData.main.pressure;
    $("#feelsLike")[0].innerText = formattedData.main.feels_like;
    $("#visiblity")[0].innerText = formattedData.visibility;

    let properDate = dateFormat(formattedData.dt);
    let date = properDate.split(",")[0];
    let time = properDate.split(",")[1];
    $("#date")[0].innerText = date;
    $("#time")[0].innerText = time;

    let sunriseTime = dateFormat(formattedData.sys.sunrise).split(",")[1];
    let sunsetTime = dateFormat(formattedData.sys.sunset).split(",")[1];
    $("#sunriseTime")[0].innerText = sunriseTime;
    $("#sunsetTime")[0].innerText = sunsetTime;

    let lat = formattedData.coord.lat;
    let lon = formattedData.coord.lon;

    fetchAQIData(lat, lon);
    nextFiveDays(lat, lon);
    todayTemps(lat, lon);
  } catch (error) {
    console.error("Error fetching weather data:", error);
    alert("Error fetching weather data. Please check your internet connection and try again.");
    // Reset to default state on error
    $("#cityName")[0].innerText = "City Name";
    $("#cityTemp")[0].innerText = "-";
    $("#skyDesc")[0].innerText = "Sky Description";
  }
}
