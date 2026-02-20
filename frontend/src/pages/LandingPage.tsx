// src/pages/LandingPage.tsx
import { useNavigate } from 'react-router-dom';

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <section className="text-center px-4">
        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6">
          Find Your <span className="text-blue-600">Ikigai</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          A scalable Vite architecture utilizing TypeScript and TailwindCSS for high-performance development.
        </p>
        <div className="flex justify-center space-x-4">
          <button 
            onClick={() => navigate('/ers')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition shadow-lg"
          >
            All ERs
          </button>
          <button className="bg-white text-blue-600 border border-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition">
            FSA view
          </button>
        </div>
      </section>
    </div>
  );
};
