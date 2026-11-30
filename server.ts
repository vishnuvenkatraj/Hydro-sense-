import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import type { Request, Response } from 'express';
import type { WeatherData, DailyForecast } from './types.ts';

dotenv.config();
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const VALID_CONDITIONS: ReadonlySet<WeatherData['condition']> = new Set([
  'Sunny',
  'Cloudy',
  'Rainy',
  'Partly Cloudy',
  'Thunderstorm',
]);

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const realtimeWeatherCache = new Map<string, CacheEntry<WeatherData>>();
const realtimeWeatherInFlight = new Map<string, Promise<WeatherData>>();

const forecastCache = new Map<string, CacheEntry<DailyForecast[]>>();
const forecastInFlight = new Map<string, Promise<DailyForecast[]>>();

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    throw Object.assign(
      new Error('Gemini API key is not configured. Please check Settings > Secrets.'),
      { statusCode: 500 }
    );
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

function normalizeWeatherCondition(condition: string): WeatherData['condition'] {
  const lowerCaseCondition = condition.toLowerCase();
  if (lowerCaseCondition.includes('thunder')) return 'Thunderstorm';
  if (
    lowerCaseCondition.includes('rain') ||
    lowerCaseCondition.includes('drizzle') ||
    lowerCaseCondition.includes('shower')
  ) {
    return 'Rainy';
  }
  if (
    lowerCaseCondition.includes('partly cloudy') ||
    lowerCaseCondition.includes('scattered clouds')
  ) {
    return 'Partly Cloudy';
  }
  if (
    lowerCaseCondition.includes('cloud') ||
    lowerCaseCondition.includes('overcast') ||
    lowerCaseCondition.includes('fog') ||
    lowerCaseCondition.includes('mist')
  ) {
    return 'Cloudy';
  }
  if (lowerCaseCondition.includes('sun') || lowerCaseCondition.includes('clear')) {
    return 'Sunny';
  }

  return 'Sunny';
}

function extractStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const errObj = error as { status?: number; statusCode?: number; code?: number };
  if (typeof errObj.statusCode === 'number') return errObj.statusCode;
  if (typeof errObj.status === 'number') return errObj.status;
  if (typeof errObj.code === 'number') return errObj.code;
  return undefined;
}

function isQuotaExhaustedError(error: unknown): boolean {
  const message = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    message.includes('exceeded your current quota') ||
    message.includes('billing') ||
    message.includes('resource_exhausted')
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const status = extractStatusCode(error);
      const isRetryable =
        (status === 429 && !isQuotaExhaustedError(error)) ||
        (status !== undefined && status >= 500 && status < 600);
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 500 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function handleGeminiError(res: Response, error: unknown, context: string) {
  const status = extractStatusCode(error);
  const message = error instanceof Error ? error.message : String(error);

  if (
    (status === 500 && message.includes('GEMINI_API_KEY')) ||
    message.includes('Gemini API key')
  ) {
    console.warn(`[${context}] Gemini API key is not configured.`);
    return res.status(500).json({
      error: 'Gemini API key is not configured. Please check Settings > Secrets.',
    });
  }

  if (
    (status === 400 && message.includes('API_KEY_INVALID')) ||
    status === 403 ||
    message.includes('PERMISSION_DENIED')
  ) {
    console.warn(`[${context}] Gemini API key is invalid or unauthorized.`);
    return res.status(403).json({
      error: 'Gemini API key is invalid or unauthorized. Please verify your key in Settings > Secrets.',
    });
  }

  if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    if (isQuotaExhaustedError(error)) {
      console.warn(`[${context}] Gemini API quota exceeded.`);
      return res.status(429).json({
        error:
          'Gemini API quota exceeded. Please check your plan and billing details, or select a billing-enabled API key in Settings > Secrets.',
      });
    }
    console.warn(`[${context}] Gemini API rate limit reached.`);
    return res.status(429).json({
      error: 'AI service rate limit reached. Please try again in a moment.',
    });
  }

  if (status === 404 || message.includes('NOT_FOUND')) {
    console.warn(`[${context}] Configured Gemini model unavailable.`);
    return res.status(502).json({
      error: 'The configured AI model is unavailable.',
    });
  }

  if (status === 502) {
    console.warn(`[${context}] ${message}`);
    return res.status(502).json({ error: message });
  }

  console.error(`[${context}] Gemini error:`, message);
  return res.status(502).json({
    error: 'Failed to retrieve data from the AI service. Please try again.',
  });
}

async function fetchRealtimeWeatherFromGemini(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const ai = getAiClient();
  const searchPrompt = `What is the current weather at latitude ${latitude} and longitude ${longitude}?
Respond with only the data in this exact format, with no other text or markdown:
temp:XX.X,humidity:YY,rain:ZZ,condition:Brief description`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    })
  );

  const responseText = response.text?.trim();
  if (!responseText) {
    throw Object.assign(
      new Error('Received an empty weather report from the AI model.'),
      { statusCode: 502 }
    );
  }

  const match = responseText.match(
    /temp:([\d.-]+),humidity:(\d+),rain:(\d+),condition:(.+)/i
  );

  if (match) {
    const [, tempStr, humidityStr, rainStr, condition] = match;
    const temperature = parseFloat(tempStr);
    const humidity = parseInt(humidityStr, 10);
    const chanceOfRain = parseInt(rainStr, 10);

    if (
      Number.isFinite(temperature) &&
      Number.isFinite(humidity) &&
      Number.isFinite(chanceOfRain) &&
      condition.trim().length > 0
    ) {
      return {
        temperature,
        humidity: Math.max(0, Math.min(100, humidity)),
        chanceOfRain: Math.max(0, Math.min(100, chanceOfRain)),
        condition: normalizeWeatherCondition(condition.trim()),
      };
    }
  }

  throw Object.assign(
    new Error('Unable to parse real-time weather response from the AI model.'),
    { statusCode: 502 }
  );
}

