
import React from 'react';
import WeatherForecast from './WeatherForecast';
import type { WeatherData, GardenPlot, DailyForecast } from '../types';

interface DashboardProps {
    connectionStatus: 'connecting' | 'live' | 'disconnected';
    gardenPlots: GardenPlot[];
    weather: WeatherData | null;
    isFetchingWeather: boolean;
    locationError: string | null;
    aiSuggestion: string;
    waterSaved: number;
    carbonFootprintSaved: number;
    isPumpOn: boolean;
    onTogglePump: () => void;
    onGetForecast: () => void;
    isForecasting: boolean;
    forecast: DailyForecast[] | null;
    forecastError: string | null;
}

// --- Sub-components for Dashboard Widgets ---

const LiveDot: React.FC = () => (
    <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
    </span>
);

const DisconnectedDot: React.FC = () => (
    <span className="relative flex h-3 w-3">
        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
    </span>
);

const ConnectingSpinner: React.FC = () => (
     <svg className="animate-spin h-4 w-4 text-yellow-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
);

const ConnectionStatusIndicator: React.FC<{ status: 'connecting' | 'live' | 'disconnected' }> = ({ status }) => {
    const statusMap = {
        connecting: { text: 'Connecting...', color: 'text-yellow-600 dark:text-yellow-400', icon: <ConnectingSpinner /> },
        live: { text: 'Live Feed', color: 'text-green-600 dark:text-green-400', icon: <LiveDot /> },
        disconnected: { text: 'Disconnected', color: 'text-red-600 dark:text-red-400', icon: <DisconnectedDot /> }
    };
    const currentStatus = statusMap[status];

    return (
        <div className={`flex items-center space-x-2 p-2 rounded-full bg-stone-200/50 dark:bg-gray-900/50`}>
            {currentStatus.icon}
            <span className={`font-semibold text-sm ${currentStatus.color}`}>{currentStatus.text}</span>
        </div>
    );
};


const StatCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; }> = ({ icon, title, children }) => (
    <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-lg flex items-start space-x-4 h-full">
        <div className="flex-shrink-0 text-primary">{icon}</div>
        <div className="flex-grow flex flex-col">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</h4>
            <div className="text-gray-600 dark:text-gray-400 mt-1 flex-grow flex flex-col">{children}</div>
        </div>
    </div>
);

const PlotCard: React.FC<{ plot: GardenPlot }> = ({ plot }) => {
    const healthColor = plot.health > 80 ? 'text-green-500' : plot.health > 60 ? 'text-yellow-500' : 'text-red-500';
    const moistureColor = plot.moisture < 30 ? 'text-earth-DEFAULT' : plot.moisture < 60 ? 'text-primary' : 'text-blue-500';

    const renderHealthStatus = () => {
        if (plot.health > 90) return "Thriving";
        if (plot.health > 70) return "Healthy";
        if (plot.health > 50) return "Needs Attention";
        return "Critical";
    };

    return (
        <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-lg flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h4 className="font-bold text-lg">Plot {plot.id}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{plot.plantType}</p>
                </div>
                <div className={`text-right ${healthColor}`}>
                    <p className="font-bold text-lg">{plot.health.toFixed(0)}%</p>
                    <p className="text-xs font-semibold">{renderHealthStatus()}</p>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2.69l5.66 5.66a8 8 0 11-11.32 0L12 2.69z" /></svg>
                    <span>Moisture: <span className={`font-bold ${moistureColor}`}>{plot.moisture.toFixed(0)}%</span></span>
                </div>
                <div className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    <span>Sunlight: <span className="font-bold">{plot.sunlight.toFixed(0)}%</span></span>
                </div>
                 <div className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10m-6.657 1.657a8 8 0 0111.314 0S17 9 15 10" /></svg>
                    <span>Soil Temp: <span className="font-bold">{plot.soilTemp.toFixed(0)}°C</span></span>
                </div>
                <div className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547a2 2 0 00-.547 1.806l.477 2.387a6 6 0 00.517 3.86l.158.318a6 6 0 00.517 3.86l2.387.477a2 2 0 001.806-.547a2 2 0 00.547-1.806l-.477-2.387a6 6 0 00-.517-3.86l-.158-.318a6 6 0 00-.517-3.86l-2.387-.477a2 2 0 00-.547-1.806z" /></svg>
                    <span>pH: <span className="font-bold">{plot.ph.toFixed(1)}</span></span>
                </div>
            </div>
            {plot.isWatering && <div className="mt-2 text-center text-xs font-bold text-blue-500 animate-pulse">WATERING...</div>}
        </div>
    );
};

