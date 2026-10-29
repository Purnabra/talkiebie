import React from 'react'
import AudioControl from "./AudioControl"
const ConvMessage = ({ html, scrollEl }) => {

    const formatter = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' });
    console.log(html);
    // console.log(scrollEl.current)

    return (
        <div className="convemessages" style={{ background: "#0f0f0f", scrollbarWidth: "none" }} id="scrollEl" ref={scrollEl} >
            <div className="dateofm middle">
                <p>2022/11/03</p>
            </div>
            {/*  <div className="middle">
                <p><img src="./img/missed-video-call_118917.png" alt="" /> Appel vocal manqué à 12:24 PM</p>
            </div>*/}


            {html.map((item, index) => {
                if (item.type === 'sender') {

                    // console.log();

                    return <div key={index} className="senderContainer arrowm">
                        <div className="sender mepop">

                            {(item.mode == 'audio') ? <AudioControl audioFileName={`https://carried-overturn-joystick.ngrok-free.dev/${item.message}.ogg`} /> : <div className="thereply">
                                <p>{item.message}</p>
                                <div className="time">
                                    <p>{formatter.format(new Date(item.time))}</p>
                                </div>

                                <div className="react rightr">
                                    <img src="/img/icons8-happy-96.png" alt="" />
                                </div>




                            </div>}

                        </div>

                    </div>
                }
                else if (item.type === 'receiver') {

                    return <div key={index} className="receiverContainer arrowm">
                        <div className="reciver mepop">


                            {(item.mode == 'audio') ? <AudioControl audioFileName={`https://carried-overturn-joystick.ngrok-free.dev/${item.message}.ogg`} /> : <div className="thereply">
                                <p>{item.message}</p>
                                <div className="time">
                                    <p>{formatter.format(new Date(item.time))}</p>
                                </div>
                                {/*<div className="emoji">
                                    <img src="/img/1000522-new-thinking-emoji-free-icon-hq.png" alt="" />
                                </div>*/}

                                <div className="react leftr">
                                    <img src="/img/icons8-happy-96.png" alt="" />
                                </div>
                            </div>}
                        </div>
                    </div>

                }


            })}

        </div>
    )
}

export default ConvMessage