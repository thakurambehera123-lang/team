import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Play, Pause, CheckCircle, ChevronLeft, ChevronRight, 
  FileText, Sparkles, BookOpen, Volume2, VolumeX, Maximize, 
  RotateCcw, Gauge, Settings2, ShieldCheck, Clock
} from 'lucide-react';
import { Course } from '../types';
import { api } from '../services/api';

interface CoursePlayerViewProps {
  course: Course;
  initialLessonId?: string;
  theme: 'dark' | 'light';
  onBack: () => void;
}

export default function CoursePlayerView({
  course,
  initialLessonId,
  theme,
  onBack
}: CoursePlayerViewProps) {
  const curriculum = course.curriculum || [];
  
  // State variables
  const [activeLessonId, setActiveLessonId] = useState(initialLessonId || curriculum[0]?.id || '');
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [studentNotes, setStudentNotes] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(true);

  // Custom Video Player states
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState('Auto');
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  
  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const initialPositionLoaded = useRef(false);
  const savedPlaybackRef = useRef(0);
  const throttleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Active lesson details
  const activeLesson = curriculum.find(l => l.id === activeLessonId) || curriculum[0];

  // 1. Load progress from Server on Mount
  useEffect(() => {
    const fetchProgress = async () => {
      setLoadingProgress(true);
      try {
        const prog = await api.getProgress(course.id);
        if (prog) {
          if (prog.completedLessons) {
            setCompletedLessons(prog.completedLessons);
          }
          if (prog.lastWatchedLessonId && curriculum.some(l => l.id === prog.lastWatchedLessonId)) {
            setActiveLessonId(prog.lastWatchedLessonId);
          }
          if (prog.playbackPosition) {
            savedPlaybackRef.current = prog.playbackPosition;
          }
        }
      } catch (err) {
        console.error("Failed to load progress from server, falling back to local storage:", err);
        // Fallback to local storage
        const savedCompleted = localStorage.getItem(`completed_${course.id}`);
        if (savedCompleted) {
          try {
            setCompletedLessons(JSON.parse(savedCompleted));
          } catch (e) {
            console.error(e);
          }
        }
      } finally {
        setLoadingProgress(false);
        initialPositionLoaded.current = false; // Reset to allow setting initial position for current lesson
      }
    };

    fetchProgress();

    // Load custom notes from local storage
    const savedNotes = localStorage.getItem(`notes_${course.id}`);
    if (savedNotes) setStudentNotes(savedNotes);

    return () => {
      // Clear throttled timer on unmount
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
      }
    };
  }, [course.id]);

  // 2. Handle switching lessons
  useEffect(() => {
    initialPositionLoaded.current = false;
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    
    // If native video exists, reload and set rate
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.playbackRate = playbackRate;
    }
  }, [activeLessonId]);

  // 3. Save progress API trigger (Throttled & safe)
  const saveProgressToDatabase = async (completed: string[], lastWatchedId: string, position: number) => {
    try {
      await api.updateProgress(course.id, completed, lastWatchedId, Math.floor(position));
    } catch (e) {
      console.error("Failed to sync progress to backend DB:", e);
    }
  };

  const triggerProgressSync = (completed: string[], lastWatchedId: string, position: number) => {
    // Write immediately to local storage
    localStorage.setItem(`completed_${course.id}`, JSON.stringify(completed));
    localStorage.setItem(`position_${course.id}_${lastWatchedId}`, String(position));

    // Throttled sync to server database to optimize throughput
    if (!throttleTimerRef.current) {
      throttleTimerRef.current = setTimeout(() => {
        saveProgressToDatabase(completed, lastWatchedId, position);
        throttleTimerRef.current = null;
      }, 3000); // 3 seconds debounce
    }
  };

  // Notes sync
  const handleSaveNotes = (notes: string) => {
    setStudentNotes(notes);
    localStorage.setItem(`notes_${course.id}`, notes);
  };

  // Toggle completed status
  const handleToggleComplete = (lessonId: string) => {
    let updated;
    if (completedLessons.includes(lessonId)) {
      updated = completedLessons.filter(id => id !== lessonId);
    } else {
      updated = [...completedLessons, lessonId];
    }
    setCompletedLessons(updated);
    triggerProgressSync(updated, activeLessonId, currentTime);
  };

  const activeIndex = curriculum.findIndex(l => l.id === activeLessonId);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < curriculum.length - 1;

  const handlePrev = () => {
    if (hasPrev) {
      // Save current position before switching
      triggerProgressSync(completedLessons, activeLessonId, currentTime);
      setActiveLessonId(curriculum[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      // Save current position before switching
      triggerProgressSync(completedLessons, activeLessonId, currentTime);
      setActiveLessonId(curriculum[activeIndex + 1].id);
    }
  };

  const percentComplete = curriculum.length > 0
    ? Math.round((completedLessons.length / curriculum.length) * 100)
    : 0;

  // HTML5 Native Video Actions
  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      // Sync position immediately on pause
      saveProgressToDatabase(completedLessons, activeLessonId, currentTime);
    } else {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error("Video play failed:", err));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);

    // Dynamic auto-save progress trigger
    triggerProgressSync(completedLessons, activeLessonId, current);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
    
    // Auto-resume from saved position once metadata is active
    if (!initialPositionLoaded.current && savedPlaybackRef.current > 0) {
      videoRef.current.currentTime = savedPlaybackRef.current;
      setCurrentTime(savedPlaybackRef.current);
      initialPositionLoaded.current = true;
      // Reset saved position so it doesn't loop overwrite
      savedPlaybackRef.current = 0;
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekVal = parseFloat(e.target.value);
    videoRef.current.currentTime = seekVal;
    setCurrentTime(seekVal);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    videoRef.current.volume = vol;
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen()
        .catch(err => console.error("Fullscreen error:", err));
    }
  };

  // Helper formatting for digital time
  const formatTime = (timeInSecs: number) => {
    if (isNaN(timeInSecs)) return '0:00';
    const mins = Math.floor(timeInSecs / 60);
    const secs = Math.floor(timeInSecs % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Check if URL is local MP4/direct file or Cloudinary resource
  const isDirectVideo = activeLesson?.videoUrl && (
    activeLesson.videoUrl.startsWith('/uploads/') || 
    activeLesson.videoUrl.endsWith('.mp4') || 
    activeLesson.videoUrl.endsWith('.mov') ||
    activeLesson.videoUrl.includes('cloudinary.com')
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Upper header action */}
      <div className="flex items-center justify-between border-b border-gray-800/10 dark:border-gray-800 pb-4">
        <button
          onClick={() => {
            // Force final progress sync before leaving player view
            saveProgressToDatabase(completedLessons, activeLessonId, currentTime);
            onBack();
          }}
          className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
            theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-500" />
          <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {course.title}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main video player stage & notepad */}
        <div className="lg:col-span-2 space-y-6">
          
          {loadingProgress ? (
            <div className="aspect-video bg-black/90 rounded-2xl flex flex-col items-center justify-center border border-gray-800">
              <span className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              <p className="text-xs text-gray-500 font-mono mt-3">Loading class history & video timeline...</p>
            </div>
          ) : (
            /* Premium Core Video Player Shell */
            <div 
              ref={containerRef}
              className="relative rounded-2xl overflow-hidden border border-gray-800 bg-black aspect-video flex flex-col justify-between group shadow-2xl transition-all"
            >
              {isDirectVideo ? (
                /* 🎥 Custom HTML5 Video Player */
                <>
                  <video
                    ref={videoRef}
                    src={activeLesson.videoUrl}
                    className="w-full h-full object-contain"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onClick={handlePlayPause}
                    playsInline
                  />

                  {/* Centered Play/Pause Click Overlay */}
                  <div 
                    onClick={handlePlayPause}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-full bg-black/50 border border-white/20 flex items-center justify-center text-white scale-95 hover:scale-100 transition-transform">
                      {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-1" />}
                    </div>
                  </div>

                  {/* 🎛️ CUSTOM HIGH-END CONTROL BAR */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 pt-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity space-y-3 z-15 pointer-events-auto">
                    {/* Time progress bar slider */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-white select-none">
                        {formatTime(currentTime)}
                      </span>
                      <input
                        type="range"
                        min="0"
                        max={duration || 100}
                        step="0.1"
                        value={currentTime}
                        onChange={handleSeekChange}
                        className="flex-1 h-1 bg-white/20 hover:h-1.5 rounded-lg appearance-none cursor-pointer outline-none accent-blue-500 transition-all"
                      />
                      <span className="text-[10px] font-mono text-gray-300 select-none">
                        {formatTime(duration)}
                      </span>
                    </div>

                    {/* Button Controls and selectors */}
                    <div className="flex items-center justify-between text-white text-xs">
                      <div className="flex items-center gap-4">
                        {/* Play/Pause Button */}
                        <button 
                          onClick={handlePlayPause} 
                          className="hover:text-blue-400 transition-colors focus:outline-none"
                          title={isPlaying ? 'Pause' : 'Play'}
                        >
                          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                        </button>

                        {/* Mute/Volume controls */}
                        <div className="flex items-center gap-1.5 group/vol">
                          <button 
                            onClick={toggleMute} 
                            className="hover:text-blue-400 transition-colors focus:outline-none"
                          >
                            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </button>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={isMuted ? 0 : volume}
                            onChange={handleVolumeChange}
                            className="w-14 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500 outline-none"
                          />
                        </div>

                        {/* Speed controller indicator */}
                        <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded text-[10px] font-mono border border-white/5">
                          <Gauge className="w-3 h-3 text-blue-400" />
                          <span>{playbackRate}x</span>
                        </div>
                      </div>

                      {/* Right Settings */}
                      <div className="flex items-center gap-4">
                        {/* Playback speed picker */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-mono text-gray-400 mr-1">Speed:</span>
                          {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                            <button
                              key={rate}
                              onClick={() => handleSpeedChange(rate)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all font-bold ${
                                playbackRate === rate 
                                  ? 'bg-blue-600 text-white' 
                                  : 'hover:bg-white/10 text-gray-400 hover:text-white'
                              }`}
                            >
                              {rate}x
                            </button>
                          ))}
                        </div>

                        {/* Quality mock selector */}
                        <div className="relative group/qual flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded cursor-pointer border border-white/5">
                          <Settings2 className="w-3 h-3 text-blue-400" />
                          <span className="text-[10px] font-mono">{quality}</span>
                          <div className="absolute bottom-full right-0 mb-1 bg-gray-950 border border-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover/qual:opacity-100 group-hover/qual:visible transition-all duration-150 p-1 min-w-[70px] z-50 text-left">
                            {['Auto', '1080p', '720p', '480p'].map((q) => (
                              <button
                                key={q}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setQuality(q);
                                }}
                                className={`w-full text-left px-2 py-1 text-[9px] font-mono rounded hover:bg-blue-600/20 block ${
                                  quality === q ? 'text-blue-500 font-bold' : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Maximize */}
                        <button 
                          onClick={toggleFullscreen} 
                          className="hover:text-blue-400 transition-colors focus:outline-none"
                          title="Fullscreen"
                        >
                          <Maximize className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* 📺 Falls back to Iframe Embed Player wrapper (YouTube, etc) */
                <>
                  {activeLesson?.videoUrl ? (
                    <iframe
                      src={`${activeLesson.videoUrl}?autoplay=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                      title={activeLesson.title}
                      className="w-full h-full absolute inset-0 border-none"
                      allowFullScreen
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-blue-600/10 text-blue-500 border border-blue-500/20 flex items-center justify-center animate-pulse">
                        <Play className="w-8 h-8 fill-blue-500" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white font-display">
                          {activeLesson?.title || 'Loading recorded module...'}
                        </h4>
                        <p className="text-xs text-gray-500">
                          Duration: {activeLesson?.duration || '10:00'} • Video Stream Ready
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Timeline segment tag overlay */}
                  <div className="absolute bottom-4 left-4 right-4 z-10 flex justify-between pointer-events-none">
                    <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono text-gray-400 border border-gray-800">
                      Lesson {activeIndex + 1} of {curriculum.length} • Embedded Media
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Action Navigation player controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={!hasPrev}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                !hasPrev
                  ? 'opacity-40 cursor-not-allowed border-transparent text-gray-600'
                  : theme === 'dark'
                  ? 'border-gray-800 text-gray-300 hover:bg-gray-900'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Lesson
            </button>

            <button
              onClick={() => handleToggleComplete(activeLesson?.id || '')}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
                completedLessons.includes(activeLesson?.id || '')
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  : 'bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-600/10'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {completedLessons.includes(activeLesson?.id || '') ? 'Completed' : 'Mark as Complete'}
            </button>

            <button
              onClick={handleNext}
              disabled={!hasNext}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                !hasNext
                  ? 'opacity-40 cursor-not-allowed border-transparent text-gray-600'
                  : theme === 'dark'
                  ? 'border-gray-800 text-gray-300 hover:bg-gray-900'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Next Lesson
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Module details card */}
          <div className={`p-5 rounded-2xl border space-y-2.5 ${
            theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-blue-500 bg-blue-500/5 px-2 py-0.5 rounded font-bold uppercase">
                Currently Playing
              </span>
              <span className="text-[10px] text-gray-500 font-mono">
                Duration: {activeLesson?.duration}
              </span>
            </div>
            <h3 className={`text-base font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {activeLesson?.title}
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              {activeLesson?.description || 'No summary or notes added to this lesson module by the instructor.'}
            </p>
          </div>

          {/* Persistent Student Notebook */}
          <div className={`p-5 rounded-2xl border space-y-3 ${
            theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
          }`}>
            <div className="flex items-center justify-between border-b border-gray-800/15 dark:border-gray-800 pb-2">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-500" />
                <h4 className={`text-xs font-mono font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                  My Class Notepad
                </h4>
              </div>
              <span className="text-[10px] font-mono text-gray-500">
                Saves automatically to this browser
              </span>
            </div>
            <textarea
              rows={4}
              value={studentNotes}
              onChange={(e) => handleSaveNotes(e.target.value)}
              placeholder="Paste snippets, formulas, UPI reference values, or video timestamps here..."
              className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono ${
                theme === 'dark'
                  ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-600'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>
        </div>

        {/* Right timeline sidebar */}
        <div className="space-y-6">
          {/* Progress Banner */}
          <div className={`p-5 rounded-2xl border space-y-2 text-center ${
            theme === 'dark' ? 'bg-gradient-to-b from-[#131a31] to-[#0f1424] border-gray-800' : 'bg-blue-50/50 border-blue-100'
          }`}>
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Course Progress</span>
              <span className="text-blue-500 font-bold">{percentComplete}%</span>
            </div>
            <div className={`w-full h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-500">
              {completedLessons.length} of {curriculum.length} lessons finished
            </p>
          </div>

          {/* Lesson Timeline Grid */}
          <div className={`rounded-2xl border overflow-hidden ${
            theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100'
          }`}>
            <div className={`px-4 py-3.5 border-b text-xs font-mono font-bold uppercase tracking-wider ${
              theme === 'dark' ? 'bg-gray-900/40 border-gray-800 text-gray-300' : 'bg-gray-50 border-gray-100 text-gray-700'
            }`}>
              Curriculum Timeline
            </div>
            <div className="divide-y divide-gray-800/10 dark:divide-gray-800 max-h-[50vh] overflow-y-auto">
              {curriculum.map((item, idx) => {
                const isActive = item.id === activeLessonId;
                const isFinished = completedLessons.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 flex items-start gap-3 transition-all ${
                      isActive
                        ? theme === 'dark'
                          ? 'bg-blue-600/10 border-l-2 border-blue-500'
                          : 'bg-blue-50/50 border-l-2 border-blue-500'
                        : theme === 'dark'
                        ? 'hover:bg-gray-900/40'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Finished Checkbox */}
                    <button
                      onClick={() => handleToggleComplete(item.id)}
                      className={`mt-0.5 rounded flex-shrink-0 flex items-center justify-center transition-all ${
                        isFinished
                          ? 'w-4 h-4 bg-emerald-500 text-white'
                          : `w-4 h-4 border ${
                              theme === 'dark'
                                ? 'border-gray-700 hover:border-gray-500'
                                : 'border-gray-300 hover:border-gray-500'
                            }`
                      }`}
                    >
                      {isFinished && <span className="text-[9px] font-bold">✓</span>}
                    </button>

                    {/* Selector label */}
                    <button
                      onClick={() => {
                        // Save previous progress position
                        triggerProgressSync(completedLessons, activeLessonId, currentTime);
                        setActiveLessonId(item.id);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <p className={`text-xs font-semibold truncate ${
                        isActive
                          ? 'text-blue-500 font-bold'
                          : theme === 'dark'
                          ? 'text-white'
                          : 'text-gray-800'
                      }`}>
                        {idx + 1}. {item.title}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-1.5 font-mono">
                        <Clock className="w-3 h-3 text-gray-500" />
                        {item.duration}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
