

import React from 'react';
import type { Feature, PricePackage, Testimonial, FAQItem, GardenPlot } from './types';

export const INITIAL_PLOTS: GardenPlot[] = [
    { id: 1, plantType: 'Vegetable', moisture: 65, sunlight: 75, soilTemp: 22, ph: 6.5, isWatering: false, growthFactor: 1.05, health: 95 },
    { id: 2, plantType: 'Flower', moisture: 55, sunlight: 80, soilTemp: 21, ph: 6.2, isWatering: false, growthFactor: 1.0, health: 90 },
    { id: 3, plantType: 'Herb', moisture: 35, sunlight: 60, soilTemp: 23, ph: 7.0, isWatering: false, growthFactor: 0.95, health: 80 },
    { id: 4, plantType: 'Succulent', moisture: 30, sunlight: 90, soilTemp: 25, ph: 6.0, isWatering: false, growthFactor: 1.1, health: 98 },
];

export const NAV_LINKS = [
  { name: 'Our Mission', href: '#mission' },
  { name: 'About', href: '#about' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'Features', href: '#features' },
  { name: 'Demo', href: '#demo' },
  { name: 'Dashboard', href: '#dashboard' },
  { name: '3D Demo', href: '#3d-demo' },
  { name: 'Pricing', href: '#pricing' },
  { name: 'Contact', href: '#contact' },
];

export const FEATURES: Feature[] = [
  {
    icon: <SmartSensorIcon />,
    title: 'Smart Moisture Detection',
    description: 'Our advanced sensors continuously monitor soil moisture, ensuring your plants get water exactly when they need it.',
  },
  {
    icon: <WaterSavingIcon />,
    title: 'Water-Saving Technology',
    description: 'By providing precise amounts of water, our system prevents waste and can reduce your water consumption by up to 70%.',
  },
  {
    icon: <EasySetupIcon />,
    title: 'Easy Setup & Maintenance',
    description: 'Get up and running in minutes. The system is designed for easy installation and requires minimal maintenance.',
  },
  {
    icon: <TwentyFourSevenIcon />,
    title: 'Works 24/7 Unsupervised',
    description: 'Whether you\'re at home or on vacation, our system works around the clock to keep your plants perfectly watered.',
  },
  {
    icon: <EnergyEfficientIcon />,
    title: 'Energy Efficient',
    description: 'Low power consumption means you can care for your plants and the planet without a noticeable impact on your energy bill.',
  },
  {
    icon: <CompatibilityIcon />,
    title: 'Wide Compatibility',
    description: 'Perfect for a variety of indoor and outdoor plants, from small pots and herbs to large garden beds.',
  },
   {
    icon: <CloudIcon />,
    title: 'Cloud-Ready & Scalable',
    description: 'Integrates with major IoT platforms for large-scale deployments, from home gardens to commercial farms.',
  },
];

export const PLANT_SETTINGS = {
  'Vegetable': {
    optimalMoisture: [50, 70],
    optimalPh: [6.0, 7.0],
  },
  'Flower': {
    optimalMoisture: [45, 65],
    optimalPh: [6.0, 6.5],
  },
  'Herb': {
    optimalMoisture: [40, 60],
    optimalPh: [6.5, 7.5],
  },
  'Succulent': {
    optimalMoisture: [20, 40], // They like it dry
    optimalPh: [5.5, 6.5],
  }
};

