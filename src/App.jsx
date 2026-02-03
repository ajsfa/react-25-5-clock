import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(1500);
  const [timingType, setTimingType] = useState("SESSION");
  const [play, setPlay] = useState(false);

  const timeout = useRef(null); 
  const audioBeep = useRef(null);

  const timeFormatter = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft - minutes * 60;
    const formattedSeconds = seconds < 10 ? '0' + seconds : seconds;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    return `${formattedMinutes}:${formattedSeconds}`;
  };

  const handlePlay = () => {
    clearTimeout(timeout.current);
    setPlay(!play);
  };

  const resetTimer = () => {
    clearTimeout(timeout.current);
    setPlay(false);
    setTimeLeft(1500);
    setBreakLength(5);
    setSessionLength(25);
    setTimingType("SESSION");
    
    // Stop audio immediately on reset
    const audio = audioBeep.current;
    audio.pause();
    audio.currentTime = 0;
  };

  // 1. THE CLOCK ENGINE (Handles Decrement & Switching)
  useEffect(() => {
    if (play) {
      timeout.current = setTimeout(() => {
        if (timeLeft && timeLeft > 0) {
          setTimeLeft(timeLeft - 1);
        } else {
          // Timer is already at 0, now we wait 1s and switch
          // NOTE: We do NOT play audio here anymore. It's too late.
          if (timingType === "SESSION") {
            setTimingType("BREAK");
            setTimeLeft(breakLength * 60);
          } else {
            setTimingType("SESSION");
            setTimeLeft(sessionLength * 60);
          }
        }
      }, 1000);
    } else {
      clearTimeout(timeout.current);
    }
    return () => clearTimeout(timeout.current); 
  }, [play, timeLeft, timingType, breakLength, sessionLength]);

  // 2. THE AUDIO TRIGGER (Handles Sound at 00:00)
  // This runs immediately after the render updates to "00:00"
  useEffect(() => {
    if (timeLeft === 0) {
      const audio = audioBeep.current;
      audio.currentTime = 0;
      audio.play().catch(err => console.log("Audio Error:", err));
    }
  }, [timeLeft]);

  const handleBreakIncrease = () => {
    if (play) return;
    if (breakLength < 60) {
      setBreakLength(breakLength + 1);
    }
  };

  const handleBreakDecrease = () => {
    if (play) return;
    if (breakLength > 1) {
      setBreakLength(breakLength - 1);
    }
  };

  const handleSessionIncrease = () => {
    if (play) return;
    if (sessionLength < 60) {
      setSessionLength(sessionLength + 1);
      setTimeLeft((sessionLength + 1) * 60);
    }
  };

  const handleSessionDecrease = () => {
    if (play) return;
    if (sessionLength > 1) {
      setSessionLength(sessionLength - 1);
      setTimeLeft((sessionLength - 1) * 60);
    }
  };

  return (
    <div className="container">
      <div className="wrapper">
        <div className="title">25 + 5 Clock</div>
        
        <div className="length-control-panel">
          <div className="length-control">
            <div id="break-label">Break Length</div>
            <div className="controls-row">
              <button disabled={play} onClick={handleBreakDecrease} id="break-decrement">-</button>
              <div id="break-length">{breakLength}</div>
              <button disabled={play} onClick={handleBreakIncrease} id="break-increment">+</button>
            </div>
          </div>

          <div className="length-control">
            <div id="session-label">Session Length</div>
            <div className="controls-row">
              <button disabled={play} onClick={handleSessionDecrease} id="session-decrement">-</button>
              <div id="session-length">{sessionLength}</div>
              <button disabled={play} onClick={handleSessionIncrease} id="session-increment">+</button>
            </div>
          </div>
        </div>

        <div className="timer-wrapper">
          <div className="timer-box" style={{ color: timeLeft < 60 ? 'red' : 'white' }}>
            <div id="timer-label">{timingType === "SESSION" ? "Session" : "Break"}</div>
            <div id="time-left">{timeFormatter()}</div>
          </div>
        </div>

        <div className="timer-control">
          <button onClick={handlePlay} id="start_stop">
            {play ? "Stop" : "Start"}
          </button>
          <button onClick={resetTimer} id="reset">
            Reset
          </button>
        </div>

        <audio
          id="beep"
          preload="auto"
          ref={audioBeep}
          src="https://raw.githubusercontent.com/freeCodeCamp/cdn/master/build/testable-projects-fcc/audio/BeepSound.wav"
        />

        <div className="footer">by AJ</div>
      </div>
    </div>
  );
}

export default App;