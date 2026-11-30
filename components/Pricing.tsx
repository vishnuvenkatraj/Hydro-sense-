
import React from 'react';
import { PRICING_PACKAGES } from '../constants';
import type { PricePackage } from '../types';

const PricingCard: React.FC<{ pkg: PricePackage }> = ({ pkg }) => {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`border rounded-lg p-8 flex flex-col ${pkg.isPopular ? 'border-primary-dark scale-105 bg-white dark:bg-gray-700 shadow-2xl' : 'border-gray-300 dark:border-gray-600 bg-stone-50 dark:bg-gray-800 shadow-lg'}`}>
      {pkg.isPopular && (
        <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase self-center mb-4 -mt-12">Most Popular</span>
      )}
      <h3 className="text-2xl font-semibold text-center">{pkg.name}</h3>
      <p className="text-4xl font-bold text-center my-6">
        {pkg.price} <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/kit</span>
      </p>
      <ul className="space-y-3 mb-8">
        {pkg.features.map((feature, index) => (
          <li key={index} className="flex items-center">
            <svg className="w-5 h-5 text-primary mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <a href="#contact" onClick={(e) => handleScroll(e, '#contact')} className={`mt-auto text-center font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105 ${pkg.isPopular ? 'bg-primary hover:bg-primary-dark text-white' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500'}`}>
        Enquire Now
      </a>
    </div>
  );
};

const Pricing: React.FC = () => {
  return (
    <section id="pricing" className="py-20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Find the Perfect Plan</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">Choose the kit that's right for your garden.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-center">
          {PRICING_PACKAGES.map((pkg) => (
            <PricingCard key={pkg.name} pkg={pkg} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
