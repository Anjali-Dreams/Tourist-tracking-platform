import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './AISafetyCompanion.css';

import { API_URL } from '../config';

const AISafetyCompanion = ({ user }) => {
    const [messages, setMessages] = useState([
        { sender: 'AI', text: "Hello! I'm your AI Safety Companion. Ask me about local laws, cultural risks, or safety protocols." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { sender: 'User', text: input };
        setMessages([...messages, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await axios.post(
                `${API_URL}/api/ai-safety/query`,
                { query: input },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );

            setMessages((prev) => [...prev, { sender: 'AI', text: data.response }]);
        } catch (error) {
            setMessages((prev) => [...prev, { sender: 'AI', text: "I'm having trouble connecting right now. Please try again later." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`ai-companion-container ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <button className="ai-toggle-btn" onClick={() => setIsOpen(true)}>
                    <span className="sparkle">✨</span> AI Safety
                </button>
            )}

            {isOpen && (
                <div className="ai-chat-box slide-up">
                    <div className="ai-header">
                        <div className="ai-title">
                            <span className="status-dot"></span>
                            AI Travel & Safety Planner
                        </div>
                        <button className="ai-close" onClick={() => setIsOpen(false)}>&times;</button>
                    </div>

                    <div className="ai-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`ai-message-bubble ${msg.sender === 'AI' ? 'ai' : 'user'}`}>
                                {msg.text}
                            </div>
                        ))}
                        {loading && <div className="ai-message-bubble ai loading">AI is thinking...</div>}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="ai-input-area" onSubmit={handleSend}>
                        <input
                            type="text"
                            placeholder="Ask for an itinerary, route, or safety tip..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                        <button type="submit" disabled={loading}>→</button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AISafetyCompanion;
