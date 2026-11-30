import React from 'react';
import type { DailyForecast } from '../types';

interface WeatherForecastProps {
    isForecasting: boolean;
    forecast: DailyForecast[] | null;
    error: string | null;
}

const WeatherIcon: React.FC<{ condition: DailyForecast['condition'], className?: string }> = ({ condition, className = 'w-12 h-12' }) => {
    const iconProps = {
        className: `text-blue-400 ${className}`,
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        strokeWidth: 1.5
    };

    let path;
    switch (condition) {
        case 'Sunny':
            path = <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />;
            break;
        case 'Partly Cloudy':
        case 'Cloudy':
            path = <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.5 4.5 0 002.25 15z" />;
            break;
        case 'Rainy':
            path = <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />;
            break;
        case 'Thunderstorm':
            path = <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.5 4.5 0 002.25 15zm13.5-1.5L12 21m0 0l-3.75-7.5M12 21V10.5" />;
            break;
        default:
            path = null;
    }

    return <svg {...iconProps}>{path}</svg>;
};

const ForecastSkeleton: React.FC = () => (
    <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">AI Weather Forecast</h3>
        <div className="grid md:grid-cols-3 gap-6 animate-pulse">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-200 dark:bg-gray-600 p-4 rounded-lg flex flex-col items-center">
                    <div className="h-6 w-24 bg-gray-300 dark:bg-gray-500 rounded mb-4"></div>
                    <div className="h-12 w-12 bg-gray-300 dark:bg-gray-500 rounded-full mb-4"></div>
                    <div className="h-5 w-20 bg-gray-300 dark:bg-gray-500 rounded mb-2"></div>
                    <div className="h-4 w-full bg-gray-300 dark:bg-gray-500 rounded"></div>
                    <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-500 rounded mt-1"></div>
                </div>
            ))}
        </div>
    </div>
);


const WeatherForecast: React.FC<WeatherForecastProps> = ({ isForecasting, forecast, error }) => {
    if (isForecasting) {
        return <ForecastSkeleton />;
    }

    if (error) {
        return (
            <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 text-red-700 dark:text-red-200 p-4 rounded-lg shadow-lg" role="alert">
                <p className="font-bold">Error</p>
                <p>{error}</p>
            </div>
        );
    }

    if (!forecast) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">AI Weather Forecast</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {forecast.map(day => (
                    <div key={day.day + day.date} className="bg-stone-50 dark:bg-gray-600 p-4 rounded-lg flex flex-col items-center text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                        <h4 className="text-lg font-bold text-gray-800 dark:text-white">{day.day}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{day.date}</p>
                        <div className="my-2">
                            <WeatherIcon condition={day.condition} />
                        </div>
                        <p className="font-semibold text-gray-700 dark:text-gray-200">{day.condition}</p>
                        <p className="text-2xl font-bold my-2 text-gray-800 dark:text-white">
                           {day.highTemp}°<span className="text-gray-400 dark:text-gray-400"> / {day.lowTemp}°</span>
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{day.summary}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WeatherForecast;