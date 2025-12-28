import React, {useEffect, useCallback, useState} from 'react'
import { useSocket } from '../context/SocketProvider'
import peer from "../service/Peer";

const Room = () => {
    const {socket} = useSocket();
    const [remoteSocketId, setRemoteSocketId] = useState(null);
    const [myStream, setMyStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const handleUserJoined = useCallback(({email, id})=>{
        console.log(`${email} joined the room `)
        setRemoteSocketId(id);
    }, [])

    const handleCallUser = useCallback(async ()=>{
        const stream = await navigator.mediaDevices.getUserMedia({audio: true, video: true});
        setMyStream(stream);
        stream.getTracks().forEach(track => {
            peer.peer.addTrack(track, stream);
        });
        const offer = await peer.getOffer();
        socket.emit("user:call", {
            to: remoteSocketId, offer
        })
    }, [remoteSocketId, socket])

    const handleIncomingCall = useCallback(async ({from, offer})=>{
        setRemoteSocketId(from);
        console.log("Incomgin call from , ",from , offer);
        const stream = await navigator.mediaDevices.getUserMedia({audio: true, video: true});
        setMyStream(stream);
        stream.getTracks().forEach(track => {
            peer.peer.addTrack(track, stream);
        });
        const ans = await peer.getAnswer(offer);
        socket.emit("call:accepted", {to: from, ans})
    }, [socket])

    const handleCallAccepted = useCallback(async ({from, ans})=>{
        await peer.setRemoteDescription(ans);
        console.log("Call Accepted");
    },[])

    // const handleNegoNeededIncoming = useCallback(async ({from, offer})=>{
    //     const ans = await peer.getAnswer(offer);
    //     socket.emit("peer:nego:done", {to: from, ans});
    // }, [socket])

    // const handleNegoNeededFinal = useCallback( async({ans})=>{
    //     await peer.setRemoteDescription(ans);
    // }, [])

    useEffect(()=>{
        socket.on('user:joined', handleUserJoined)
        socket.on("incoming:call", handleIncomingCall)
        socket.on("call:accepted", handleCallAccepted);
        // socket.on("peer:nego:needed", handleNegoNeededIncoming)
        // socket.on("peer:nego:final", handleNegoNeededFinal)
        return()=>{
            socket.off('user:joined', handleUserJoined)
            socket.off("incoming:call", handleIncomingCall)
            socket.off("call:accepted", handleCallAccepted);
            // socket.off("peer:nego:needed", handleNegoNeededIncoming)
            // socket.off("peer:nego:final", handleNegoNeededFinal)
        }
    }, [socket, handleUserJoined, handleIncomingCall, handleCallAccepted]);

    // const handleNegoNeeded = useCallback(
    //     async()=>{
    //         const offer = await peer.getOffer();
    //         socket.emit("peer:nego:needed", {offer, to: remoteSocketId});
    //     }, [socket, remoteSocketId])

    // useEffect(()=>{
    //     peer.peer.addEventListener("negotiationneeded", handleNegoNeeded);
    //     return ()=>{
    //         peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded);
    //     }
    // }, [handleNegoNeeded, remoteSocketId])

    useEffect(() => {
        const handleTrack = (event) => {
            setRemoteStream(event.streams[0]);
        };

        peer.peer.addEventListener("track", handleTrack);

        return () => {
            peer.peer.removeEventListener("track", handleTrack);
        };
    }, []);
    
    
    useEffect(() => {
        peer.peer.onicecandidate = (event) => {
            if (event.candidate && remoteSocketId) {
            socket.emit("ice:candidate", {
                to: remoteSocketId,
                candidate: event.candidate,
            });
            }
        };
    }, [socket, remoteSocketId]);


    useEffect(() => {
        socket.on("ice:candidate", async ({ candidate }) => {
            try {
            await peer.peer.addIceCandidate(candidate);
            } catch (err) {
            console.error("Error adding ICE candidate:", err);
            }
        });

        return () => {
            socket.off("ice:candidate");
        };
    }, [socket]);


    
    // Note: sendStream is now only called manually via button click or when explicitly needed
    // Tracks are added before offer/answer creation to prevent unnecessary renegotiation

  return (
    <div>
        <h1>Room Page</h1>
        <h4>{remoteSocketId ? "Connected" : "No one in the room"}</h4>
        {
            remoteSocketId && <button onClick={handleCallUser}>Call</button>
        }
        {
            myStream && (<> <h1>My Stream</h1>
            <video ref={(video)=>{
                if (video){
                    video.srcObject = myStream
                }
            }}  autoPlay
            muted
            playsInline
            style={{ width: "300px", height: "300px" }}></video>
        </>)}


        {
            remoteStream && (<> <h1>Remote Stream</h1>
            <video ref={(video)=>{
                if (video){
                    video.srcObject = remoteStream
                }
            }}  autoPlay
            playsInline
            style={{ width: "300px", height: "300px" }}></video>
        </>)}
    </div>
  )
}

export default Room