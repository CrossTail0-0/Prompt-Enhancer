# Prompt Enhancer

##  Introduction

**Prompt Enhancer** is a desktop application that intelligently transforms your raw prompts into detailed, optimized prompts using AI. With a single keyboard shortcut (`Ctrl+Shift+P`), you can enhance any text you've selected and automatically copy the improved version to your clipboard.

### Key Features

-  **Global Hotkey**: Works anywhere on your system with `Ctrl+Shift+P`
-  **Instant Enhancement**: Transform vague prompts into detailed, specific ones
-  **Auto-Clipboard**: Enhanced text automatically copied to clipboard
-  **System Notifications**: Real-time feedback on enhancement progress
-  **System Tray**: Runs silently in the background
-  **Offline-Ready**: No recurring API costs after setup
-  **Cross-Platform**: Works on Windows, macOS, and Linux

### How It Works

1. **Select text** anywhere on your system
2. **Press `Ctrl+Shift+P`** to trigger enhancement
3. App **sends to AI for enhancement** using advanced prompt engineering
4. **Enhanced version automatically copied** to clipboard
5. **Paste** with `Ctrl+V` wherever you need it

---

##  Project Architecture

The application is built with a **frontend-backend separation**:
![Alt text](./assets/Untitled-2026-02-05-2032.png)


### Technology Stack

**Frontend:**
- **Electron 27** - Cross-platform desktop application framework
- **Node.js** - Runtime
- **IPC** - Inter-process communication for window management

**Backend:**
- **Python 3.8+** - Backend runtime
- **FastAPI 0.104.1** - Modern async web framework
- **Uvicorn 0.24.0** - ASGI server
- **OpenAI SDK** - Interface with HuggingFace Router

**AI/ML:**
- **HuggingFace Inference Router** - Access to gpt-oss-safeguard-20b model
- **Groq** - Fast inference backend

### File Structure

```
prompt-enhancer/
├── backend/
│   ├── main.py              # FastAPI server with enhancement endpoint
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # HuggingFace API token (create this)
│
├── frontend/
│   ├── main.js              # Electron main process, hotkey handler
│   ├── preload.js           # IPC security bridge
│   ├── index.html           # Renderer process with notification UI
│   ├── package.json         # Node dependencies
│   └── package-lock.json    # Auto-generated after npm install
│
└── README.md                # This file
```

---

## 📦 Setup Instructions

### Prerequisites

Before starting, ensure you have:

- **Python 3.8 or higher** - [Download](https://www.python.org/downloads/)
- **Node.js 14+** - [Download](https://nodejs.org/)
- **HuggingFace Account** - [Create one](https://huggingface.co/join)
- **HuggingFace API Token** - [Get token](https://huggingface.co/settings/tokens)

### Step 1: Get Your HuggingFace Token

1. Go to https://huggingface.co/settings/tokens
2. Click **"New token"**
3. Give it a name: `Prompt Enhancer`
4. Select type: **User Access Token**
5. Permission: **Read** (checkbox)
6. Click **"Create token"**
7. **Copy the token** (starts with `hf_`)

### Step 2: Download/Clone the Project

```bash
git clone <your-repo-url>
cd prompt-enhancer
```

Or if you have the folder ready, navigate into it.

### Step 3: Setup Backend

**Open Terminal 1:**

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Create `.env` file in the backend folder:**

```bash
# On Windows (in backend folder):
echo HF_TOKEN=hf_your_actual_token_here > .env

# On macOS/Linux:
echo "HF_TOKEN=hf_your_actual_token_here" > .env
```

Replace `hf_your_actual_token_here` with your actual HuggingFace token!

**Start the backend server:**

```bash
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:5000 (Press CTRL+C to quit)
```

✅ Backend is running! Keep this terminal open.

### Step 4: Setup Frontend

**Open Terminal 2:**

```bash
cd frontend

# Install dependencies
npm install
```

**Start the Electron app:**

```bash
npm run dev
```


## Test
I: Tell me about machine learning
O: **Prompt for AI:**

You are a seasoned data‑science educator with ten years of experience teaching beginners. Your task is to give a clear, structured, and beginner‑friendly overview of machine learning.  

1. **Structure**: Present the answer in numbered sections:
   1. Introduction (definition and high‑level picture)  
   2. Main types of learning (supervised, unsupervised, reinforcement) – give a short example for each  
   3. Representative algorithms (e.g., linear regression, decision tree, k‑means, Q‑learning) – explain in plain language, then show a short Python pseudo‑code snippet (inside Markdown code fences)  
   4. Evaluation metrics (accuracy, precision, recall, F1, ROC‑AUC) – explain when to use each with a simple numeric example  
   5. Typical applications (spam detection, image classification, recommendation systems) – include a one‑sentence use case for each  
   6. Common pitfalls and ethical considerations (bias, overfitting, data privacy) – list three points  
   7. Suggested next steps (books, online courses, small projects)  

2. **Chain of thought**: Before giving the final answer, briefly outline your reasoning process (e.g., “I will first define the concept, then illustrate with an example, and finally provide a code snippet”).  
3. **Role specification**: Assume the persona of a patient tutor who anticipates questions and clarifies doubts.  
4. **Output formatting**: Use Markdown. Each section should start with a bold heading. Code snippets must be in Python and enclosed in triple backticks.  
5. **Constraints**:  
   - Do NOT discuss GPU hardware, deep‑learning frameworks beyond scikit‑learn, or proprietary libraries.  
   - Keep the total word count under 600 words.  
   - Avoid jargon unless it is defined in context.  
6. **Edge cases**: Address at least one misconception about “machine learning is only about neural networks.”  
7. **FAQ**: End with a two‑question FAQ that clears up common beginner confusions.

**Deliver the response following the structure and constraints above.**
