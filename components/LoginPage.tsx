import React from 'react';

interface LoginPageProps {
  onLogin: () => void;
}

const MagicWandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104l-1.275 1.275a3.75 3.75 0 000 5.304l7.538 7.538a3.75 3.75 0 005.304 0l1.275-1.275M9.75 3.104L6.375 6.48m3.375-3.376L13.125 6.48m-3.375-3.376l3.375 3.376" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25l1.5 1.5m1.5-1.5L3 8.25zm1.5 9l1.5 1.5m-1.5-1.5L4.5 18.75zm6-1.5l1.5 1.5m-1.5-1.5l-1.5 1.5m6-1.5l1.5 1.5m-1.5-1.5l-1.5 1.5M18 3l1.5 1.5m-1.5-1.5L18 4.5" />
    </svg>
);


const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-[#111827] to-[#0c121e] p-4 text-white">
      <div className="w-full max-w-lg text-center">
        <div className="inline-block p-4 bg-gray-800/50 rounded-full mb-6 border border-gray-700">
            <MagicWandIcon className="h-16 w-16 text-cyan-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
          Welcome to Divine Images
        </h1>
        <p className="mt-4 max-w-md mx-auto text-lg text-gray-400">
          Our AI-powered tool intelligently restores, sharpens, and edits your precious memories. Sign in to begin the magic.
        </p>

        <form className="mt-10 max-w-sm mx-auto" onSubmit={handleSubmit}>
          <div className="space-y-4">
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-gray-700 bg-gray-800/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:z-10 sm:text-sm rounded-md"
                placeholder="Email address (e.g., user@example.com)"
                defaultValue="user@example.com"
              />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-gray-700 bg-gray-800/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:z-10 sm:text-sm rounded-md"
                placeholder="Password"
                defaultValue="password"
              />
          </div>

          <div className="mt-6">
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-all duration-300 shadow-lg shadow-cyan-600/20 hover:shadow-cyan-600/40"
            >
              Sign In & Start Creating
            </button>
          </div>
           <p className="mt-6 text-xs text-center text-gray-600">This is a demo. Any email and password will work.</p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;