'use client';

import React from 'react';
import { AppProvider } from '@/context/AppContext';
import { MainLayout } from '@/components/MainLayout';

export default function Home() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
