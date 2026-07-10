import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const HostCreateQuizAndGame = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState("")
    const [questions, setQuestions] = useState([]);
    const [quizId, setQuizId] = useState(null);
    const [gameCode, setGameCode] = useState(null);

    const [currentQuestion, setCurrentQuestion] = useState({
        text: "",
        options: ["","","",""],
        correctOption: 0,
    });

    const addQuestion = () =>{
        if (!currentQuestion.text.trim()) return;
        
        const filledOptions = currentQuestion.options.filter(opt => opt.trim().length > 0);
        if (filledOptions.length < 2) {
            alert("Please provide at least 2 options for the question.");
            return;
        }

        setQuestions([...questions, currentQuestion]);
        setCurrentQuestion({
            text: "",
            options: ["","","",""],
            correctOption : 0,
        })

    }
    const createQuiz = async () =>{
        console.log("Clicked Create Quiz");
        console.log("Title:", title);
        console.log("Questions:", questions);

        try{
        if(!title || questions.length === 0)
            return;
        const res = await fetch(`${import.meta.env.VITE_API_URL}/quiz`,{
            method : "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({
                title,
                questions,
            }),
        })
        if(!res.ok){
            const text =await res.text();
            console.error("Create quiz failed",text);
            return;
        }
        const data = await res.json();
        setQuizId(data.id);
        }catch (err){
            console.error(err);

        }
    
    }

    const createGame = async ()=>{
        if(!quizId) return;
        const res = await fetch(`${import.meta.env.VITE_API_URL}/game`,{
            method : "POST",
            headers : {"Content-Type": "application/json"},
            body : JSON.stringify({quizId}),
        })
        const data = await res.json();
        setGameCode(data.GameCode || data.gameCode);
    }

    const enterLobby = () => {
        if (gameCode) {
            navigate(`/game/${gameCode}`, {
                state: { playerId: "HOST", playerName: "Host" }
            });
        }
    }
    
    return ( 
        <div className="min-h-screen bg-gray-900 text-white p-6 font-sans">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-blue-400">Host Dashboard</h1>
                    <p className="text-gray-400 mt-2">Create your quiz and launch a game.</p>
                </div>

                {!quizId && (
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 space-y-6">
                         <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Quiz Title</label>
                            <input
                                className="w-full p-3 rounded bg-gray-900 border border-gray-600 focus:border-blue-500 focus:outline-none transition"
                                placeholder="Enter a catchy title..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-200 border-b border-gray-700 pb-2">Add Questions</h3>
                            <input 
                                className="w-full p-3 bg-gray-900 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                placeholder="Type your question here..."
                                value={currentQuestion.text}
                                onChange={(e) =>
                                    setCurrentQuestion({...currentQuestion, text : e.target.value})
                                }
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {currentQuestion.options.map((opt,i)=>(
                                    <input  
                                        key={i}
                                        className="w-full p-3 bg-gray-900 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                        placeholder={`Option ${i + 1}`}
                                        value={opt}
                                        onChange={(e)=>{
                                            const options = [...currentQuestion.options];
                                            options[i] = e.target.value;
                                            setCurrentQuestion({...currentQuestion, options});
                                        }}
                                    />
                                ))}
                            </div>
                            
                            <div className="flex items-center space-x-4">
                                <label className="text-sm text-gray-300">Correct Answer:</label>
                                <select 
                                    className="p-2 bg-gray-900 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                    value={currentQuestion.correctOption}
                                    onChange={(e)=>
                                        setCurrentQuestion({
                                            ...currentQuestion,
                                            correctOption: Number(e.target.value),
                                        })
                                    }
                                >
                                    {currentQuestion.options.map((_, i) => (
                                         <option key={i} value={i}>Option {i + 1}</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                onClick={addQuestion}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold p-3 rounded-lg transition transform active:scale-95"
                            >
                                + Add Question
                            </button>
                        </div>
                    </div>
                )}

                {questions.length > 0 && !quizId && (
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
                        <h3 className="text-xl font-bold text-gray-200 mb-4">Quiz Preview</h3>
                        <ul className="space-y-3">
                            {questions.map((q,i)=>(
                                <li key={i} className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex justify-between items-center">
                                    <span className="font-medium text-gray-300"><span className="text-blue-500 font-bold mr-2">{i + 1}.</span> {q.text}</span>
                                </li>
                            ))}
                        </ul>
                         <button
                            onClick={createQuiz}
                            disabled={!title || questions.length === 0}
                            className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-bold p-4 rounded-lg shadow-lg transition transform hover:-translate-y-1"
                        >
                            Create Quiz
                        </button>
                    </div>
                )}

                {quizId && (
                    <div className="bg-gray-800 p-8 rounded-xl shadow-xl border border-green-600 text-center space-y-6">
                        <div className="inline-block p-4 bg-green-900/30 rounded-full">
                             <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Quiz Ready!</h2>
                        <p className="text-gray-400">Quiz ID: <span className="text-white font-mono bg-gray-700 px-2 py-1 rounded">{quizId}</span></p>
                        
                        {!gameCode ? (
                            <button
                                onClick={createGame}
                                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold p-4 rounded-lg shadow-lg transition transform hover:-translate-y-1"
                            >
                                Generate Game Code
                            </button>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-gray-900 p-6 rounded-lg border border-purple-500/50">
                                    <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Game Code</p>
                                    <div className="text-5xl font-black text-white tracking-widest">{gameCode}</div>
                                </div>
                                <button
                                    onClick={enterLobby}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-4 rounded-lg shadow-lg transition transform hover:-translate-y-1 flex items-center justify-center space-x-2"
                                >
                                    <span>Enter Game Lobby</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div> 
    );
}
 
export default HostCreateQuizAndGame;