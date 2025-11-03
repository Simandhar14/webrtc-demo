// @ts-ignore
import React, { useEffect, useRef } from "react";

const Receiver = () => {
  const socketRef = useRef(null);
  const pcRef = useRef(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("✅ Connected as receiver");
      socket.send(JSON.stringify({ type: "receiver" }));
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      console.log("📩 Receiver received:", message.type);

      if (message.type === "createOffer") {
        console.log("🟢 Received offer from sender");
        const pc = new RTCPeerConnection();
        pcRef.current = pc;

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.send(
              JSON.stringify({
                type: "iceCandidate",
                candidate: event.candidate,
              })
            );
          }
        };

        await pc.setRemoteDescription(new RTCSessionDescription(message.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        // Always send SDP as an object with { type, sdp }
        socket.send(
          JSON.stringify({
            type: "createAnswer",
            sdp: { type: answer.type, sdp: answer.sdp },
          })
        );
        console.log("📤 Sent answer back to sender");
      } else if (message.type === "iceCandidate") {
        await pcRef.current?.addIceCandidate(message.candidate);
        console.log("🧊 Added ICE candidate from sender");
      }
    };

    socket.onerror = (err) => console.error("Socket error:", err);
    socket.onclose = () => console.log("Socket closed");

    return () => socket.close();
  }, []);

  return <div>Receiver</div>;
};

export default Receiver;
