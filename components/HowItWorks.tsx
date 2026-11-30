import React from 'react';

const StepIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-center justify-center h-20 w-20 rounded-full bg-primary/10 text-primary mb-6 mx-auto">
        {children}
    </div>
);

const AnimatedWorkflow: React.FC = () => {
    const items = [
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10m-6.657 1.657a8 8 0 0111.314 0S17 9 15 10" /></svg>,
            label: 'Sense'
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
            label: 'Analyze'
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2.69l5.66 5.66a8 8 0 11-11.32 0L12 2.69z" /></svg>,
            label: 'Act'
        }
    ];
    return (
        <div className="mt-16 flex items-center justify-center space-x-4 md:space-x-8">
            {items.map((item, index) => (
                <React.Fragment key={item.label}>
                    <div className="text-center">
                        <div className="flex items-center justify-center h-24 w-24 rounded-full bg-primary/10 text-primary mb-4 mx-auto animate-pulse">
                            {item.icon}
                        </div>
                        <span className="font-semibold">{item.label}</span>
                    </div>
                    {index < items.length - 1 && (
                         <div className="text-primary dark:text-primary-light">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 animate-fade-in-out" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </div>
                    )}
                </React.Fragment>
            ))}
             {/* FIX: Removed non-standard `jsx` prop from the `<style>` tag to fix TypeScript error. This is not a Next.js project. */}
             <style>{`
                @keyframes fade-in-out {
                    0%, 100% { opacity: 0.3; }
                    50% { opacity: 1; }
                }
                .animate-fade-in-out {
                    animation: fade-in-out 2s infinite;
                }
            `}</style>
        </div>
    );
};


const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: (
        <StepIcon>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
        </StepIcon>
      ),
      title: '1. Soil Moisture Detection',
      description: 'High-precision sensors embedded in the soil constantly monitor moisture levels and transmit data in real-time.',
    },
    {
      icon: (
        <StepIcon>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
        </StepIcon>
      ),
      title: '2. AI Prediction & Scheduling',
      description: 'Our AI analyzes real-time sensor data and weather forecasts to predict the best time to water, conserving resources.',
    },
    {
      icon: (
        <StepIcon>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.69l5.66 5.66a8 8 0 11-11.32 0L12 2.69z" />
            </svg>
        </StepIcon>
      ),
      title: '3. Automatic Watering',
      description: 'Water is delivered efficiently through the drip system until the soil reaches its optimal moisture level, then shuts off.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold">How It Works</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-4 max-w-2xl mx-auto">
                Our system works in three easy-to-understand steps to keep your garden perfectly hydrated.
            </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 text-center">
            {steps.map((step, index) => (
                <div key={index} className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                    {step.icon}
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{step.description}</p>
                </div>
            ))}
        </div>
        <AnimatedWorkflow />
      </div>
    </section>
  );
};

export default HowItWorks;