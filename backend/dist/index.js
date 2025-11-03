"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//@ts-ignore
const ws_1 = require("ws");
const wss = new ws_1.WebSocketServer({ port: 8080 });
let senderSocket = null;
let receiverSocket = null;
wss.on("connection", function connection(ws) {
    console.log("New client connected");
    ws.on("message", function message(data) {
        const message = JSON.parse(data.toString());
        if (message.type === "sender") {
            console.log("Sender connected");
            senderSocket = ws;
        }
        else if (message.type === "receiver") {
            console.log("Receiver connected");
            receiverSocket = ws;
        }
        else if (message.type === "createOffer") {
            if (ws !== senderSocket)
                return;
            console.log("Forwarding offer to receiver");
            receiverSocket === null || receiverSocket === void 0 ? void 0 : receiverSocket.send(JSON.stringify({ type: "createOffer", sdp: message.sdp }));
            console.log("Offer forwarded");
        }
        else if (message.type === "createAnswer") {
            if (ws !== receiverSocket)
                return;
            console.log("Forwarding answer to sender");
            senderSocket === null || senderSocket === void 0 ? void 0 : senderSocket.send(JSON.stringify({ type: "createAnswer", sdp: message.sdp }));
            console.log("Answer forwarded");
        }
        else if (message.type === "iceCandidate") {
            if (ws === senderSocket) {
                receiverSocket === null || receiverSocket === void 0 ? void 0 : receiverSocket.send(JSON.stringify({ type: "iceCandidate", candidate: message.candidate }));
            }
            else if (ws === receiverSocket) {
                senderSocket === null || senderSocket === void 0 ? void 0 : senderSocket.send(JSON.stringify({ type: "iceCandidate", candidate: message.candidate }));
            }
        }
    });
});
