import os
import urllib.request

DEPS = {
    "react.production.min.js": "https://unpkg.com/react@18.2.0/umd/react.production.min.js",
    "react-dom.production.min.js": "https://unpkg.com/react-dom@18.2.0/umd/react-dom.production.min.js",
    "babel.min.js": "https://unpkg.com/@babel/standalone@7.24.0/babel.min.js"
}

def main():
    js_dir = os.path.join(os.path.dirname(__file__), "js")
    if not os.path.exists(js_dir):
        os.makedirs(js_dir)
        print(f"Created directory: {js_dir}")

    for filename, url in DEPS.items():
        dest = os.path.join(js_dir, filename)
        if os.path.exists(dest):
            print(f"{filename} already exists. Skipping download.")
            continue
        
        print(f"Downloading {filename} from {url}...")
        try:
            urllib.request.urlretrieve(url, dest)
            print(f"Successfully downloaded {filename}!")
        except Exception as e:
            print(f"Error downloading {filename}: {e}")

if __name__ == "__main__":
    main()
