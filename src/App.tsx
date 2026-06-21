import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Recommend } from './pages/Recommend';
import { MeditationPage } from './pages/MeditationPage';
import { MeditationList } from './pages/MeditationList';
import { SoundscapePage } from './pages/SoundscapePage';
import { SoundList } from './pages/SoundList';
import { Breathing } from './pages/Breathing';
import { QuotePage } from './pages/Quote';
import { Profile } from './pages/Profile';
import { Diary } from './pages/Diary';
import { GamesHub } from './pages/GamesHub';
import { BubblePop } from './pages/BubblePop';
import { FruitSlice } from './pages/FruitSlice';
import { PimpleSqueeze } from './pages/PimpleSqueeze';
import { SlimePoke } from './pages/SlimePoke';
import { PuzzleGame } from './pages/PuzzleGame';
import { LiveStream } from './pages/LiveStream';
import { OfflineGuide } from './pages/OfflineGuide';
import { TherapyReport } from './pages/TherapyReport';
import { GrowthPath } from './pages/GrowthPath';
import { Community } from './pages/Community';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background pb-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recommend" element={<Recommend />} />
          <Route path="/meditation" element={<MeditationList />} />
          <Route path="/meditation/:id" element={<MeditationPage />} />
          <Route path="/soundscape/:id" element={<SoundscapePage />} />
          <Route path="/sounds" element={<SoundList />} />
          <Route path="/breathing" element={<Breathing />} />
          <Route path="/quote" element={<QuotePage />} />
          <Route path="/diary" element={<Diary />} />
          <Route path="/profile" element={<Profile />} />

          {/* Games */}
          <Route path="/games" element={<GamesHub />} />
          <Route path="/games/bubble" element={<BubblePop />} />
          <Route path="/games/fruit" element={<FruitSlice />} />
          <Route path="/games/pimple" element={<PimpleSqueeze />} />
          <Route path="/games/slime" element={<SlimePoke />} />
          <Route path="/games/puzzle" element={<PuzzleGame />} />

          {/* Relax & rest */}
          <Route path="/live" element={<LiveStream />} />
          <Route path="/offline" element={<OfflineGuide />} />

          {/* Growth */}
          <Route path="/report" element={<TherapyReport />} />
          <Route path="/growth" element={<GrowthPath />} />
          <Route path="/community" element={<Community />} />
        </Routes>
        <Navigation />
      </div>
    </BrowserRouter>
  );
}

export default App;
