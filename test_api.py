import urllib.request
import urllib.parse
import json

key = 'AIzaSyCUtCxTj2Lb2JEZBBChxv39Of7roMwEmsc'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={key}'

payload = {
    "system_instruction": { "parts": [{ "text": "Test system instruction" }] },
    "contents": [{ "parts": [{ "text": "Hello" }] }]
}

data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        print("Status:", response.status)
        print("Response:", response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Response:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", e)
