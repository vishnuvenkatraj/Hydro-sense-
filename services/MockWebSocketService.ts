import type { GardenPlot, WeatherData, DailyForecast } from '../types';
import { PLANT_SETTINGS, INITIAL_PLOTS } from '../constants';

type UpdateMessage =
    | { type: 'WEATHER_UPDATE', payload: WeatherData }
    | { type: 'PLOT_UPDATE', payload: GardenPlot[] }
    | { type: 'AI_SUGGESTION_UPDATE', payload: string }
    | { type: 'STATS_UPDATE', payload: { waterSaved: number, carbonFootprintSaved: number } }

interface WebSocketCallbacks {
  onOpen: () => void;
  onMessage: (data: string) => void;
  onError: (error: Error) => void;
  onClose: () => void;
}

class MockWebSocketService {
  private mainIntervalId: number | null = null;
  private callbacks: WebSocketCallbacks | null = null;
  private manualOverrideTimeout: number | null = null;

  private gardenPlots: GardenPlot[] = JSON.parse(JSON.stringify(INITIAL_PLOTS));
  private weather: WeatherData = {
    temperature: 24,
    humidity: 60,
    chanceOfRain: 10,
    condition: 'Sunny',
  };
  private waterSaved: number = 12.5;
  private carbonFootprintSaved: number = 2.1;
  private manualOverride: boolean = false;
  private forecast: DailyForecast[] | null = null;

  connect(callbacks: WebSocketCallbacks) {
    this.callbacks = callbacks;
    console.log("Mock WebSocket: Connecting...");
    
    setTimeout(() => {
      if (!this.callbacks) return;
      console.log("Mock WebSocket: Connection opened.");
      this.callbacks.onOpen();
      this.startGardenSimulation();
    }, 1000);
  }

  disconnect() {
    console.log("Mock WebSocket: Disconnecting...");
    if (this.mainIntervalId) clearInterval(this.mainIntervalId);
    if (this.manualOverrideTimeout) clearTimeout(this.manualOverrideTimeout);
    this.mainIntervalId = null;
    this.manualOverrideTimeout = null;
    if(this.callbacks) {
        this.callbacks.onClose();
    }
    this.callbacks = null;
  }

  sendMessage(message: string) {
    try {
      const parsed = JSON.parse(message);
      if (parsed.type === 'TOGGLE_PUMP') {
        const isAnyWatering = this.gardenPlots.some(p => p.isWatering);
        const manualState = !isAnyWatering;
        this.gardenPlots = this.gardenPlots.map(p => ({ ...p, isWatering: manualState }));
        this.manualOverride = true;
        
        if (this.manualOverrideTimeout) clearTimeout(this.manualOverrideTimeout);
        this.manualOverrideTimeout = setTimeout(() => { this.manualOverride = false; }, 30000) as unknown as number;

      } else if (parsed.type === 'UPDATE_FORECAST') {
        this.forecast = parsed.payload;
      } else if (parsed.type === 'UPDATE_WEATHER') {
        this.weather = parsed.payload;
      }
    } catch (e) {
      console.error("Failed to parse message:", e);
    }
  }

