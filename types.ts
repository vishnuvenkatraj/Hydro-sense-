// FIX: Import React to provide types like React.ReactNode
import React from 'react';

export interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface PricePackage {
  name: string;
  price: string;
  features: string[];
  isPopular: boolean;
}

export interface Testimonial {
  avatarUrl: string;
  name: string;
  title: string;
  rating: number;
  quote: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface MoistureData {
  time: string;
  level: number;
}

export interface WaterUsageData {
  day: string;
  liters: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  chanceOfRain: number;
  condition: 'Sunny' | 'Cloudy' | 'Rainy' | 'Partly Cloudy' | 'Thunderstorm';
}

export interface DailyForecast {
    day: string;
    date: string;
    condition: 'Sunny' | 'Cloudy' | 'Rainy' | 'Partly Cloudy' | 'Thunderstorm';
    highTemp: number;
    lowTemp: number;
    summary: string;
}

export interface GardenPlot {
  id: number;
  plantType: 'Vegetable' | 'Flower' | 'Herb' | 'Succulent';
  moisture: number; // %
  sunlight: number; // %
  soilTemp: number; // Celsius
  ph: number; // 0-14 scale
  isWatering: boolean;
  growthFactor: number; // multiplier
  health: number; // 0-100%
}