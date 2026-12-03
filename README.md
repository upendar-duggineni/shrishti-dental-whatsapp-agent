# 🦷 Srishti Dental WhatsApp Agent

An AI-powered, WhatsApp-style dental clinic assistant built for **Srishti Dental Clinic, Madhapur, Hyderabad**. The application simulates a clinic website with an interactive WhatsApp chat experience, where visitors can ask questions about treatments, clinic timings, location, and services. It also demonstrates AI-powered campaign follow-ups.

<p align="center">
  <a href="https://shrishti-dental-whatsapp-agent.vercel.app/"><strong>🚀 Live Demo</strong></a>
  ·
  <a href="https://github.com/upendar-duggineni/shrishti-dental-whatsapp-agent"><strong>Source Code</strong></a>
</p>

## ✨ Features

### 💬 WhatsApp-style clinic chat
- Website interface with a floating WhatsApp chat entry point.
- Familiar chat layout with message bubbles and interactive replies.
- Session-based conversation context.
- Replies in **English, Hindi, and Telugu**, following the visitor's language.

### 🤖 AI-powered dental assistant
- Uses **Claude** through LangChain to generate conversational responses.
- Uses a clinic knowledge base with **BM25 retrieval** to find relevant information before generating an answer.
- Answers questions about clinic services, treatments, doctor information, timings, location, and booking enquiries.
- Responds conservatively when information is unavailable instead of inventing clinic details.
- Directs visitors to the clinic team for medical emergencies and enquiries that need human assistance.

### 📣 Campaign simulation and follow-ups
- Includes three sample campaigns that can be triggered from the simulation panel.
- Each campaign displays two actions:
  - **I'm Interested** – acknowledges interest, answers follow-up questions using the active campaign details, and guides the visitor towards contacting the clinic.
  - **Not Interested** – responds politely without continuing to promote the campaign.
- Free-text questions after a campaign retain that campaign as conversational context.

### 🔒 Response safeguards
- Server-side checks prevent monetary information from being returned in chatbot and campaign responses.
- The assistant is instructed to use clinic-provided facts and retrieved knowledge only.
- Unknown information is redirected to the clinic team.
- Appointment availability is not represented as confirmed by the chatbot.

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS |
| Backend | Python, FastAPI, Uvicorn |
| AI model integration | Claude via LangChain Anthropic |
| Agent orchestration | LangGraph |
| Knowledge retrieval | BM25-based retrieval |
| Conversation memory | LangGraph MemorySaver |
| Frontend deployment | Vercel |
| Backend deployment | Render (see deployment configuration) |

## 🏗️ Architecture

The application has two main components:

1. **Frontend (React + Vite):** Displays the clinic website, WhatsApp-style chat, and campaign simulation interface. It sends chat messages and campaign actions to the backend.
2. **Backend (FastAPI + LangGraph):** Handles API requests, retrieves relevant clinic information, manages campaign state, invokes Claude, and applies response safeguards.

### AI request flow

```text
Visitor
   |
   v
React WhatsApp Chat
   |
   v
FastAPI Backend
   |
   v
LangGraph Agent
   |
   +---- Route conversation
   |
   +---- Campaign declined? ----> Polite deterministic reply
   |
   +---- Otherwise
            |
            v
       BM25 Knowledge Retrieval
            |
            v
       Build prompt with:
       - Clinic information
       - Retrieved knowledge
       - Active campaign (when applicable)
       - Conversation history
            |
            v
       Claude (via LangChain)
            |
            v
       Server-side response safeguard
            |
            v
       Reply to React chat
```

## 📁 Project Structure

```text
shrishti-dental-whatsapp-agent/
│
├── backend/
│   ├── data/
│   │   ├── campaigns.json          # Sample campaign definitions
│   │   └── knowledge_base.md       # Clinic knowledge base
│   ├── agent.py                    # LangGraph agent and prompts
│   ├── kb.py                       # BM25 knowledge retrieval
│   ├── main.py                     # FastAPI application and endpoints
│   ├── requirements.txt
│   ├── .env.example
│   └── render.yaml                 # Render deployment configuration
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 # Main clinic website and application
│   │   ├── WhatsAppChat.jsx        # Chat interface
│   │   ├── api.js                  # Backend API client
│   │   ├── icons.jsx               # UI icons
│   │   ├── main.jsx                # React entry point
│   │   └── styles.css              # Application styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── specs/
│   ├── agent-spec.md
│   ├── api-spec.md
│   ├── product-spec.md
│   ├── tasks.md
│   └── ui-spec.md
│
├── .gitignore
└── README.md
```

## 🚀 Live Demo

