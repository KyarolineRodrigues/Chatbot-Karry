// This component is used to display the chat interface of the chatbot UI

import { useEffect, useRef } from "react";

const Chat = ({
  username,
  messages,
  input,
  loading,
  setInput,
  sendMessage,
  clearChat,
}) => {
  const chatEndRef = useRef(null);

  // Effect to scroll the chat to the latest message automatically
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    // Outer container for the entire chat UI
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      {/* Chatbox container */}
      <div className="w-full max-w-lg bg-gray-800 rounded-lg shadow-lg p-4 flex flex-col h-[80vh]">

        {/* Chatbot title and user name display */}
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold">Chatbot</h1>
          <span className="text-sm text-gray-300">User: {username}</span>
        </div>

        {/* Clear chat button */}
        <button
          className="mb-2 p-1 bg-red-500 hover:bg-red-600 rounded"
          onClick={clearChat}
        >
          Clear Chat
        </button>

        {/* Chat message display area */}
        <div className="flex-1 overflow-y-auto space-y-2 p-2">
          {/* Loop through messages and display each one */}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Message bubble with different styling for user and bot */}
              <div
                className={`p-2 rounded-lg max-w-xs ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-700 text-white"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Show a "Typing..." message while waiting for the bot response */}
          {loading && (
            <div className="flex justify-start">
              <div className="p-2 rounded-lg bg-gray-700 text-white max-w-xs animate-pulse">
                Typing...
              </div>
            </div>
          )}

          {/* Invisible element at the bottom to enable auto-scroll */}
          <div ref={chatEndRef} />
        </div>

        {/* Input area for user to type messages */}
        <div className="flex mt-2">
          <input
            type="text"
            className="flex-1 p-2 rounded-l-lg bg-gray-700 text-white focus:outline-none"
            value={input} // Controlled input for user message
            onChange={(e) => setInput(e.target.value)} // Update input state on change
            onKeyDown={(e) => e.key === "Enter" && sendMessage()} // Send message on Enter key press
            placeholder="Type a message..." // Placeholder text inside input
          />

          {/* Send button */}
          <button
            className="bg-blue-500 hover:bg-blue-600 p-2 rounded-r-lg"
            onClick={sendMessage}
            disabled={loading}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
