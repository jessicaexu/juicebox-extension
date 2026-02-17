# Chrome Extension + OpenAI Backend (Starter)

This project includes:

- A Chrome extension that reads text from the current page DOM
- A backend API that forwards the page text to OpenAI
- A Chrome side panel UI that shows the AI response

## Structure

- `extension/` Chrome extension (Manifest V3 + side panel)
- `backend/` Node.js API server

## 1) Backend setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create `.env`:

```bash
cp .env.example .env
```

3. Put your key in `.env`:

```env
OPENAI_API_KEY=your_openai_api_key
PORT=3000
```

4. Start backend:

```bash
npm run dev
```

Backend runs at `http://localhost:3000`.

## 2) Load extension in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `extension/` folder

## 3) Use it

1. Open any webpage
2. Click the extension icon to open the side panel
3. Click **Analyze This Page**
4. The side panel will show the backend/OpenAI result

## Notes

- This starter sends `document.body.innerText` to the backend.
- Update the prompt/model in `backend/server.js` to match your use case.
- In production, lock down CORS and add auth/rate-limits.
