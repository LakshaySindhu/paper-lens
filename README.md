# PaperLens

PaperLens is an AI-powered research assistant designed to help students and researchers read, understand, and analyze research papers more effectively. It uploads PDF papers, extracts their content, and uses Google's Gemini LLM to provide simplified explanations, key takeaways, and section-specific insights.

## 🚀 Features

- **PDF Upload & Parsing**: Automatically processing PDF files to extract text and segment it into logical sections (Abstract, Introduction, Method, etc.).
- **Section Explanations**: Get simplified, context-aware explanations for specific sections of the paper.
- **Text Selection & Explanation**: Highlight any text snippet to get an instant explanation from an AI "Research Mentor".
- **Key Takeaways**: Generate high-level summaries and limitations of the entire paper.
- **Responsive UI**: A modern, split-screen interface with a PDF viewer and an interactive explanation panel.

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Tailwind Typography via `@tailwindcss/typography`
- **Icons**: Lucide React
- **PDF Rendering**: `react-pdf`, `pdfjs-dist`
- **Markdown Rendering**: `react-markdown`
- **HTTP Client**: Axios

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Language**: Python 3.12+
- **AI Model**: Google Gemini 2.5 Flash via `google-generativeai`
- **PDF Processing**: PyMuPDF (`fitz`)
- **Environment Management**: `python-dotenv`

## 📂 Project Structure

```
paper-lens/
├── backend/                # FastAPI Backend
│   ├── app/
│   │   ├── main.py         # API Entry point and endpoints
│   │   └── services/
│   │       ├── llm_engine.py    # Gemini AI integration logic
│   │       └── pdf_processor.py # PDF text extraction and sectioning logic
│   ├── requirements.txt    # Python dependencies
│   ├── .env                # Environment variables (API Keys)
│   └── venv/               # Python virtual environment
├── frontend/               # Next.js Frontend
│   ├── app/                # App Router pages and layouts
│   ├── components/         # UI Components (ExplanationPanel, Spinner, etc.)
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies and scripts
│   └── next.config.ts      # Next.js configuration
└── README.md               # Project Documentation
```

## ⚙️ Setup & Installation

Follow these steps to run the project locally.

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- A Google Gemini API Key

### 1. Clone the Repository
```bash
git clone <repository-url>
cd paper-lens
```

### 2. Backend Setup
Navigate to the backend directory, set up the virtual environment, and install dependencies.

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Configuration:**
Create a `.env` file in the `backend/` directory and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

**Start the Server:**
```bash
# Make sure you are in the backend/ directory
uvicorn app.main:app --reload
```
The backend will run at `http://localhost:8000`. API docs available at `http://localhost:8000/docs`.

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies.

```bash
cd frontend
npm install
```

**Start the Development Server:**
```bash
npm run dev
```
The frontend will run at `http://localhost:3000`.

## 🧠 Implementation Details

### PDF Processing
The backend uses **PyMuPDF (fitz)** to extract raw text from uploaded PDFs. A custom heuristic algorithm (regex-based) in `pdf_processor.py` identifies standard academic paper sections (Abstract, Introduction, Methods, etc.) to structure the content for the AI.

### AI Integration
The `llm_engine.py` service interfaces with **Google's Gemini 2.5 Flash** model. It uses specialized prompts to adopt a "Research Mentor" persona, ensuring explanations are educational, simplified, and context-appropriate for students.

### User Interface
The frontend features a split-pane layout:
- **Left Pane:** Renders the PDF using `react-pdf`.
- **Right Pane:** Displays interactive explanations (`ExplanationPanel.tsx`) and summaries.
State is managed to synchronize user actions (clicking sections, highlighting text) with AI requests.
