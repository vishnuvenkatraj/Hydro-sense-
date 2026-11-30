import React from 'react';

const MissionAlignment: React.FC = () => {
  return (
    <section id="mission" className="py-20 bg-white dark:bg-gray-800">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center gap-12">
           <div className="md:w-1/2 p-4">
            <img 
              src="https://images.pexels.com/photos/416485/pexels-photo-416485.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
              alt="Solar panels in a green field, symbolizing the fusion of sustainable energy and agriculture." 
              className="rounded-lg shadow-2xl" 
            />
          </div>
          <div className="md:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Aligned with National Climate Goals
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
              Our mission is to empower individuals and communities with smart technology that contributes to a more sustainable future.
            </p>
            <p className="mb-4">
              By integrating predictive AI with real-time sensor data, AquaGrowth directly supports key objectives of climate-aware agriculture. We're not just building a product; we're creating a tool for environmental stewardship.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Water Conservation:</strong> Actively reduces water waste by leveraging weather forecasts, a crucial step in managing precious water resources.</span>
              </li>
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Sustainable Agriculture:</strong> Promotes efficient resource use, helping create more resilient and productive gardens in the face of changing climate patterns.</span>
              </li>
              <li className="flex items-start">
                <Checkmark />
                <span><strong className="font-semibold">Data-Driven Decisions:</strong> Aligns with the goal of using predictive modeling for better environmental and agricultural planning.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

const Checkmark = () => (
  <svg className="w-6 h-6 text-primary flex-shrink-0 mr-2 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
  </svg>
);

export default MissionAlignment;