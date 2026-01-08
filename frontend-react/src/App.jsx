import React, { useState, useEffect } from 'react';
import LoginView from './components/login-view';
import TodoApp from './components/todo-app';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from "@/components/theme-provider"
// Actually I didn't add toaster component. I'll stick to basic alerts in components or add toaster later.

const GOOGLE_CLIENT_ID = "438084446610-40faao32fhqoksom05aldle2his39ngo.apps.googleusercontent.com"; // User instruction

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token and user in localStorage
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <div className="font-sans antialiased text-slate-900 dark:text-slate-50 min-h-screen bg-background">
          {user ? (
            <TodoApp user={user} onLogout={handleLogout} />
          ) : (
            <LoginView onLogin={handleLogin} />
          )}
        </div>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
