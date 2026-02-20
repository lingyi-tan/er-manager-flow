import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { LandingPage } from '@/pages/LandingPage';
import { ERList } from '@/components/ERList';
import { ERDetail } from '@/components/ERDetail';

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ers" element={<ERList />} />
        <Route path="/ers/:id" element={<ERDetail />} />
      </Routes>
    </MainLayout>
  );
}

export default App;
