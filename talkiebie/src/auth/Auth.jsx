import React, { useState } from 'react';
import styles from "../assets/css/authStyle.module.css";
import Login from "./Login";
import Register from "./Register";
import Popup from '../components/Popup';
const Auth = () => {
    //console.log(styles);
    const [isLogin, setIsLogin] = useState(false);
    const [popup, setPopup] = useState(false);
    const [content, setContent] = useState("");
    const el = React.useRef(null);

    return (

        <>
            <div style={{ height: "60px" }}></div>

            <div align="center" className={styles['auth-container']}  >
                <Popup
                    popup={popup}
                    content={content}
                    progressBarRef={el}
                />
                <Register isLogin={isLogin} styles={styles} setIsLogin={setIsLogin} setPopup={setPopup} setContent={setContent} el={el} />
                <Login isLogin={isLogin} styles={styles} setIsLogin={setIsLogin} setPopup={setPopup} setContent={setContent} el={el} />
            </div>

        </>

    );
};

export default Auth;
