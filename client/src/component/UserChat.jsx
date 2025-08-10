import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ChatWithAdmin({ onLogout }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail");
  const adminEmail = "admin@vaidcare.com"; // change to your admin email

  useEffect(() => {
    const fetchMessages = async () => {
     
      const res = await axios.get(`http://localhost:5000/chat/${userEmail}`);
          setMessages(res.data);
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 2000); // Refresh every 2s
    return () => clearInterval(interval);
  }, [userEmail]);

 const handleSendMessage = () => {
  if (!newMessage.trim()) return;
  
  fetch('http://localhost:5000/chat/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender_email: userEmail,
      receiver_email: 'admin@vaidcare.com',
      message: newMessage
    })
  })
    .then(res => res.json())
    .then(() => {
      setChatMessages(prev => [
        ...prev,
        { sender_email: userEmail, message: newMessage }
      ]);
      setNewMessage('');
    })
    .catch(err => console.error('Send error:', err));
};


  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 flex justify-between">
        <h1 className="cursor-pointer" onClick={() => navigate("/user")}>VaidCare</h1>
        <button onClick={onLogout}>Logout</button>
      </header>

      {/* Chat Window */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`mb-2 p-2 rounded max-w-xs ${
              msg.sender_email === userEmail ? "bg-blue-200 ml-auto" : "bg-gray-200"
            }`}
          >
            {msg.message}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 bg-white flex">
        <input
          className="flex-1 border rounded p-2 mr-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded"
          onClick={handleSendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
}
