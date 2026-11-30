
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import MissionAlignment from './components/MissionAlignment';
import About from './components/About';
import HowItWorks from './components/HowItWorks';
import Features from './components/Features';
import Gallery from './components/Gallery';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import MoistureChart from './components/MoistureChart';
import FAQ from './components/FAQ';
import Dashboard from './components/Dashboard';
import ThreeDModel from './components/ThreeDModel';
import { getWeatherForecast, getRealtimeWeather } from './services/GeminiService';
import MockWebSocketService from './services/MockWebSocketService';
import { INITIAL_PLOTS } from './constants';
import type { GardenPlot, WeatherData, DailyForecast } from './types';

type Theme = 'light' | 'dark';
type ConnectionStatus = 'connecting' | 'live' | 'disconnected';


function App() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

  // --- State driven by WebSocket ---
  const [gardenPlots, setGardenPlots] = useState<GardenPlot[]>(INITIAL_PLOTS);

  // --- Real-time data states ---
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isFetchingWeather, setIsFetchingWeather] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [aiSuggestion, setAiSuggestion] = useState("Initializing system and fetching real-time weather data...");
  const [waterSaved, setWaterSaved] = useState(12.5);
  const [carbonFootprintSaved, setCarbonFootprintSaved] = useState(2.1); // in kg CO2

  // --- State for one-off actions ---
  const [forecast, setForecast] = useState<DailyForecast[] | null>(null);
  const [isForecasting, setIsForecasting] = useState(false);
  const [forecastError, setForecastError] = useState<string | null>(null);

  // Geolocation and initial weather fetch
  useEffect(() => {
    let isCancelled = false;
    setIsFetchingWeather(true);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported. Using simulated weather data.");
      setIsFetchingWeather(false);
      setWeather({ temperature: 24, humidity: 60, chanceOfRain: 10, condition: 'Sunny' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const result = await getRealtimeWeather(
          position.coords.latitude,
          position.coords.longitude
        );
        if (isCancelled) return;

        if (result.weather) {
          setWeather(result.weather);
          setLocationError(null);
          // Send this new weather data to the WebSocket simulation
          MockWebSocketService.sendMessage(JSON.stringify({
            type: 'UPDATE_WEATHER',
            payload: result.weather
          }));
        } else {
          // AI call failed, use fallback data with a clear non-blocking notice.
          console.warn("Could not fetch real-time weather. Using simulated data.");
          if (result.error) {
            setLocationError(`${result.error} Using simulated weather data.`);
          }
          setWeather({ temperature: 24, humidity: 60, chanceOfRain: 10, condition: 'Sunny' });
        }
        setIsFetchingWeather(false);
      },
      (error: GeolocationPositionError) => {
        if (isCancelled) return;
        console.warn("Geolocation unavailable:", error.message);

        let specificMessage = "An unknown error occurred.";

        // Standard Geolocation errors are the most reliable source
        switch (error.code) {
            case error.PERMISSION_DENIED:
                specificMessage = "User denied the request for Geolocation.";
                break;
            case error.POSITION_UNAVAILABLE:
                specificMessage = "Location information is unavailable.";
                break;
            case error.TIMEOUT:
                specificMessage = "The request to get user location timed out.";
                break;
        }

        setLocationError(`Geolocation error: ${specificMessage}. Using simulated weather data.`);
        // Fallback to default weather
        setWeather({ temperature: 24, humidity: 60, chanceOfRain: 10, condition: 'Sunny' });
        setIsFetchingWeather(false);
      }
    );

    return () => {
      isCancelled = true;
    };
  }, []);

  // WebSocket connection management
  useEffect(() => {
    MockWebSocketService.connect({
        onOpen: () => setConnectionStatus('live'),
        onMessage: (message) => {
            const data = JSON.parse(message);
            switch (data.type) {
                case 'PLOT_UPDATE':
                    setGardenPlots(data.payload);
                    break;
                case 'AI_SUGGESTION_UPDATE':
                    setAiSuggestion(data.payload);
                    break;
                case 'STATS_UPDATE':
                    setWaterSaved(data.payload.waterSaved);
                    setCarbonFootprintSaved(data.payload.carbonFootprintSaved);
                    break;
            }
        },
        onError: (error) => {
            console.error('WebSocket Error:', error);
            setConnectionStatus('disconnected');
            setAiSuggestion('Connection lost. Please refresh.');
        },
        onClose: () => setConnectionStatus('disconnected'),
    });

    return () => {
        MockWebSocketService.disconnect();
    };
  }, []);

  const handleTogglePump = () => {
    MockWebSocketService.sendMessage(JSON.stringify({ type: 'TOGGLE_PUMP' }));
  };

  const handleForecastRequest = async () => {
    if (!weather) {
      setForecastError("Cannot get forecast without current weather data.");
      return;
    }
    setIsForecasting(true);
    setForecastError(null);
    setForecast(null);

    try {
      const newForecast = await getWeatherForecast(weather);

      if (newForecast) {
        setForecast(newForecast);
        // Send forecast to the service to influence AI logic
        MockWebSocketService.sendMessage(JSON.stringify({
          type: 'UPDATE_FORECAST',
          payload: newForecast
        }));
      } else {
        setForecastError("Failed to generate weather forecast. The AI may be busy or an error occurred.");
      }
    } catch (error) {
      setForecastError(
        error instanceof Error
          ? error.message
          : "Failed to generate weather forecast. The AI may be busy or an error occurred."
      );
    } finally {
      setIsForecasting(false);
    }
  };


  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  const isAnyWatering = gardenPlots.some(p => p.isWatering);

  return (
    <div className="bg-stone-50 dark:bg-gray-900 text-slate-800 dark:text-gray-200 transition-colors duration-300">
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main>
        <Hero />
        <MissionAlignment />
        <About />
        <HowItWorks />
        <Features />
        <MoistureChart />
        <Dashboard 
            connectionStatus={connectionStatus}
            gardenPlots={gardenPlots}
            weather={weather}
            isFetchingWeather={isFetchingWeather}
            locationError={locationError}
            aiSuggestion={aiSuggestion}
            waterSaved={waterSaved}
            carbonFootprintSaved={carbonFootprintSaved}
            isPumpOn={isAnyWatering}
            onTogglePump={handleTogglePump}
            onGetForecast={handleForecastRequest}
            isForecasting={isForecasting}
            forecast={forecast}
            forecastError={forecastError}
        />
        <ThreeDModel gardenPlots={gardenPlots} weather={weather} />
        <Gallery />
        <Pricing />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;