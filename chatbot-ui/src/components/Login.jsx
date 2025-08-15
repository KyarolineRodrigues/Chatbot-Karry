// This component is used to handle the login functionality of the chatbot UI
const Login=({username,setUsername,handleLogin})=>{
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
            <form onSubmit={handleLogin} className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <h2 className="text-xl mb-4 font-bold text-center">
                    Login
                    </h2>
                    <input type="text"
                    placeholder="Enter your name"
                    value={username}
                    onChange={(e)=>setUsername(e.target.value)}
                    className="w-full p-2 mb-4 rounded bg-gray-700 text-white focus:outline-none"/>
                    <button type="submit"
                    className="w-full p-2 bg-blue-500 hover:bg-blue-600 rounded text-white font-bold">
                        Login
                    </button>
            </form>
        </div>
    );
};

export default Login;