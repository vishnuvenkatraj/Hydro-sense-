import React from 'react';

const About: React.FC = () => {
  return (
    <section id="about" className="py-20 bg-stone-100 dark:bg-gray-800">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Smart Irrigation for Healthy Plants</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mt-4 max-w-2xl mx-auto">
            Our system takes the guesswork out of watering, ensuring your plants thrive by receiving the perfect amount of moisture.
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <h3 className="text-2xl font-semibold mb-4 text-primary">Why Automatic Watering?</h3>
            <p className="mb-4">
              Consistent and accurate watering is crucial for plant health. Overwatering can lead to root rot, while underwatering causes stress and wilting. Our system automates this delicate balance.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Save Water:</strong> Reduce waste by delivering water directly to the roots, only when needed.</span>
              </li>
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Save Time:</strong> Free yourself from daily watering chores and enjoy a lush garden with less effort.</span>
              </li>
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Healthier Plants:</strong> Prevent common issues caused by improper watering, leading to more vibrant and robust plants.</span>
              </li>
            </ul>
          </div>
          <div className="md:w-1/2 p-8 bg-white dark:bg-gray-700 rounded-lg shadow-lg">
            <img src="https://images.pexels.com/photos/1903965/pexels-photo-1903965.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="A vibrant, healthy plant with perfectly moist soil" className="rounded-lg object-cover w-full h-full" />
            <p className="text-center mt-4 text-sm text-gray-500 dark:text-gray-400">The result of consistent, automated care: a thriving, healthy plant.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const Checkmark = () => (
  <svg className="w-6 h-6 text-primary flex-shrink-0 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
  </svg>
);

export default About;