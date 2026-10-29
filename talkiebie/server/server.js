require('dotenv').config();
const { Router } = require('./routes/auth');
const { apiRouter } = require('./routes/apiRoute');
const http = require('http');
const path = require('path');
const fs = require('fs');

const fsprm = require('fs').promises;


const ffmpeg = require('fluent-ffmpeg');

const HOST = "0.0.0.0";



const { WebSocketServer } = require('ws');
const express = require('express');
const session = require('express-session');
const jwt = require('jsonwebtoken');
//const currentime = Date.now();

//console.log(crypto.randomUUID());


if (!fs.existsSync(path.join(__dirname, 'public', 'uploads'))) {

    fs.mkdirSync(path.join(__dirname, 'public', 'uploads'), { recursive: true });

}







//const fs
const app = express();

app.set('trust proxy', 1);
const PORT = process.env.APP_PORT;
const server = http.createServer(app);
const webSocketServer = new WebSocketServer({ server: server });
const connection = {};
const register_user = [];
const offline_messages = {};
let socketId = 0;
webSocketServer.on('connection', (ws) => {
    const id = ++socketId;
    console.log("CONNECTED:", id);
    ws.id = id;

    let audioStream = null;
    //  ws.send(JSON.stringify({ type: "success", message: "you Are Connected!!" }))
    ws.on('message', (data, isBinary) => {
        //     console.log(data.toString());
        if (isBinary) {
            if (!audioStream) {
                return;
            }


            audioStream.write(data);
            console.log("audio detected!!");
            return;
        }
        const jsonObj = JSON.parse(data.toString());
        console.log(jsonObj);


        if (jsonObj['type'] == 'register') {
            ws.authUser = { 'loginId': jsonObj['loginId'], 'chatId': jsonObj['chatId'] }
            if (!connection[ws.authUser['loginId']] || !connection[ws.authUser['loginId']][ws.authUser['chatId']]) {
                if (!connection[ws.authUser['loginId']]) connection[ws.authUser['loginId']] = {};
                connection[ws.authUser['loginId']][ws.authUser['chatId']] = ws;
            }
            return;
        }


        if (jsonObj["type"] === 'audio-start') {
            if (audioStream) { audioStream.end(); audioStream = null; return; }
            // if (!ws.id) ws.id = id;
            if (!ws.authUser) ws.authUser = { 'loginId': jsonObj['loginId'], 'chatId': jsonObj['chatId'] };

            if (!offline_messages[ws.authUser['chatId']] || !offline_messages[ws.authUser['chatId']][ws.authUser['loginId']]) {
                if (!offline_messages[ws.authUser['chatId']]) { offline_messages[ws.authUser['chatId']] = {} }


                if (!offline_messages[ws.authUser['chatId']][ws.authUser['loginId']]) { offline_messages[ws.authUser['chatId']][ws.authUser['loginId']] = []; }
            }
            if (!connection[ws.authUser['loginId']] || !connection[ws.authUser['loginId']][ws.authUser['chatId']]) {
                if (!connection[ws.authUser['loginId']]) connection[ws.authUser['loginId']] = {};
                connection[ws.authUser['loginId']][ws.authUser['chatId']] = ws;
            }

            ws.audioChunk = { tokenId: crypto.randomUUID() };
            audioStream = fs.createWriteStream(path.join(__dirname, 'public', 'uploads', `${ws.audioChunk.tokenId}.webm`));
            console.log("audio started!!");
            return;
        }
        if (jsonObj["type"] === 'audio-end') {
            if (!audioStream) return;
            // console.log()
            audioStream.end(() => {
                audioStream = null;


                if (fs.existsSync(path.join(__dirname, 'public', 'uploads', `${ws.audioChunk.tokenId}.webm`))) {

                    ffmpeg(path.join(__dirname, 'public', 'uploads', `${ws.audioChunk.tokenId}.webm`))
                        .noVideo()
                        .audioCodec("copy")
                        .format("ogg")
                        .save(path.join(__dirname, 'public', 'uploads', `${ws.audioChunk.tokenId}.ogg`))
                        .on("end", () => {

                            ws.send(JSON.stringify({ type: "audio", mode: "sender", token: ws.audioChunk.tokenId, time: Date.now() }));
                            if (connection[ws.authUser['chatId']] && connection[ws.authUser['chatId']][ws.authUser['loginId']]) {
                                connection[ws.authUser['chatId']][ws.authUser['loginId']].send(JSON.stringify({ type: "audio", mode: "receiver", token: ws.audioChunk.tokenId, time: Date.now() }));
                            }
                            else {

                                if (offline_messages[ws.authUser['chatId']] && offline_messages[ws.authUser['chatId']][ws.authUser['loginId']]) {
                                    offline_messages[ws.authUser['chatId']][ws.authUser['loginId']].push({ type: "receiver", mode: "audio", message: ws.audioChunk.tokenId, time: Date.now() })
                                }

                            }
                            console.log(`${ws.audioChunk.tokenId} webm to ogg Conversion Done`);




                            fs.unlinkSync(path.join(__dirname, 'public', 'uploads', `${ws.audioChunk.tokenId}.webm`));
                        })
                        .on("error", (err) => {
                            console.error("FFmpeg error:", err);
                        });


                }
                console.log("audio end!!");

            });
            return;
        }

        if (jsonObj["type"] === 'audio-terminate') {
            if (!audioStream) return;
            // console.log()
            audioStream.end(() => {
                audioStream = null;

                console.log("audio terminated!!");

            });




            return;
        }

        if (!offline_messages[ws.authUser['chatId']]) {
            offline_messages[ws.authUser['chatId']] = {}
        }
        if (!offline_messages[ws.authUser['chatId']][ws.authUser['loginId']]) {
            offline_messages[ws.authUser['chatId']][ws.authUser['loginId']] = [];
        }

        if (offline_messages[ws.authUser['loginId']] && offline_messages[ws.authUser['loginId']][ws.authUser['chatId']]) {
            ws.send(JSON.stringify({ type: "offlinemessage", data: offline_messages[ws.authUser['loginId']][ws.authUser['chatId']] }));
            offline_messages[ws.authUser['loginId']][ws.authUser['chatId']] = [];
        }



        if (jsonObj['type'] == "message") {

            // console.log(ws.authUser['chatId']);
            //  console.log(ws.authUser['loginId']);
            //  console.log(connection);

            if (connection[ws.authUser['chatId']] && connection[ws.authUser['chatId']][ws.authUser['loginId']]) {

                console.log("inside websocket");
                connection[ws.authUser['chatId']][ws.authUser['loginId']].send(JSON.stringify({ type: "message", message: jsonObj['message'], time: Date.now() }));


            }
            else {
                if (offline_messages[ws.authUser['chatId']] && offline_messages[ws.authUser['chatId']][ws.authUser['loginId']]) {
                    offline_messages[ws.authUser['chatId']][ws.authUser['loginId']].push({ type: "receiver", message: jsonObj['message'], time: Date.now() })
                }
            }
        }
        // console.log(offline_messages);
    }
    )
    ws.on('close', () => {
        // console.log(key);
        console.log(`connection ${ws.id} closed`);
        if (ws.authUser) {
            connection[ws.authUser['loginId']][ws.authUser['chatId']] = null;
            delete connection[ws.authUser['loginId']][ws.authUser['chatId']];
        }
    })
    ws.on('error', (err) => {
        console.log(err);
    })
})
webSocketServer.on('error', (err) => {
    console.log(err);
})
const cors = (req, res, next) => {

    const allowedOrigins = [
        "http://localhost:5173",
        "http://192.168.1.4:5173"
    ];



    const origin = req.headers.origin;
    /*  console.log(
          'CORS:',
          req.method,
          req.originalUrl,
          'Origin:',
          req.headers.origin
      );
  
  */



    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
    }

    // res.setHeader("Access-Control-Allow-Origin", "https://carried-overturn-joystick.ngrok-free.dev");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }

    /*  res.on('finish', () => {
          /*  console.log(
                'SENT CORS:',
                res.getHeader('Access-Control-Allow-Origin')
            );
      });*/
    next();
}
app.use(cors);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')))
app.use(express.urlencoded({ extended: false }));
app.use('/api', session({
    secret: process.env.APP_SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: true,

        httpOnly: true,
        sameSite: 'none'


    }
}))
const checkAuth = (req, res, next) => {

    //  console.log(req.session);
    if (!req.session.authorization) { return res.status(401).json({ status: false, message: 'Unauthorized' }); }
    const token = req.session.authorization['accessToken'];
    jwt.verify(token, process.env.APP_JWT_SECRET, (err, encoded) => {
        if (err) {
            return res.status(400).json({ status: false, message: err.toString() });
        }
        next();
    })
}

app.get('/test', (req, res) => {


    return res.status(200).send('ok');

})
app.use('/api', Router);
app.use('/api/user', checkAuth, apiRouter);
app.use((err, req, res, next) => {
    if (err) {
        console.log(err);
        return res.status(500).json({ message: err.toString() });
    }
    next();
})
server.listen(PORT, HOST, () => { console.log(`server is running on ${PORT}`) })