**Frontend:** [https://shrishti-dental-whatsapp-agent.vercel.app/](https://shrishti-dental-whatsapp-agent.vercel.app/)

Open the deployed application, use the WhatsApp chat interface, and try a clinic enquiry or a campaign interaction.

> The frontend requires a running backend API configured through `VITE_API_URL`. The live demo depends on the availability of that backend service.

## ⚙️ Run Locally

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- An Anthropic API key

### 1. Clone the repository

```bash
git clone https://github.com/upendar-duggineni/shrishti-dental-whatsapp-agent.git
cd shrishti-dental-whatsapp-agent
```

### 2. Configure and run the backend

Open a terminal:

```bash
cd backend

# Create a virtual environment
python -m venv .venv
```

Activate it:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file from the example:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Update `backend/.env`:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=claude-haiku-5-5
FRONTEND_ORIGINS=http://localhost:5173
```

Start the API:

```bash
uvicorn main:app --reload --port 8000
```

The backend will be available at:

- API: [http://localhost:8000](http://localhost:8000)
- Health check: [http://localhost:8000/health](http://localhost:8000/health)
- API documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. Configure and run the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env` using the example file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Set the backend URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, normally [http://localhost:5173](http://localhost:5173).

## 🔌 API Endpoints

The FastAPI backend exposes the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend service information |
| GET | `/health` | Health check |
| GET | `/campaigns` | List available campaigns |
| POST | `/campaigns/{id}/send` | Send a campaign into a chat session |
| POST | `/chat` | Submit a text message or campaign button action |

Interactive API documentation is available at `/docs` when the backend is running.

### Example chat request

```json
{
  "session_id": "demo-session-001",
  "message": "What are your clinic timings?"
}
```

### Example campaign button request

```json
{
  "session_id": "demo-session-001",
  "button_id": "c1:interested"
}
```

For the full request and response formats, see [specs/api-spec.md](specs/api-spec.md).

## ☁️ Deployment

### Frontend — Vercel

1. Import this GitHub repository into Vercel.
2. Set the project root directory to `frontend`.
3. Use `npm run build` as the build command.
4. Use `dist` as the output directory.
5. Add the environment variable:

```env
VITE_API_URL=https://your-backend-service.onrender.com
```

6. Deploy the frontend.

### Backend — Render

The repository includes `backend/render.yaml` for the Render service configuration.

Alternatively, create a Render Web Service with:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`

Configure these environment variables in Render:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=claude-haiku-5-5
FRONTEND_ORIGINS=https://your-frontend.vercel.app
```

For multiple frontend origins, provide a comma-separated list in `FRONTEND_ORIGINS`.

**Important:** Keep API keys in deployment environment variables or local `.env` files. Never commit secrets to GitHub.

## 🧪 Try These Scenarios

1. Ask about clinic timings, address, available treatments, or the doctor.
2. Ask a question about a service in English, Hindi, or Telugu.
3. Ask for treatment prices and verify that the assistant directs you to the clinic team rather than quoting monetary information.
4. Trigger each campaign from the simulation panel.
5. Select **I'm Interested**, then ask about campaign validity or eligibility.
6. Select **Not Interested** and verify that the assistant responds politely without pushing the campaign.
7. Ask about information that is not in the knowledge base and verify that the assistant does not invent an answer.

## 📝 Configuration and Data

- **Clinic knowledge:** Edit `backend/data/knowledge_base.md` to update the information used by retrieval.
- **Campaigns:** Edit `backend/data/campaigns.json` to add or modify sample campaigns. Campaign messages and details must comply with the monetary-information safeguard, or the backend will block a campaign containing prohibited monetary content.
- **AI model:** Configure `ANTHROPIC_MODEL` in the backend environment.
- **CORS:** Configure `FRONTEND_ORIGINS` with the exact deployed frontend origin(s).

## ⚠️ Current Scope and Limitations

- This project simulates a WhatsApp experience; it does **not** connect to the official WhatsApp Business API.
- It does not provide real appointment booking, calendar availability, payments, or patient authentication.
- Conversation state is held in LangGraph's in-process `MemorySaver`; restarting the backend clears the agent's server-side session memory.
- The included campaign entries are sample/demo data. Verify and update all campaign details before using them for real clinic communication.
- The assistant is an information and enquiry interface, not a replacement for professional dental assessment or emergency care.

## 📚 Project Documentation

Additional specifications are available in the `specs/` directory:

- [Product specification](specs/product-spec.md)
- [Agent specification](specs/agent-spec.md)
- [API specification](specs/api-spec.md)
- [UI specification](specs/ui-spec.md)
- [Development tasks](specs/tasks.md)

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome. Feel free to open an issue or submit a pull request.

## 📄 License

No license is currently specified in this repository. Contact the repository owner before reusing or distributing this project.

---

<p align="center">
  Built with ❤️ using React, FastAPI, LangGraph, and Claude.
</p>
