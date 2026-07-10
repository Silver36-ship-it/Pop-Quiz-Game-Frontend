import {useState} from "react"
import {useNavigate} from "react-router-dom"

const PlayerJoinGame = () => {
    const [gameCode, setGameCode] = useState("");
    const [playerName, setPlayerName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const joinGame = async () =>{
        setError("");

        if (!gameCode.trim() || !playerName.trim()){
            setError("Enter game code and name");
            return;
        } 

        setLoading(true)

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/game/join`,{
                method : "POST",
                headers : {"Content-Type": "application/json"},
                body : JSON.stringify({
                    gameCode: gameCode.trim(),
                    playerName: playerName.trim(),
                }),
            })
            if (!res.ok){
                const text = await res.text();
                console.log(text)
                throw new Error(text || "Invalid game code or name");
            }
            const data = await res.json();
            console.log(data)
            const {playerId} = data;

            navigate(`/game/${gameCode.trim()}`,{
                state: {playerId, playerName: playerName.trim()},
            })
        }catch (err){
            console.error(err);
            if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
                 setError("Cannot connect to server. Is the backend running?");
            } else {
                 setError(err.message);
            }
        } finally{
            setLoading(false);
        }
       
    }
    return ( 
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-6">
            <div className="bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/10 space-y-6">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white">Join the Action</h2>
                    <p className="text-gray-400 mt-2">Enter your details to enter the arena.</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Game Code</label>
                        <input 
                            className="w-full p-4 bg-gray-900/50 border border-gray-600 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none transition text-center text-lg tracking-widest font-mono"
                            placeholder="CODE"
                            value={gameCode}
                            onChange={(e) =>setGameCode(e.target.value)}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Your Name</label>
                        <input
                            className="w-full p-4 bg-gray-900/50 border border-gray-600 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none transition text-center text-lg"
                            placeholder="Enter Name"
                            value={playerName}
                            onChange={(e)=> setPlayerName(e.target.value)}
                        />
                    </div>
                </div>

                {error &&(
                    <div className="bg-red-500/20 border border-red-500 text-red-200 p-3 rounded-lg text-sm text-center animate-shake">
                        {error}
                    </div>
                )}

                <button
                    onClick={joinGame}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold p-4 rounded-lg shadow-lg transition transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Joining...
                        </span>
                    ) : "Join Game"}
                </button>
            </div>

    </div> );
}
 
export default PlayerJoinGame;
