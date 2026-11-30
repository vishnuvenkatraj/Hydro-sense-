
import React from 'react';

const Footer: React.FC = () => {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-gray-800 dark:bg-black text-gray-300">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">AquaGrowth</h3>
            <p className="text-gray-400">Smart irrigation for a greener world. We help you save water and grow healthier plants with innovative automation technology.</p>
            <div className="flex space-x-4 mt-4">
              <SocialIcon href="#" iconPath="M22.675 0h-21.35C.59 0 0 .59 0 1.325v21.35C0 23.41.59 24 1.325 24H12.82v-9.29H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.735 0 1.325-.59 1.325-1.325V1.325C24 .59 23.41 0 22.675 0z" />
              <SocialIcon href="#" iconPath="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm1.886 11.238c.02.164.03.322.03.466 0 4.74-3.614 10.2-10.2 10.2-2.028 0-3.91-.593-5.5-1.614.28.033.56.05.84.05.167 0 3.32-.56 4.62-1.59-1.56-.03-2.88-1.06-3.34-2.47.21.04.43.06.65.06.32 0 .63-.04.92-.12-1.63-.33-2.85-1.77-2.85-3.55 0-.01 0-.03 0-.04.48.26.03.42.59.45-1.56-1.04-2.04-3.55-1.22-4.86.17.21 3.55 4.36 6.68 6.81-.06-.27-.09-.55-.09-.84 0-2.04 1.66-3.7 3.7-3.7 1.07 0 2.03.45 2.7 1.18.84-.16 1.63-.47 2.33-.89-.28.87-.87 1.6-1.64 2.06.75-.09 1.47-.29 2.14-.59-.5.74-1.13 1.38-1.87 1.9z" />
              <SocialIcon href="#" iconPath="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 16H8v-8h2v8zm-1-9c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm8 9h-2v-4c0-.55-.45-1-1-1s-1 .45-1 1v4h-2v-8h2v1c.55-.55 1.45-1 2-1s2 1.12 2 2.5V18z" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#about" onClick={(e) => handleScroll(e, '#about')} className="hover:text-primary transition-colors">About</a></li>
              <li><a href="#features" onClick={(e) => handleScroll(e, '#features')} className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#pricing" onClick={(e) => handleScroll(e, '#pricing')} className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#contact" onClick={(e) => handleScroll(e, '#contact')} className="hover:text-primary transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Newsletter</h3>
            <p className="text-gray-400 mb-4">Stay updated with our latest news and offers.</p>
            <form>
              <div className="flex">
                <input type="email" placeholder="Enter your email" className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary" />
                <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-r-md">Subscribe</button>
              </div>
            </form>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-700 pt-6 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} AquaGrowth. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon: React.FC<{ href: string, iconPath: string }> = ({ href, iconPath }) => (
    <a href={href} className="text-gray-400 hover:text-primary transition-colors">
        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
            <path d={iconPath}></path>
        </svg>
    </a>
);


export default Footer;
