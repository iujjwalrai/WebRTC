import React, {useState, useEffect} from 'react'
import { useCallback } from 'react';
import { useSocket } from '../context/SocketProvider';
import { useNavigate } from 'react-router-dom';
const Lobby = () => {
    const {socket} = useSocket();
    console.log(socket);
    const [email, setEmail] = useState("");
    const [room, setRoom] = useState("");
    const navigate = useNavigate();
    const handleSubmitForm = useCallback((e)=>{
        e.preventDefault();
        console.log("email", email, "room", room);
        socket.emit("room:join", {
            email, 
            room
        })
    }, [email, room, socket]);

    const handleJoinRoom = useCallback((data)=>{
        const {email, room} = data;
        navigate(`/room/${room}`)
    }, [navigate])


    useEffect(()=>{
        socket.on('room:join', handleJoinRoom);
        return ()=>{
            socket.off("room:join", handleJoinRoom);
        }
    }, [socket, handleJoinRoom])

  return (
    <div>
        <h1>Lobby</h1>
        <form onSubmit={handleSubmitForm}>
            <label htmlFor='email'>EmailId</label>
            <input type='email' id="email" value={email} onChange={(e)=>setEmail(e.target.value)}></input>
            <br></br>
            <br></br>
            <label htmlFor='room'>Enter Room Id</label>
            <input type='text' id="room" value={room} onChange={(e)=> setRoom(e.target.value)}></input>
            <br></br>
            <br></br>
            <button>Join Room</button>
        </form>
    </div>
  )
}

export default Lobby