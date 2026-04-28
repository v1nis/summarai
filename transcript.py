from http.server import BaseHTTPRequestHandler
import urllib.parse
import json
from youtube_transcript_api import YouTubeTranscriptApi

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)
        query_components = urllib.parse.parse_qs(parsed_path.query)
        video_id = query_components.get("videoId", [None])[0]

        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()

        if not video_id:
            self.wfile.write(json.dumps({"error": "Missing videoId parameter"}).encode())
            return

        try:
            api = YouTubeTranscriptApi()
            
            # Try to get a specific language transcript, fallback to any available
            try:
                transcript_list = api.list(video_id)
                try:
                    transcript = transcript_list.find_transcript(['cs', 'en'])
                except Exception:
                    transcript = next(iter(transcript_list))
                fetched = transcript.fetch()
            except Exception:
                fetched = api.fetch(video_id)

            snippets = list(fetched)
            full_text = " ".join([s.get('text', '') if isinstance(s, dict) else s.text for s in snippets])

            # Calculate actual video duration
            duration_seconds = 0
            if snippets:
                try:
                    last = snippets[-1]
                    # Handle both dict and object types
                    start = last.get('start', 0) if isinstance(last, dict) else getattr(last, 'start', 0)
                    duration = last.get('duration', 0) if isinstance(last, dict) else getattr(last, 'duration', 0)
                    duration_seconds = int(start + duration)
                except Exception:
                    pass

            response = {
                "videoId": video_id, 
                "transcript": full_text, 
                "duration_seconds": duration_seconds
            }
        except Exception as e:
            response = {"error": str(e)}

        self.wfile.write(json.dumps(response).encode())
        return
