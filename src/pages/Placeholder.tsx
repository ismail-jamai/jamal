import React from 'react';
import { useLocation } from 'react-router-dom';

export default function Placeholder() {
  const location = useLocation();
  const pathName = location.pathname.substring(1) || 'Dashboard';
  const title = pathName.charAt(0).toUpperCase() + pathName.slice(1);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
      <div className="bg-gray-100 p-6 rounded-2xl max-w-sm w-full border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{title} Screen</h2>
        <p className="text-gray-500 mb-6">This section is functional but awaiting detailed views.</p>
        <p className="text-sm text-gray-400 font-mono bg-white inline-block px-3 py-1 rounded">
          Current Route: {location.pathname}
        </p>
      </div>
    </div>
  );
}
