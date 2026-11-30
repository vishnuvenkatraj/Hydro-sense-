
import React, { useState } from 'react';

const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would handle form submission here.
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-20 bg-stone-100 dark:bg-gray-800">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Get in Touch</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">We'd love to hear from you. Send us a message!</p>
        </div>
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-700 p-8 rounded-lg shadow-xl">
          {submitted ? (
            <div className="text-center py-12">
                <h3 className="text-2xl font-semibold text-primary mb-4">Thank You!</h3>
                <p>Your message has been sent. We will get back to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
                  <input type="text" id="name" required className="w-full px-4 py-2 bg-stone-50 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" id="email" required className="w-full px-4 py-2 bg-stone-50 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-primary focus:border-primary" />
                </div>
              </div>
              <div className="mb-6">
                <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone (Optional)</label>
                <input type="tel" id="phone" className="w-full px-4 py-2 bg-stone-50 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-primary focus:border-primary" />
              </div>
              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
                <textarea id="message" rows={5} required className="w-full px-4 py-2 bg-stone-50 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-primary focus:border-primary"></textarea>
              </div>
              <div className="text-center">
                <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-3 px-12 rounded-full transition-transform transform hover:scale-105">
                  Submit
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Contact;
