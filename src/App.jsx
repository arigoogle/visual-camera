import { useState } from 'react';
import VideoUploader from './components/VideoUploader';
import VideoPlayer from './components/VideoPlayer';
import FormAnalysis from './components/FormAnalysis';

function App() {
  const [videoUrl, setVideoUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const handleVideoSelect = (url) => {
    setVideoUrl(url);
    setAnalysis(null);
  };

  const handleAnalysisUpdate = (newAnalysis) => {
    setAnalysis(newAnalysis);
  };

  const handleReset = () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoUrl(null);
    setAnalysis(null);
  };

  return (
    <div className="min-h-screen flex flex-col p-4 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full flex flex-col h-screen">
        {/* Header */}
        <header className="text-center mb-4">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mb-2">
            Gym Form Analyzer
          </h1>
          <p className="text-gray-300 text-sm">
            Upload your workout video and get real-time form analysis using AI
          </p>
        </header>

        {/* Main Content */}
        {!videoUrl ? (
          <div className="flex-1 flex items-center justify-center">
            <VideoUploader onVideoSelect={handleVideoSelect} />
          </div>
        ) : (
          <div className="flex-1 flex gap-4 overflow-hidden">
            {/* Left Side - Video */}
            <div className="flex-1 flex flex-col min-w-0">
              <VideoPlayer
                videoUrl={videoUrl}
                onAnalysisUpdate={handleAnalysisUpdate}
              />
              <div className="flex justify-center mt-4">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors duration-200 text-sm"
                >
                  Upload Different Video
                </button>
              </div>
            </div>

            {/* Right Side - Analysis */}
            <div className="w-96 flex-shrink-0 overflow-y-auto">
              <FormAnalysis analysis={analysis} />
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-gray-500 text-xs mt-4">
          <p>Powered by TensorFlow.js MoveNet</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
