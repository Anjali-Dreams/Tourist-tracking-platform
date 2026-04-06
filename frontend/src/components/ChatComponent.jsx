import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../App.css'; // We'll add chat styles here

import { API_URL } from '../config';

const ChatComponent = ({ user, chatWith, socket }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef(null);

    // Conversation ID is always the Tourist's ID
    // If current user is tourist, it's their ID.
    // If admin is chatting, 'chatWith' is the tourist.
    const conversationId = user.role === 'tourist' ? user._id : chatWith?._id;
    const chatPartnerName = user.role === 'tourist' ? 'Support' : chatWith?.username;

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    // Fetch history and join room
    useEffect(() => {
        if (!conversationId || (user.role === 'admin' && !chatWith)) return;

        const fetchMessages = async () => {
            try {
                const { data } = await axios.get(
                    `${API_URL}/api/chat/${conversationId}`,
                    {
                        headers: { Authorization: `Bearer ${user.token}` },
                    }
                );
                setMessages(data);
            } catch (error) {
                console.error('Error fetching chat history:', error);
            }
        };

        if (isOpen || user.role === 'admin') {
            fetchMessages();
            socket.emit('join-chat', conversationId);
        }

        const handleReceiveMessage = (message) => {
            if (message.conversationId === conversationId) {
                setMessages((prev) => [...prev, message]);
            }
        };

        socket.on('receive-message', handleReceiveMessage);

        return () => {
            socket.off('receive-message', handleReceiveMessage);
        };
    }, [conversationId, isOpen, user, chatWith, socket]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !conversationId) return;

        const messageData = {
            conversationId,
            senderId: user._id,
            senderRole: user.role,
            senderName: user.username,
            message: newMessage,
        };

        socket.emit('send-message', messageData);
        setNewMessage('');
    };

    // Render logic
    if (user.role === 'tourist') {
        return (
            <div className={`chat-widget ${isOpen ? 'open' : ''}`}>
                <div className="chat-header" onClick={() => setIsOpen(!isOpen)}>
                    <span>Chat with Support</span>
                    <span>{isOpen ? '−' : '+'}</span>
                </div>
                {isOpen && (
                    <div className="chat-body">
                        <div className="messages-list">
                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`message ${msg.senderId === user._id ? 'own' : 'other'
                                        }`}
                                >
                                    <p>{msg.message}</p>
                                    <span className="timestamp">
                                        {new Date(msg.timestamp).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </span>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                        <form className="chat-input" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                            />
                            <button type="submit">Send</button>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    // Admin View (Embedded)
    if (!chatWith) return <div className="chat-placeholder">Select a user to chat</div>;

    return (
        <div className="chat-panel">
            <div className="chat-header">
                <span>Chat with {chatPartnerName}</span>
            </div>
            <div className="chat-body">
                <div className="messages-list">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`message ${msg.senderId === user._id ? 'own' : 'other'
                                }`}
                        >
                            <p>{msg.message}</p>
                            <span className="timestamp">
                                {new Date(msg.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <form className="chat-input" onSubmit={handleSendMessage}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                    />
                    <button type="submit">Send</button>
                </form>
            </div>
        </div>
    );
};

export default ChatComponent;
