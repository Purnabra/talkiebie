import React from 'react'
import ConvMessage from "./ConvMessage";
import ConvHeader from "./ConvHeader";
import ConvFooter from "./ConvFooter";

import { useParams } from "react-router-dom";

//import Audio from "./Audio";
const Content = () => {

    const [html, setHtml] = React.useState([]);
    const scrollEl = React.useRef(null);
    const socketReady = React.useRef(null);
    const [audio, setAudio] = React.useState(false);
    const [footer, setFooter] = React.useState("flex");
    const [ws, setWs] = React.useState(null);

    const params = useParams();


    const [leftOptionsDisplay, setLeftOptionsDisplay] = React.useState("none");



    React.useEffect(() => {
        //console.log('hello world');


        socketReady.current = new Promise((resolve, reject) => {
            const webSocket = new WebSocket('ws://carried-overturn-joystick.ngrok-free.dev');
            setWs(webSocket);
            webSocket.onopen = () => {
                console.log("WebSocket connected");
                resolve(webSocket);
            };

            webSocket.onerror = (error) => {
                reject(error);
            };
        });
    }, [])

    // console.log(params);

    if (!params.id) {



        return (



            <div className="chat-room-empty" style={{ color: "#f0f1f6" }}>
                <h4>Select any Conversation or send a New Message</h4>
                <button className="chat-room-new-msg-btn">NEW MESSAGE</button>
            </div>



        )
    }



    return (
        <div className="conversation" style={{ position: "relative",/* background: "black" */ }}>
            <div style={{ position: "absolute", top: "61px", right: "10px", zIndex: '9999', background: "#3a3636", width: "249px", borderRadius: '6px', color: "white", fontSize: "0.8rem", border: "1px solid #505050", display: leftOptionsDisplay }} >


                <div style={{ width: "100%", height: "50px", borderBottom: "1px solid #505050", padding: "10px", }}>

                    @username



                </div>


                <div style={{ width: "100%", padding: "15px", }}>

                    Copy Link To Profile



                </div>


                <div style={{ width: "100%", padding: "15px", borderBottom: "1px solid #505050" }}>

                    Rename User



                </div>


                <div style={{ width: "100%", padding: "15px", }}>

                    Block



                </div>

                <div style={{ width: "100%", padding: "15px", }}>

                    Report



                </div>

            </div>

            <ConvHeader setLeftOptionsDisplay={setLeftOptionsDisplay} />
            {<ConvMessage html={html} scrollEl={scrollEl} />}
            {ws && <ConvFooter html={html} setHtml={setHtml} scrollEl={scrollEl} footer={footer} setFooter={setFooter} setAudio={setAudio} ws={ws} socketReady={socketReady} />}
            {/*audio && <Audio setFooter={setFooter} setAudio={setAudio} ws={ws} setHtml={setHtml} />*/}
        </div>
    )
}
export default Content