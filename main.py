# from fastapi import FastAPI
# from pydantic import BaseModel
# import openai
# import os
# from dotenv import load_dotenv
# from fastapi.middleware.cors import CORSMiddleware


# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # Load environment variables
# load_dotenv()

# app = FastAPI()

# # Set your OpenAI API key
# openai.api_key = os.getenv("OPENAI_API_KEY")

# class ChatRequest(BaseModel):
#     message: str

# @app.get("/")
# def home():
#     return {"message": "Chatbot is running!"}

# @app.post("/chat")
# def chat(request: ChatRequest):
#     try:
#         response = openai.ChatCompletion.create(
#             model="gpt-3.5-turbo",
#             messages=[{"role": "user", "content": request.message}]
#         )
#         return {"reply": response["choices"][0]["message"]["content"]}
#     except Exception as e:
#         return {"error": str(e)}



from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import difflib
import json
from datetime import datetime,timezone # To timestamp each message
from fastapi.responses import JSONResponse 


# ✅ First, create the FastAPI instance
app = FastAPI()


from pymongo import MongoClient # To store chat history in MongoDB

client = MongoClient("mongodb://localhost:27017/") # Connect to MongoDB
db = client["chatbot_db"] # Create or connect to a database
messages_collection=db["messages"] # Create or connect to a collection

# ✅ Then, add CORS middleware (Allows frontend to communicate with backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)


# ✅ Define a dictionary of possible responses
responses = {
    "hello": ["Hi there!", "Hello!", "Hey!"],
    "how are you": ["I'm just a bot, but I'm good!", "Doing great! How about you?"],
    "name": ["I'm your chatbot Karry!", "You can call me Karry!"],
    "bye": ["Goodbye!", "See you later!", "Take care!"],
    "thanks": ["You're welcome!", "No problem!", "Happy to help!"],
    "hi": ["Hello!", "Hi there!", "Hey!"],
}

# ✅ Define a function to get the best match for user input
def get_best_match(user_input:str):
    user_input=user_input.lower()
    possible_matches=difflib.get_close_matches(user_input,responses.keys(),n=1,cutoff=0.6)
    return possible_matches[0] if possible_matches else None



def preprocess_input(user_input:str):
    slang_map={
        "tnx": "thanks",
        "thx": "thanks",
        "u": "you",
        "r": "are",
        "ur": "your",
        "how r u": "how are you",
        "helo": "hello",
        "bye bye": "bye",
        "bbye": "bye",
        "cya": "bye",
        "btw": "by the way",
        "omg": "oh my god",
        "lol": "laughing out loud",
    }
    return slang_map.get(user_input.lower().strip(),user_input.lower().strip())


# ✅ function to store msg with timestamp into json file
def log_msg(sender,message):
    log_entry={
        "timestamp":datetime.now().isoformat(), #current time in readable format
        "sender":sender, #user or bot
        "message":message #actual message
    }

    try:
         # ✅ Open the JSON file to read existing logs and append the new one
        with open("chat_logs.json", "r+") as file:
            data=json.load(file) #Load existing chat history
            data.append(log_entry) # Add the new entry
            file.seek(0)  # Move file pointer to start
            json.dump(data,file,indent=4)  # Write back updated log    
    except FileNotFoundError:
        # ✅ If the file doesn't exist, create it and write the new log entry
        with open("chat_logs.json", "w") as file:
            json.dump([log_entry],file,indent=4)

class MessageRequest(BaseModel):
    message: str
    user:str #added user field


# ✅ Home route to check if server is running
@app.get("/")
def home():
    return {"message":"Fastapi server is running"}


# ✅ Chat route to handle incoming messages
@app.post("/chat")
async def chat(request:MessageRequest):
    user_input=preprocess_input(request.message)
    log_msg("user",user_input)
    best_match = get_best_match(user_input)

    if best_match:
        bot_response=random.choice(responses[best_match])
    else:
        bot_response="sorry,i didnt get that.can u rephrase?"

    log_msg("bot",bot_response)

    # store the message in MongoDB
    messages_collection.insert_one({
        "sender":"user",
        "user":request.user, #save user name
        "message":request.message, 
        "timestamp":datetime.now(timezone.utc)
    })
    # store the bot response in MongoDB
    messages_collection.insert_one({
        "sender":"bot",
        "user":request.user, #save user name
        "message":bot_response,
        "timestamp":datetime.now(timezone.utc)
    })
    
    return {"reply":bot_response}
    # Simple test response



from fastapi import Query
# Define a GET route to retrieve all stored messages
@app.get("/messages")
async def get_message():
    messages=list(messages_collection.find(
        {"user":user}, # Filter messages by user
        {"_id":0} 
     ))

    return {"messages":messages}     


@app.delete("/messages")
async def clear_messages():
    # messages_collection.delete_many({})# Clear all messages from the mongodb collection
    return JSONResponse(content={"message": "Frontend chat cleared. Messages in DB are untouched."})




# ✅ Run FastAPI using this command:
# uvicorn main:app --reload

