import http.server
import socketserver
import urllib.parse
import json
import sys
import time
import socket
import requests

# FORCE IPv4 (Fixes [Errno 65] No route to host on macOS)
import requests.packages.urllib3.util.connection as urllib3_cn
def allowed_gai_family():
    return socket.AF_INET
urllib3_cn.allowed_gai_family = allowed_gai_family

try:
    import youtube_transcript_api
    from youtube_transcript_api import YouTubeTranscriptApi
except ImportError:
    print("Error: youtube-transcript-api is not installed.")
    print("Please run: pip3 install youtube-transcript-api")
    sys.exit(1)

PORT = 8080


class ProxyRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)

        # Handle the transcript API endpoint
        if parsed_path.path == '/api/transcript':
            query_components = urllib.parse.parse_qs(parsed_path.query)
            video_id = query_components.get("videoId", [None])[0]

            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()

            if not video_id:
                print(f"⚠️  Transcript Request received but Missing videoId parameter.")
                self.wfile.write(json.dumps({"error": "Missing videoId parameter"}).encode())
                return

            print(f"🔍 Fetching transcript for video: {video_id} ...")
            try:
                fetched = None
                last_err = None
                
                # Robust retrieval session
                session = requests.Session()
                session.headers.update({
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                    'Accept-Language': 'cs-CZ,cs;q=0.9,en;q=0.8'
                })

                # Retry loop (3 attempts)
                for attempt in range(1, 4):
                    try:
                        # Use session with YouTubeTranscriptApi
                        ytt_api = YouTubeTranscriptApi(http_client=session)
                        transcript_list = ytt_api.list(video_id)
                        
                        try:
                            # Try Czech then English
                            transcript = transcript_list.find_transcript(['cs', 'en'])
                            print(f"   ✅ Attempt {attempt}: Found transcript: {transcript.language}")
                        except Exception:
                            # Fallback to absolute first available
                            transcript = next(iter(transcript_list))
                            print(f"   ⚠️ Attempt {attempt}: Using fallback language: {transcript.language}")
                        
                        fetched = transcript.fetch()
                        break # Success!
                    except Exception as e:
                        # Direct fetch fallback if list fails
                        try:
                            ytt_api = YouTubeTranscriptApi(http_client=session)
                            fetched = ytt_api.fetch(video_id, languages=['cs', 'en'])
                            print(f"   ✅ Attempt {attempt}: Direct fetch success.")
                            break
                        except Exception as e2:
                            last_err = e2
                            print(f"   ⏳ Attempt {attempt} failed: {str(e2)}")
                            if attempt < 3:
                                wait = attempt * 2 # Exponential-ish backoff
                                time.sleep(wait)
                
                if not fetched:
                    raise last_err or Exception("Nepodařilo se získat přepis videa.")

                # Process snippets
                snippets = list(fetched)
                full_text = " ".join([s['text'] if isinstance(s, dict) else s.text for s in snippets])

                # Calculate duration
                duration_seconds = 0
                if snippets:
                    try:
                        last = snippets[-1]
                        start = last['start'] if isinstance(last, dict) else last.start
                        dur = last['duration'] if isinstance(last, dict) else last.duration
                        duration_seconds = int(start + dur)
                    except Exception:
                        pass

                print(f"   🎉 Successfully retrieved {len(full_text)} characters.")
                response = {"videoId": video_id, "transcript": full_text, "duration_seconds": duration_seconds}
            except Exception as e:
                err_msg = str(e)
                if "NameResolutionError" in err_msg or "Failed to resolve" in err_msg:
                    err_msg = "Chyba připojení k YouTube. Zkontroluj internet nebo vypni VPN."
                print(f"   ❌ FAILED: {err_msg}")
                response = {"error": err_msg}

            self.wfile.write(json.dumps(response).encode())
            return

        # Serve static files normally
        return super().do_GET()

    def log_message(self, format, *args):
        # Only log API calls
        try:
            log_str = str(args[0]) if args else ""
            if '/api/' in log_str:
                super().log_message(format, *args)
        except Exception:
            pass


class ThreadingSimpleServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    pass


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    try:
        # Use localhost for standard local development binding
        with ThreadingSimpleServer(("127.0.0.1", PORT), ProxyRequestHandler) as httpd:
            print(f"✅ SUMMARAI Server is ACTIVE at http://localhost:{PORT}")
            print(f"   Status: Listening for transcription requests.")
            print("   Note: Keep this terminal window open.\n")
            httpd.serve_forever()
    except OSError as e:
        if e.errno == 48:
            print(f"❌ Port {PORT} is already in use.")
            print("   Kill process: lsof -ti:8080 | xargs kill -9")
        else:
            print(f"❌ Error: {e}")

