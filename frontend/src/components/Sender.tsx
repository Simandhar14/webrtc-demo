// @ts-ignore
import React, { useEffect, useRef } from "react";

const Sender = () => {
  const socketRef = useRef(null);
  const pcRef = useRef(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("✅ Connected as sender");
      socket.send(JSON.stringify({ type: "sender" }));
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      console.log("📩 Sender received:", message.type);

      if (message.type === "createAnswer") {
        console.log("✅ Received answer from receiver");
        await pcRef.current?.setRemoteDescription(
          new RTCSessionDescription(message.sdp)
        );
        console.log("🔗 Connection established!");
      } else if (message.type === "iceCandidate") {
        console.log("🧊 Adding ICE candidate");
        await pcRef.current?.addIceCandidate(message.candidate);
      }
    };

    socket.onerror = (err) => console.error("Socket error:", err);
    socket.onclose = () => console.log("Socket closed");

    return () => socket.close();
  }, []);

  const startSendingVideo = async () => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.error("Socket not connected");
      return;
    }

    console.log("🎥 Creating offer...");
    const pc = new RTCPeerConnection();
    pcRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.send(
          JSON.stringify({ type: "iceCandidate", candidate: event.candidate })
        );
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    // Always send SDP as an object with { type, sdp }
    socket.send(
      JSON.stringify({
        type: "createOffer",
        sdp: { type: offer.type, sdp: offer.sdp },
      })
    );
    console.log("📤 Offer sent to receiver");
  };

  return (
    <div>
      <h2>Sender</h2>
      <button onClick={startSendingVideo}>Send video</button>
    </div>
  );
};

export default Sender;