  private startGardenSimulation() {
    this.mainIntervalId = setInterval(() => {
        if (!this.callbacks) return;
        
        // Minor environmental simulation (e.g. sunlight, soil temp changes throughout the day)
        this.gardenPlots = this.gardenPlots.map(p => ({
            ...p,
            sunlight: Math.max(0, Math.min(100, p.sunlight + (Math.random() - 0.5) * 5)),
            soilTemp: Math.max(5, Math.min(40, p.soilTemp + (Math.random() - 0.5) * 0.5)),
            ph: Math.max(5.0, Math.min(8.0, p.ph + (Math.random() - 0.5) * 0.05)),
        }));

        const willRainToday = this.weather.chanceOfRain > 50;
        const willRainSoon = this.forecast 
            ? this.forecast.slice(0, 2).some(day => day.condition === 'Rainy' || day.condition === 'Thunderstorm')
            : willRainToday;

        let wateringPlotsCount = 0;
        let skippedWatering = false;

        this.gardenPlots = this.gardenPlots.map(plot => {
          let { moisture, isWatering, growthFactor, health, plantType, ph, soilTemp, sunlight } = plot;
          const plantConfig = PLANT_SETTINGS[plantType];
          const [moistureMin, moistureMax] = plantConfig.optimalMoisture;
          const [phMin, phMax] = plantConfig.optimalPh;

          if (!this.manualOverride) {
              const needsWater = moisture < moistureMin;
              if (needsWater && !isWatering && !willRainSoon) {
                  isWatering = true;
              } else if (moisture < (moistureMin * 0.75) && !isWatering) {
                   isWatering = true;
              } else if (needsWater && willRainSoon) {
                  skippedWatering = true;
              }
              
              if ((moisture > moistureMax && isWatering) || (willRainToday && isWatering)) {
                  isWatering = false;
              }
          }
          
          if (isWatering) {
              wateringPlotsCount++;
              moisture += 0.5;
          } else {
              const evaporationRate = 0.05 + (this.weather.temperature - 20) * 0.005 + (sunlight - 70) * 0.001;
              moisture -= evaporationRate;
          }
          moisture = Math.max(0, Math.min(100, moisture));
          
          const moistureHealth = 1 - (Math.abs(moisture - (moistureMin + moistureMax) / 2) / 50);
          const phHealth = 1 - (Math.abs(ph - (phMin + phMax) / 2) / 2);
          health = Math.max(0, Math.min(100, (moistureHealth * 0.7 + phHealth * 0.3) * 100));

          if (health > 80) {
              growthFactor += 0.0001;
          } else {
              growthFactor -= 0.00005;
          }
          growthFactor = Math.max(0.8, Math.min(1.3, growthFactor));

          return { ...plot, moisture, isWatering, growthFactor, health, ph, soilTemp, sunlight };
        });
        
        const plotUpdate: UpdateMessage = { type: 'PLOT_UPDATE', payload: this.gardenPlots };
        this.callbacks?.onMessage(JSON.stringify(plotUpdate));

        if (skippedWatering) {
            this.waterSaved += 0.02;
            this.carbonFootprintSaved += 0.005;
            const statsUpdate: UpdateMessage = { type: 'STATS_UPDATE', payload: { waterSaved: this.waterSaved, carbonFootprintSaved: this.carbonFootprintSaved } };
            this.callbacks?.onMessage(JSON.stringify(statsUpdate));
        }

        let newSuggestion = "Monitoring conditions...";
        if (this.manualOverride) {
            newSuggestion = `Manual override active. System will return to AI control shortly.`
        } else if (skippedWatering) {
            newSuggestion = `AI predicts rain. Watering paused to conserve ${Math.floor(0.02 * 50)}L and reduce carbon footprint.`;
        } else if (willRainToday) {
            newSuggestion = "It's raining. All watering is paused to prevent overwatering.";
        } else if (wateringPlotsCount > 0) {
            newSuggestion = `Watering ${wateringPlotsCount} plot(s) to reach optimal moisture for each plant type.`;
        } else if (this.gardenPlots.some(p => p.health < 80)) {
             const unhealthyPlot = this.gardenPlots.find(p => p.health < 80);
             if(unhealthyPlot && (unhealthyPlot.ph < PLANT_SETTINGS[unhealthyPlot.plantType].optimalPh[0] || unhealthyPlot.ph > PLANT_SETTINGS[unhealthyPlot.plantType].optimalPh[1])) {
                 newSuggestion = `Plot ${unhealthyPlot.id} (${unhealthyPlot.plantType}) shows a pH imbalance. Consider soil amendments.`;
             } else {
                newSuggestion = "Some plots are suboptimal. AI is adjusting to improve plant health.";
             }
        } else if (this.weather.temperature > 28) {
            newSuggestion = "It's a hot day! AI is increasing monitoring frequency to prevent heat stress.";
        } else {
            newSuggestion = "All plots are healthy and at optimal moisture. No watering needed.";
        }
        
        const suggestionUpdate: UpdateMessage = { type: 'AI_SUGGESTION_UPDATE', payload: newSuggestion };
        this.callbacks?.onMessage(JSON.stringify(suggestionUpdate));

    }, 1000) as unknown as number;
  }
}

const mockWebSocketService = new MockWebSocketService();
export default mockWebSocketService;