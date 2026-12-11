import { useState } from 'react';
import LoginPage from '@/pages/Login/LoginPage';
import HomePage from '@/pages/Home/HomePage';

const USER_KEY = 'banksync.user';

export default function App() {
  const [user, setUser] = useState<string | null>(() => localStorage.getItem(USER_KEY));

  if (!user) {
    return (
      <LoginPage
        onLogin={(name) => {
          localStorage.setItem(USER_KEY, name);
          setUser(name);
        }}
      />
    );
  }

  return (
    <HomePage
      user={user}
      onLogout={() => {
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }}
    />
  );
}
