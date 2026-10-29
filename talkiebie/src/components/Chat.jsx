import React, { useContext, useState, useEffect, useRef } from 'react';
import AppContext from '../context/AppContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ChatList from './ChatList';
import ChatRoom from './ChatRoom';

import Content from './Content';
import { creators } from '../data/creators';

import "../assets/css/Chat.css";

const Chat = () => {
    const [isChatOpen, setIsChatOpen] = useState(false);
    const {
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        subscribedIds
    } = useContext(AppContext);


    //  console.log(data);



    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);

    const handleSelectUser = (user) => {
        setSelectedUser(user);
        setMessages([
            { id: 1, sender: 'them', text: `Hey! This is ${user.name}.`, time: '10:00 PM' },
            { id: 2, sender: 'me', text: 'Hi there! 👋', time: '10:02 PM' },
        ]);
    };

    const handleSendMessage = (text) => {
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now(),
                sender: 'me',
                text,
                time: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                }),
            },
        ]);
    };

    return (
        <>
            <div className="app">
                <Navbar
                    onMenuClick={() => setSidebarOpen(prev => !prev)}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />

                <div className="app-body">
                    <Sidebar
                        open={sidebarOpen}
                        onClose={() => setSidebarOpen(false)}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        subscribedCreators={creators.filter((c) =>
                            subscribedIds.includes(c.id)
                        )}

                        sidebarOpen={sidebarOpen}
                        setIsOpen={setIsChatOpen}
                    />

                    <main className="chat-layout">
                        <div className="feed-column chat-list-pane" >
                            <ChatList
                                selectedUserId={selectedUser?.id}
                                onSelectUser={handleSelectUser}

                                isChatOpen={isChatOpen}

                            />
                        </div>

                        <div className="creators-column-chat-layout chat-room-pane" style={{ borderRight: "1px solid #282828", background: "#0f0f0f", height: "100%" }} >

                            {/*<ChatRoom
                                selectedUser={selectedUser}
                                messages={messages}
                                onSendMessage={handleSendMessage}
                            />*/}
                            {<Content />}
                        </div>
                        <div style={{ width: "40px", background: "#0f0f0f" }}></div>
                    </main>
                </div>
            </div>
        </>
    );
};

export default Chat;