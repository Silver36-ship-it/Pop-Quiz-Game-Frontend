import { useEffect, useRef, useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";

const GamePage = () => {
  const { gameCode } = useParams();
  const location = useLocation();
  const { playerId, playerName } = location.state || {};
  const navigate = useNavigate();

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  const [gameState, setGameState] = useState("WAITING"); 
  const [countdown, setCountdown] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [scores, setScores] = useState({});
  const [leaderboard, setLeaderboard] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);

  const selectedAnswerRef = useRef(selectedAnswer);
  useEffect(() => {
    selectedAnswerRef.current = selectedAnswer;
  }, [selectedAnswer]);

  const isHost = playerId === "HOST";

    useEffect(() => {
        if (!playerId) return;

        setConnected(false);
        setGameState("WAITING");
        setScores({});
        setLeaderboard([]);
        setCurrentQuestion(null);
        setSelectedAnswer(null);
        setAnswerResult(null);
        setIsGameOver(false);

       const ws = new WebSocket(
    `${import.meta.env.VITE_WS_URL}/ws/join?gameCode=${gameCode}&playerId=${playerId}`
);

        ws.onopen = () => {
            console.log("WebSocket connected");
            setConnected(true);
        };

        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);
                console.log("Received:", msg);

                switch (msg.type) {
                    case "GAME_STARTED":
                        setGameState("COUNTDOWN");
                        setLeaderboard([]); 
                        break;

                    case "COUNTDOWN":
                        setCountdown(msg.value);
                        setGameState("COUNTDOWN");
                        break;

                    case "QUESTION":
                        console.log("Raw Question:", msg.question);
                        const rawQ = msg.question;
                        const normalizedQ = {
                            text: rawQ?.text || rawQ?.Text || "Question Text Missing",
                            options: rawQ?.options || rawQ?.Options || [],
                            id: rawQ?.id || rawQ?.ID
                        };
                        console.log("Normalized Question:", normalizedQ);
                        
                        setCurrentQuestion(normalizedQ);
                        setSelectedAnswer(null);
                        setAnswerResult(null);
                        setGameState("PLAYING");
                        break;

                    case "ANSWER_RESULT": 
                        const correctAnswer = msg.correctAnswer ?? msg.CorrectAnswer;
                        const lastSelectedAnswer = selectedAnswerRef.current;

                        console.log('Comparing answers:', {
                            selected: { value: lastSelectedAnswer, type: typeof lastSelectedAnswer },
                            correct: { value: correctAnswer, type: typeof correctAnswer }
                        });

                        const isCorrect = lastSelectedAnswer == correctAnswer;
                        setAnswerResult({
                            isCorrect: isCorrect,
                            correctAnswer: correctAnswer
                        });
                        break;

                    case "SCORE_UPDATE":
                        setScores(msg.scores);
                        break;

                    case "LEADERBOARD_UPDATE":
                        setLeaderboard(msg.leaderboard);
                        break;

                    case "GAME_OVER":
                        setIsGameOver(true);
                        setGameState("ENDED");
                        setCurrentQuestion(null);
                        setSelectedAnswer(null);
                        setAnswerResult(null);
                        break;
                    
                    case "GAME_ENDED":
                         setGameState("ENDED");
                         break;

                    default:
                        console.log("Unknown message:", msg);
                }
            } catch (e) {
                console.error("Error parsing WebSocket message:", e);
            }
        };

        ws.onerror = (e) => {
            console.error("WebSocket error:", e);
            setConnected(false);
        };

        ws.onclose = () => {
            console.log("WebSocket connection closed");
            setConnected(false);
        };

        setSocket(ws);

        return () => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
        };
    }, [gameCode, playerId]);

  const submitAnswer = (optionIndex) => {
    if (!socket || !currentQuestion || isHost) return;

    if (socket.readyState !== WebSocket.OPEN) {
        alert("Connection lost. Reconnecting...");
        return;
    }

    try {
        selectedAnswerRef.current = optionIndex;
        const payload = JSON.stringify({
            type: "ANSWER",
            answer: String(optionIndex), 
            gameCode: gameCode,
            playerId: playerId
        });
        console.log("Sending answer:", payload);
        socket.send(payload);
        setSelectedAnswer(optionIndex);
    } catch (err) {
        console.error("Failed to send answer:", err);
    }
  };

   const startGame = async () => {
     try {
         const res = await fetch(`${import.meta.env.VITE_API_URL}/game/start`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gameCode }),
            });
         if (!res.ok) {
             console.error("Failed to start game");
         }
     } catch (err) {
         console.error("Error starting game:", err);
     }
   };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white font-sans flex flex-col relative">
      {isGameOver && (
         <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 pointer-events-auto">
           <div className="bg-gray-800 p-6 rounded-xl border border-purple-500/50 shadow-2xl text-center w-80">
             <h2 className="text-2xl font-bold text-white mb-2">Game Over!</h2>
             <p className="text-gray-300 mb-4">Thanks for playing.</p>
             <button
               onClick={() => {
                 console.log("Play Again clicked");
                 navigate("/");
               }}
               className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold text-white transition-colors cursor-pointer"
             >
               Play Again
             </button>
           </div>
         </div>
       )}
      
      <header className="p-4 bg-black/30 backdrop-blur-md border-b border-white/10 flex justify-between items-center relative z-10">
        <div>
           <h1 className="text-xl font-bold tracking-wider text-purple-300">QUIZ MASTER</h1>
           <div className="text-xs text-gray-400 flex items-center gap-2">
             <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}></span>
             {connected ? "Live" : "Connecting..."}
           </div>
        </div>
        <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
            <span className="text-xs text-gray-400 uppercase mr-2">Game Code</span>
            <span className="text-xl font-mono font-bold tracking-widest">{gameCode}</span>
        </div>
        <div className="text-right">
             <div className="font-bold text-purple-200">{isHost ? "HOST" : playerName}</div>
             {!isHost && <div className="text-xs text-gray-400">Score: {scores[playerId] || 0}</div>}
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-6 w-full max-w-4xl mx-auto">
        
            {gameState === "WAITING" && (
            <div className="text-center space-y-8 animate-fade-in">
                <div className="bg-gray-800/50 p-8 rounded-2xl backdrop-blur-sm border border-white/10 shadow-2xl">
                    <h2 className="text-3xl font-bold mb-4">Waiting for Players...</h2>
                    <p className="text-gray-400 mb-8">Share the game code <b>{gameCode}</b> with your friends!</p>
                    
                    {isHost ? (
                        <button
                            onClick={startGame}
                            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-xl font-bold shadow-lg hover:shadow-purple-500/50 hover:scale-105 transition transform"
                        >
                            Start Game
                        </button>
                    ) : (
                        <div className="flex items-center justify-center space-x-2 text-purple-300 animate-pulse">
                            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"></div>
                            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce delay-100"></div>
                            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce delay-200"></div>
                            <span>Waiting for host to start</span>
                        </div>
                    )}
                </div>
            </div>
        )}

        {gameState === "COUNTDOWN" && (
             <div className="text-center">
                 <div className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 animate-ping">
                     {countdown}
                 </div>
                 <p className="text-xl mt-4 text-yellow-200 uppercase tracking-widest">Get Ready!</p>
             </div>
        )}

        {gameState === "PLAYING" && currentQuestion && (
            <div className="w-full space-y-6 animate-slide-up">
                <div className="bg-gray-800/80 p-8 rounded-2xl border border-purple-500/30 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500"></div>
                    <h3 className="text-2xl md:text-3xl font-bold text-center leading-relaxed">
                        {currentQuestion.text}
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options?.map((opt, idx) => {
                        let btnClass = "p-6 rounded-xl text-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg border border-white/5 ";
                        
                        if (selectedAnswer === idx) {
                            btnClass += "bg-blue-600 border-blue-400 ring-2 ring-blue-400/50 ";
                        } else if (selectedAnswer !== null) {
                             btnClass += "bg-gray-700/50 opacity-50 cursor-not-allowed ";
                        } else {
                            btnClass += "bg-gray-700/50 hover:bg-gray-600/80 ";
                        }

                        if (isHost) {
                             btnClass = "p-6 rounded-xl text-lg font-semibold bg-gray-700/50 cursor-default ";
                        }

                        return (
                            <button
                                key={idx}
                                disabled={selectedAnswer !== null || isHost}
                                onClick={() => submitAnswer(idx)}
                                className={btnClass}
                            >
                                {opt}
                            </button>
                        );
                    })}
                </div>

                {!isHost && answerResult && !isGameOver && (
                    <div className={`text-center p-4 rounded-xl font-bold text-xl animate-bounce ${answerResult.isCorrect ? "bg-green-500/20 text-green-300 border border-green-500" : "bg-red-500/20 text-red-300 border border-red-500"}`}>
                        {answerResult.isCorrect ? "Correct!" : "Wrong!"}
                    </div>
                )}
            </div>
        )}
        
        {gameState === "ENDED" && (
             <div className="text-center">
                 <h2 className="text-4xl font-bold text-white mb-4">Game Over!</h2>
             </div>
        )}

      </main>
      {(leaderboard.length > 0 || isGameOver) && (
          <div className="w-full max-w-4xl mx-auto p-6 pt-0">
            <div className="bg-gray-900/80 backdrop-blur rounded-xl border border-gray-700 p-6 relative z-20">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                    {isGameOver ? "Final Leaderboard" : "Live Leaderboard"}
                </h3>
                <div className="space-y-2">
                    {leaderboard.length > 0 ? (
                        leaderboard.map((entry, idx) => (
                            <div key={idx} className={`flex justify-between items-center p-3 rounded-lg ${entry.playerName === playerName ? "bg-purple-600/30 border border-purple-500/50" : "bg-gray-800/50"}`}>
                                <div className="flex items-center gap-3">
                                    <span className={`font-mono font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs ${idx === 0 ? "bg-yellow-400 text-black" : idx === 1 ? "bg-gray-300 text-black" : idx === 2 ? "bg-amber-600 text-black" : "bg-gray-700"}`}>
                                        {idx + 1}
                                    </span>
                                    <span className="font-medium">{entry.playerName}</span>
                                </div>
                                <span className="font-bold text-purple-300">{entry.score} pts</span>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-gray-400 py-4">
                            {isGameOver ? "No scores recorded" : "Waiting for first scores..."}
                        </div>
                    )}
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default GamePage;
