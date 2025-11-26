
import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import EditorPage from './components/EditorPage';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      {isLoggedIn ? <EditorPage /> : <LoginPage onLogin={handleLogin} />}
    </div>
  );
};

export default App;
