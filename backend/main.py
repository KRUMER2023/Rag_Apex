from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama
from ollama import AsyncClient

ollama_client = AsyncClient(
    host="http://192.168.137.232:11434"
)

app = FastAPI()

# enable CORS to allow the frontend to acccess the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins = ["*"],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)

class ChatRequest(BaseModel):
    message : str
    session_id : str

async def send_messages(user_message):

    response = await ollama_client.chat(
        model="qwen2.5:3b",
        messages=[
            {
                "role": "user",
                "content": user_message
            }
        ]
    )

    return response.message.content
    

@app.post("/chat")
async def chat(request: ChatRequest):
    try : 
        response = await send_messages(request.message)
        return { "response" : response }
    
    except Exception as e :
        raise HTTPException( status_code = 500, detail = str(e) )
    


@app.get("/")
async def home():
    return { "message" : " The Chat Api is Running : /chat "}



    