export const PRICING_PACKAGES: PricePackage[] = [
  {
    name: 'Basic Kit',
    price: '$49',
    features: ['1 Smart Sensor', '1 Water Pump', '5m Tubing', 'Supports up to 5 plants', 'Email Support'],
    isPopular: false,
  },
  {
    name: 'Advanced Kit',
    price: '$99',
    features: ['3 Smart Sensors', '1 High-Flow Pump', '15m Tubing', 'Supports up to 15 plants', 'Priority Email Support', 'Mobile App Access'],
    isPopular: true,
  },
  {
    name: 'Pro Gardener Kit',
    price: '$179',
    features: ['6 Smart Sensors', '2 High-Flow Pumps', '30m Tubing', 'Supports up to 30 plants', '24/7 Phone Support', 'Advanced Analytics'],
    isPopular: false,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    avatarUrl: 'https://images.pexels.com/photos/736230/pexels-photo-736230.jpeg?auto=compress&cs=tinysrgb&w=256&h=256&q=80',
    name: 'Sarah L.',
    title: 'Home Gardener',
    rating: 5,
    quote: 'This system is a game-changer! My plants have never looked healthier, and I love not having to worry about watering them while I\'m away. Setup was a breeze!',
  },
  {
    avatarUrl: 'https://images.pexels.com/photos/2518995/pexels-photo-2518995.jpeg?auto=compress&cs=tinysrgb&w=256&h=256&q=80',
    name: 'David Chen',
    title: 'Urban Farmer',
    rating: 5,
    quote: 'The water savings are incredible. It\'s an essential tool for my rooftop garden. The data visualization helps me understand my plants\' needs better than ever before.',
  },
  {
    avatarUrl: 'https://images.pexels.com/photos/1084188/pexels-photo-1084188.jpeg?auto=compress&cs=tinysrgb&w=256&h=256&q=80',
    name: 'Maria Garcia',
    title: 'Office Plant Enthusiast',
    rating: 4,
    quote: 'Keeps all our office plants alive without anyone having to remember a watering schedule. It\'s reliable and completely silent. A must-have for any office.',
  },
];

export const FAQ_ITEMS: FAQItem[] = [
    {
        question: 'How difficult is the system to install?',
        answer: 'Our system is designed for easy, tool-free installation. Most users can set it up in under 15 minutes. Just place the sensor, connect the pump to your water source, and run the tubing to your plants!'
    },
    {
        question: 'Is the system suitable for outdoor use?',
        answer: 'Yes! The components are weather-resistant and designed to work perfectly in both indoor and outdoor environments, including garden beds, patios, and greenhouses.'
    },
    {
        question: 'How is the system powered?',
        answer: 'The system is powered by a low-voltage adapter that plugs into a standard wall outlet. We also offer a solar-powered version for off-grid applications.'
    },
    {
        question: 'Can I customize the watering schedule?',
        answer: 'The system is fully automatic based on soil moisture. For more control, our Advanced and Pro kits come with a mobile app that allows you to set custom thresholds and monitor your garden remotely.'
    }
];


// SVG Icons
function SmartSensorIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6a2 2 0 100-4 2 2 0 000 4zm0 14a2 2 0 100-4 2 2 0 000 4zm6-8a2 2 0 100-4 2 2 0 000 4zm-12 0a2 2 0 100-4 2 2 0 000 4z" />
    </svg>
  );
}

function WaterSavingIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547a2 2 0 00-.547 1.806l.477 2.387a6 6 0 00.517 3.86l.158.318a6 6 0 00.517 3.86l2.387.477a2 2 0 001.806-.547a2 2 0 00.547-1.806l-.477-2.387a6 6 0 00-.517-3.86l-.158-.318a6 6 0 00-.517-3.86l-2.387-.477a2 2 0 00-.547-1.806 2 2 0 00-1.806.547M16 4.002c0-1.105-1.12-2-2.5-2S11 2.897 11 4.002c0 1.104 1.12 2 2.5 2s2.5-.896 2.5-2.002zM7 10.002c0-1.105-1.12-2-2.5-2s-2.5.897-2.5 2.002c0 1.104 1.12 2 2.5 2s2.5-.896 2.5-2.002z" />
    </svg>
  );
}

function EasySetupIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function TwentyFourSevenIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function EnergyEfficientIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function CompatibilityIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
    </svg>
  );
}

function CloudIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
    );
}