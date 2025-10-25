import React from 'react';
import AuthForm from '../components/AuthForm';

function PublicPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-white">
          Welcome to Supabase Lara
        </h2>
        <AuthForm />
      </div>
    </div>
  );
}

export default PublicPage;