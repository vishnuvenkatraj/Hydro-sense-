

import React from 'react';

const Hero: React.FC = () => {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    document.querySelector(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative h-screen flex items-center justify-center text-center text-white">
      <div
        className="absolute top-0 left-0 w-full h-full bg-cover bg-center"
        style={{ backgroundImage: `url('https://images.pexels.com/photos/807598/pexels-photo-807598.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')` }}
      />
      <div className="absolute top-0 left-0 w-full h-full bg-black opacity-50" />
      <div className="relative z-10 p-6">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
          Automatic Soil Watering System
        </h1>
        <p className="text-lg md:text-2xl mb-8 max-w-3xl mx-auto">
          Save water, keep your plants healthy, and automate your garden.
        </p>
        <div className="flex justify-center space-x-4">
          <a
            href="#about"
            onClick={(e) => handleScroll(e, '#about')}
            className="bg-primary hover:bg-primary-dark text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105"
          >
            Learn More
          </a>
          <a
            href="#pricing"
            onClick={(e) => handleScroll(e, '#pricing')}
            className="bg-white/30 hover:bg-white/50 text-white font-bold py-3 px-8 rounded-full backdrop-blur-sm transition-transform transform hover:scale-105"
          >
            Get Started
          </a>
        </div>
      </div>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
        <svg className="w-8 h-8 text-white animate-bounce-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
    </section>
  );
};

export default Hero;