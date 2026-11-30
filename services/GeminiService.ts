import type { WeatherData, DailyForecast } from '../types';

export interface RealtimeWeatherResult {
  weather: WeatherData | null;
  error?: string;
}

const inFlightRealtimeRequests = new Map<string, Promise<RealtimeWeatherResult>>();

export async function getRealtimeWeather(
  latitude: number,
  longitude: number
): Promise<RealtimeWeatherResult> {
  const key = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const existing = inFlightRealtimeRequests.get(key);
  if (existing) {
    return existing;
  }

  const requestPromise = (async (): Promise<RealtimeWeatherResult> => {
    try {
      const response = await fetch('/api/weather/realtime', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ latitude, longitude }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          data && typeof data.error === 'string'
            ? data.error
            : `Server responded with status ${response.status}`;
        console.warn('Real-time weather unavailable:', errorMessage);
        return { weather: null, error: errorMessage };
      }

      return { weather: data as WeatherData };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to reach weather service.';
      console.warn('Real-time weather request failed:', message);
      return { weather: null, error: message };
    } finally {
      inFlightRealtimeRequests.delete(key);
    }
  })();

  inFlightRealtimeRequests.set(key, requestPromise);
  return requestPromise;
}

export async function getWeatherForecast(
  currentWeather: WeatherData
): Promise<DailyForecast[] | null> {
  const response = await fetch('/api/weather/forecast', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ currentWeather }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data && typeof data.error === 'string'
        ? data.error
        : 'Failed to generate weather forecast. The AI may be busy or an error occurred.';
    throw new Error(errorMessage);
  }

  if (data && Array.isArray(data.forecast)) {
    return data.forecast as DailyForecast[];
  }

  return null;
}