async function fetchForecastFromGemini(
  currentWeather: WeatherData
): Promise<DailyForecast[]> {
  const ai = getAiClient();
  const today = new Date();
  const todayString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const prompt = `Today is ${todayString}. Based on the current weather conditions (Temperature: ${currentWeather.temperature}°C, Humidity: ${currentWeather.humidity}%, Chance of Rain: ${currentWeather.chanceOfRain}%, Condition: ${currentWeather.condition}), generate a realistic 3-day weather forecast starting from tomorrow.
Each day's condition must be one of: 'Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy', 'Thunderstorm'.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: "Day of the week, e.g. 'Monday'" },
                  date: { type: Type.STRING, description: "Month and day, e.g. 'July 29'" },
                  condition: {
                    type: Type.STRING,
                    description: "One of: 'Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy', 'Thunderstorm'",
                  },
                  highTemp: { type: Type.NUMBER, description: 'High temperature in Celsius' },
                  lowTemp: { type: Type.NUMBER, description: 'Low temperature in Celsius' },
                  summary: { type: Type.STRING, description: 'A brief one-sentence summary' },
                },
                required: ['day', 'date', 'condition', 'highTemp', 'lowTemp', 'summary'],
              },
            },
          },
          required: ['forecast'],
        },
      },
    })
  );

  const jsonString = response.text?.trim();
  if (!jsonString) {
    throw Object.assign(
      new Error('Received an empty forecast response from the AI model.'),
      { statusCode: 502 }
    );
  }

  const parsedJson = JSON.parse(jsonString) as
    | DailyForecast[]
    | { forecast?: DailyForecast[] };
  const forecastArray = Array.isArray(parsedJson)
    ? parsedJson
    : parsedJson?.forecast;

  if (
    Array.isArray(forecastArray) &&
    forecastArray.length > 0 &&
    'day' in forecastArray[0] &&
    'date' in forecastArray[0] &&
    'highTemp' in forecastArray[0]
  ) {
    return forecastArray.map((day) => ({
      day: String(day.day),
      date: String(day.date),
      condition: normalizeWeatherCondition(String(day.condition ?? '')),
      highTemp: Number(day.highTemp),
      lowTemp: Number(day.lowTemp),
      summary: String(day.summary ?? ''),
    }));
  }

  throw Object.assign(
    new Error('Invalid or empty forecast data structure received from AI.'),
    { statusCode: 502 }
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/weather/realtime', async (req: Request, res: Response) => {
    const { latitude, longitude } = req.body ?? {};

    if (
      typeof latitude !== 'number' ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      typeof longitude !== 'number' ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({ error: 'Invalid latitude or longitude.' });
    }

    const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
    const now = Date.now();
    const cached = realtimeWeatherCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return res.json(cached.value);
    }

    try {
      let pending = realtimeWeatherInFlight.get(cacheKey);
      if (!pending) {
        pending = fetchRealtimeWeatherFromGemini(latitude, longitude).finally(() => {
          realtimeWeatherInFlight.delete(cacheKey);
        });
        realtimeWeatherInFlight.set(cacheKey, pending);
      }

      const weatherData = await pending;
      realtimeWeatherCache.set(cacheKey, {
        value: weatherData,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return res.json(weatherData);
    } catch (error) {
      return handleGeminiError(res, error, 'realtime-weather');
    }
  });

  app.post('/api/weather/forecast', async (req: Request, res: Response) => {
    const currentWeather = req.body?.currentWeather as Partial<WeatherData> | undefined;

    if (
      !currentWeather ||
      typeof currentWeather !== 'object' ||
      typeof currentWeather.temperature !== 'number' ||
      !Number.isFinite(currentWeather.temperature) ||
      currentWeather.temperature < -100 ||
      currentWeather.temperature > 100 ||
      typeof currentWeather.humidity !== 'number' ||
      !Number.isFinite(currentWeather.humidity) ||
      currentWeather.humidity < 0 ||
      currentWeather.humidity > 100 ||
      typeof currentWeather.chanceOfRain !== 'number' ||
      !Number.isFinite(currentWeather.chanceOfRain) ||
      currentWeather.chanceOfRain < 0 ||
      currentWeather.chanceOfRain > 100 ||
      typeof currentWeather.condition !== 'string' ||
      !VALID_CONDITIONS.has(currentWeather.condition as WeatherData['condition'])
    ) {
      return res.status(400).json({ error: 'Invalid currentWeather payload.' });
    }

    const validatedWeather: WeatherData = {
      temperature: currentWeather.temperature,
      humidity: currentWeather.humidity,
      chanceOfRain: currentWeather.chanceOfRain,
      condition: currentWeather.condition as WeatherData['condition'],
    };

    const cacheKey = `${validatedWeather.condition}:${Math.round(validatedWeather.temperature)}:${Math.round(validatedWeather.humidity)}:${Math.round(validatedWeather.chanceOfRain)}`;
    const now = Date.now();
    const cached = forecastCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return res.json({ forecast: cached.value });
    }

    try {
      let pending = forecastInFlight.get(cacheKey);
      if (!pending) {
        pending = fetchForecastFromGemini(validatedWeather).finally(() => {
          forecastInFlight.delete(cacheKey);
        });
        forecastInFlight.set(cacheKey, pending);
      }

      const normalizedForecast = await pending;
      forecastCache.set(cacheKey, {
        value: normalizedForecast,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return res.json({ forecast: normalizedForecast });
    } catch (error) {
      return handleGeminiError(res, error, 'weather-forecast');
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
