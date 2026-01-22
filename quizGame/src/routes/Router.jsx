import {createBrowserRouter} from "react-router-dom"
import RolePageSelect from "../components/RolePageSelect"
import HostCreateQuizAndGame from "../components/HostCreateQuizAndGame"
import PlayerJoinGame from "../components/PlayerJoinGame"
import GamePage from "../components/GamePage"

const router = createBrowserRouter([
    {
        path :"/",
        element: <RolePageSelect />
    },
    {
        path : "/host",
        element: <HostCreateQuizAndGame />
    },
    {
        path : "/player",
        element: <PlayerJoinGame />
    },
    {
        path : "/game/:gameCode",
        element: <GamePage />
    }
])
export default router;