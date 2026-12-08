import requests
import os

def test_api():
    endpoint = os.environ.get("AZURE_AI_ENDPOINT")
    api_key = os.environ.get("AZURE_AI_API_KEY")
    model = os.environ.get("AZURE_AI_MODEL", "DeepSeek-V4-Pro")
    if not endpoint or not api_key:
        raise RuntimeError("AZURE_AI_ENDPOINT and AZURE_AI_API_KEY must be set")

    url = f"{endpoint.rstrip('/')}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
        "api-key": api_key,
    }

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": "Hello! What model are you?"}
        ]
    }

    try:
        response = requests.post(url, headers=headers, json=payload)
        print(f"Status Code: {response.status_code}")
        print(response.text)
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
