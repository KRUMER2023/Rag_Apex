
import asyncio
from ollama import AsyncClient

ollama_client = AsyncClient(
    host="http://192.168.137.232:11434"
)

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


async def main():
    user_message = "write 50 word essay on peacock"

    response = await send_messages(user_message)

    print(response)


if __name__ == "__main__":
    asyncio.run(main())
