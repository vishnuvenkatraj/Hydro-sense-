

import React from 'react';

const Gallery: React.FC = () => {
  const images = [
    { src: 'https://images.pexels.com/photos/289354/pexels-photo-289354.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=2', caption: 'Precise drip irrigation at the root' },
    { src: 'https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=2', caption: 'Lush results in a thriving vegetable garden' },
    { src: 'https://images.pexels.com/photos/2249964/pexels-photo-2249964.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=2', caption: 'Ideal for automated greenhouses' },
    { src: 'https://images.pexels.com/photos/1671649/pexels-photo-1671649.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=2', caption: 'Perfect for indoor herb gardens' },
   
  ];

  return (
    <section id="gallery" className="py-20 bg-stone-100 dark:bg-gray-800">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">See It in Action</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">Explore how our system transforms gardens of all sizes.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image, index) => (
            <div key={index} className="group relative overflow-hidden rounded-lg shadow-lg">
              <img src={image.src} alt={image.caption} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-end">
                <p className="text-white p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {image.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;