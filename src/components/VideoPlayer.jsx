import { useRef, useEffect, useState } from 'react';
import { detectPose, drawPose, initializePoseDetector } from '../utils/poseDetection';
import { analyzeForm } from '../utils/formAnalyzer';

export default function VideoPlayer({ videoUrl, onAnalysisUpdate }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [statusMessage, setStatusMessage] = useState('Initializing...');
  const animationRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      try {
        setStatusMessage('Loading AI model...');
        await initializePoseDetector();
        setStatusMessage('Ready');
      } catch (error) {
        console.error('Error initializing:', error);
        setStatusMessage('Error loading model');
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (videoUrl && videoRef.current) {
      videoRef.current.src = videoUrl;
    }
  }, [videoUrl]);

  const processFrame = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.paused || video.ended) {
      setIsProcessing(false);
      return;
    }

    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
      setStatusMessage('Detecting pose...');

      // Detect pose
      const pose = await detectPose(video);

      if (pose) {
        setStatusMessage('Pose detected - analyzing...');

        if (showSkeleton) {
          // Draw pose skeleton
          drawPose(ctx, pose, canvas.width, canvas.height);
        }

        // Analyze form
        const analysis = analyzeForm(pose);
        if (analysis) {
          setStatusMessage(`Analyzing ${analysis.exercise}`);
          onAnalysisUpdate(analysis);
        }
      } else {
        setStatusMessage('No person detected - try different angle');
      }
    } catch (error) {
      console.error('Error processing frame:', error);
      setStatusMessage('Error: ' + error.message);
    }

    // Continue processing
    animationRef.current = requestAnimationFrame(processFrame);
  };

  const handlePlay = () => {
    setIsPlaying(true);
    setIsProcessing(true);
    processFrame();
  };

  const handlePause = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const handleVideoLoad = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (canvas && video) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
  };

  return (
    <div className="flex flex-col items-center w-full h-full">
      <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-2xl flex items-center justify-center" style={{ maxHeight: 'calc(100vh - 250px)' }}>
        <video
          ref={videoRef}
          onPlay={handlePlay}
          onPause={handlePause}
          onLoadedMetadata={handleVideoLoad}
          controls
          className="w-full h-auto"
          style={{ maxHeight: 'calc(100vh - 250px)' }}
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
        />
      </div>

      <div className="flex gap-2 mt-2 flex-wrap justify-center items-center">
        <button
          onClick={() => setShowSkeleton(!showSkeleton)}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all duration-200 text-sm ${
            showSkeleton
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
          }`}
        >
          {showSkeleton ? 'Hide Skeleton' : 'Show Skeleton'}
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg">
          {isProcessing && (
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          )}
          <span className="text-xs text-gray-300">{statusMessage}</span>
        </div>
      </div>
    </div>
  );
}
