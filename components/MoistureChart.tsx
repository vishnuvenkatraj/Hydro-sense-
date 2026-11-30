
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MoistureData } from '../types';

const generateData = (): MoistureData[] => {
    const data: MoistureData[] = [];
    for (let i = 10; i >= 0; i--) {
        const time = new Date();
        time.setMinutes(time.getMinutes() - i * 5);
        data.push({
            time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            level: Math.floor(Math.random() * (75 - 45 + 1)) + 45,
        });
    }
    return data;
};

const MoistureChart: React.FC = () => {
    const [data, setData] = useState<MoistureData[]>(generateData());

    useEffect(() => {
        const interval = setInterval(() => {
            setData(prevData => {
                const newData = [...prevData.slice(1)];
                const time = new Date();
                newData.push({
                    time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    level: Math.floor(Math.random() * (75 - 45 + 1)) + 45,
                });
                return newData;
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section id="demo" className="py-20">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold">Live Sensor Data Visualization</h2>
                    <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">Watch your garden's moisture levels in real-time (demo data).</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl">
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart
                            data={data}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                            <XAxis dataKey="time" />
                            <YAxis label={{ value: 'Moisture Level (%)', angle: -90, position: 'insideLeft' }} domain={[0, 100]} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(31, 41, 55, 0.8)', // gray-800 with opacity
                                    borderColor: '#4ade80', // primary-light
                                }}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="level"
                                name="Soil Moisture"
                                stroke="#22c55e" // primary
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </section>
    );
};

export default MoistureChart;
