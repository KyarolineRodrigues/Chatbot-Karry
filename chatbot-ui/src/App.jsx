import { useState, useEffect,useRef} from "react";
//for managing chat messages, input field, auto-scroll.
import Chat from "./components/Chat";
import Login from "./components/Login";

const App = () => {
  const [messages, setMessages] = useState([]);                      // Store messages (user & bot)
  const [input, setInput] = useState("");                            // Store user input
  const [loading, setLoading] = useState(false);                     // Loading state to show when bot is typing
  const [username, setUsername] = useState("");                      //store current username
  const [loggedIn,setLoggedIn]=useState(false);                      //tracks if user is logged in
  const chatEndRef = useRef(null);                      // Ref for auto-scrolling to the end of chat

 

  // Fetch old messages from the backend when the component mounts
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/messages");//get msg from backend
        const data = await response.json();

        // Map and set fetched messages in the right format
        const formatted = data.messages.map((msg) => ({
          text: msg.message,
          sender: msg.sender,
        }));
        setMessages(formatted);                                       //set msg to the state
      } catch (error) {
        console.error("Error fetching chat history:", error);
      }
    };

    if (loggedIn) // Check if the user is logged in before fetching messages
      fetchMessages();                                               //wait until username is set
  }, [loggedIn,username]);                                                    //runs again if username changes




  // Send message function when user sends a message
  const sendMessage = async () => {

    if (!input.trim()) return;                                       // Don't send empty messages

    const userMessage = { text: input, sender: "user" };             // Create message object for user
    setMessages((prev) => [...prev, userMessage]);                   // Add user message to the chat

    setInput("");                                                    // Clear the input field

    setLoading(true);                                                // Show loading state while awaiting bot response

    try {
      // Send user message to FastAPI backend for bot reply
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: input,
          user:username,//send username to backend
         }),
      });

      const data = await response.json();// Parse response to get the bot's reply
      console.log("Bot reply;", data.reply)
      const botMessage = { text: data.reply, sender: "bot" };// Create message object for bot
      setMessages((prev) => [...prev, botMessage]);// Add bot's response to the chat
    } catch (error) {
      console.error("Error: ", error);

      setMessages((prev) => [...prev, { text: "Error connecting to chatbot", sender: "bot" }]);// Error message if connection fails
    } finally {
      setLoading(false);// Hide loading state after response
    }
  };
  const clearChat = async () => {
    try {
      await fetch("http://127.0.0.1:8000/messages", {
        method: "DELETE",
      });
      setMessages([]);//clear frontend state
    } catch (error) {
      console.error("error clearing chat history:", error);
    }
  };

  // Function to handle user login
  const handleLogin=(e)=>{
    e.preventDefault();//prevent page to reload
    if (username.trim()){
      setLoggedIn(true);//show chat
    }
  };

//if not logged in,show login form
  if(!loggedIn) {
    return (
      <Login 
      username={username} // Pass username state to Login component
      setUsername={setUsername} // Pass setUsername function to Login component
      handleLogin={handleLogin} // Pass handleLogin function to Login component
      />
    );
  }


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
    {loggedIn ? (
    <Chat
      username={username}
      messages={messages}
      input={input}
      loading={loading}
      chatEndRef={chatEndRef}
      setInput={setInput}
      sendMessage={sendMessage}
      clearChat={clearChat}
    />
  ) : (
    <Login 
    username={username} 
    setUsername={setUsername} 
    setLoggedIn={setLoggedIn} 
    />
  )}
  </div>
  );
};

// Export the App component so it can be used in other files
export default App;