// --- Main Dashboard Component ---

const Dashboard: React.FC<DashboardProps> = ({ connectionStatus, gardenPlots, weather, isFetchingWeather, locationError, aiSuggestion, waterSaved, carbonFootprintSaved, isPumpOn, onTogglePump, onGetForecast, isForecasting, forecast, forecastError }) => {

    const averageMoisture = gardenPlots.length > 0
        ? gardenPlots.reduce((acc, plot) => acc + plot.moisture, 0) / gardenPlots.length
        : 0;

    return (
        <section id="dashboard" className="py-20 bg-stone-100 dark:bg-gray-800">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                        <h2 className="text-3xl md:text-4xl font-bold">AI + IoT Control Dashboard</h2>
                        <ConnectionStatusIndicator status={connectionStatus} />
                    </div>
                    <p className="text-lg text-gray-600 dark:text-gray-400 mt-4 max-w-3xl mx-auto">
                        A step towards climate-aware agriculture and water conservation.
                    </p>
                </div>

                {/* Overview Section */}
                <div className="max-w-2xl mx-auto mb-8">
                     <StatCard title="AI Intelligence Center" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}>
                        <div className="flex-grow">
                            <p className="mb-4 font-semibold text-gray-700 dark:text-gray-200">{aiSuggestion}</p>
                            <div className="border-t dark:border-gray-600 pt-4 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-2xl font-bold text-primary">{waterSaved.toFixed(1)} L</p>
                                    <p className="text-sm">Water Saved</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-primary">{carbonFootprintSaved.toFixed(1)} kg</p>
                                    <p className="text-sm">CO₂ Saved</p>
                                </div>
                            </div>
                        </div>
                         <div className="mt-auto">
                            {locationError && (
                                <p className="text-xs text-red-500 text-center mt-4">{locationError}</p>
                            )}
                            <button onClick={onGetForecast} disabled={isForecasting || isFetchingWeather || !weather} className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full transition-all duration-300 disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center">
                                {isForecasting ? 'Forecasting...' : isFetchingWeather ? 'Getting weather...' : 'Get AI Forecast'}
                            </button>
                        </div>
                    </StatCard>
                </div>
                
                 {/* AI Weather Forecast Display */}
                 {(isForecasting || forecast || forecastError) && (
                    <div className="mb-8">
                        <WeatherForecast
                            isForecasting={isForecasting}
                            forecast={forecast}
                            error={forecastError}
                        />
                    </div>
                )}

                {/* Individual Plot Monitoring */}
                <div className="mb-8">
                     <h3 className="text-2xl font-bold text-center mb-8">Individual Plot Monitoring</h3>
                     <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                         {gardenPlots.sort((a,b) => a.id - b.id).map(plot => (
                             <PlotCard key={plot.id} plot={plot} />
                         ))}
                     </div>
                </div>

                {/* System Controls */}
                <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-lg mt-8">
                    <h3 className="text-xl font-semibold mb-4">System Control</h3>
                     <div className="flex flex-col md:flex-row items-center justify-around text-center">
                        <div>
                            <p className="font-semibold">Avg. Moisture</p>
                            <p className="text-4xl font-bold text-primary">{averageMoisture.toFixed(0)}%</p>
                        </div>
                        <div className="my-6 md:my-0">
                            <p className="font-semibold">Pump Status</p>
                            <p className={`text-2xl font-bold ${isPumpOn ? 'text-blue-500' : 'text-gray-500'}`}>{isPumpOn ? 'Watering' : 'Idle'}</p>
                        </div>
                        <button
                            onClick={onTogglePump}
                            className={`font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 ${isPumpOn ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-primary hover:bg-primary-dark text-white'}`}
                        >
                            {isPumpOn ? 'Manual Stop' : 'Manual Start'}
                        </button>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default Dashboard;
