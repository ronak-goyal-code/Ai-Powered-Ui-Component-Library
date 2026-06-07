import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Dashboard from './pages/Dashboard';
import Generate from './pages/Generate';
import Library from './pages/Library';
import Playground from './pages/Playground';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto p-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/library" element={<Library />} />
            <Route path="/playground/:id" element={<Playground />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
