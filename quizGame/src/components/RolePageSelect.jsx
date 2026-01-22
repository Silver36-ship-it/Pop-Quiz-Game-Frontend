import {useNavigate} from "react-router-dom";

const RolePageSelect = () => {
    const navigate = useNavigate();
    return ( 
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-6">
            <div className="space-y-8 text-center bg-gray-800/80 backdrop-blur-md p-10 rounded-2xl shadow-2xl border border-white/10 w-full max-w-md">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">POP QUIZ</h1>
                    <p className="text-gray-400 mt-2 text-lg">Choose your destiny</p>
                </div>

                <div className="flex flex-col gap-4">
                    <button
                        onClick={()=> navigate("/host")}
                        className="w-full bg-blue-600 hover:bg-blue-700 p-4 rounded-xl font-bold text-xl shadow-lg transition transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 group"
                    >
                         <svg className="w-6 h-6 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                        I am the Host
                    </button>
                    <button
                        onClick={()=> navigate("/player")}
                        className="w-full bg-green-600 hover:bg-green-700 p-4 rounded-xl font-bold text-xl shadow-lg transition transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 group"
                    >
                         <svg className="w-6 h-6 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        I am a Player
                    </button>
                </div>
            </div>
    </div> );
}
 
export default RolePageSelect;