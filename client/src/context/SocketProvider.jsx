import React, {useMemo} from "react"
import {io} from "socket.io-client"
import { createContext } from "react"

const SocketContext = createContext(null);

export const useSocket = ()=>{
    return React.useContext(SocketContext)
}

export const SocketProvider = (props)=>{
    const socket = useMemo(()=> io("localhost:8000"), [])

    return(
        <SocketContext.Provider value={{socket}}>
            {props.children}
        </SocketContext.Provider>
    )
}