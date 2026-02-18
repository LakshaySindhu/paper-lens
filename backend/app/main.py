from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Optional

# Import services - assuming relative import works from backend/app
from app.services.pdf_processor import pdf_processor
from app.services.llm_engine import llm_engine

app = FastAPI(title="PaperLens API", version="0.1.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models ---

class StandardResponse(BaseModel):
    status: str
    message: Optional[str] = None
    data: Optional[Dict] = None

class ExplanationRequest(BaseModel):
    section_name: str
    section_text: str

class TextExplanationRequest(BaseModel):
    text: str
    context: Optional[str] = ""

class TakeawaysRequest(BaseModel):
    full_text: str

# --- Endpoints ---

@app.get("/")
async def root():
    return {"message": "PaperLens API is running"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/upload-paper")
async def upload_paper(file: UploadFile = File(...)):
    """
    Uploads a PDF, extracts text, and splits it into sections.
    """
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    try:
        content = await file.read()
        full_text = pdf_processor.extract_text_from_pdf(content)
        sections = pdf_processor.split_into_sections(full_text)
        
        return {
            "status": "success",
            "data": {
                "sections": sections,
                "full_text": full_text  # Sending full text back might be heavy but simple for MVP
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

@app.post("/explain-section")
async def explain_section(request: ExplanationRequest):
    """
    Generates a simplified explanation for a specific section.
    """
    try:
        explanation = llm_engine.explain_section(request.section_name, request.section_text)
        return {
            "status": "success",
            "data": {
                "explanation": explanation
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating explanation: {str(e)}")

@app.post("/explain-text")
async def explain_text(request: TextExplanationRequest):
    """
    Explains a specific highlighted text snippet.
    """
    try:
        explanation = llm_engine.explain_text(request.text, request.context)
        return {
            "status": "success",
            "data": {
                "explanation": explanation
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error explaining text: {str(e)}")

@app.post("/key-takeaways")
async def get_key_takeaways(request: TakeawaysRequest):
    """
    Generates key takeaways from the full paper text.
    """
    try:
        takeaways = llm_engine.get_key_takeaways(request.full_text)
        return {
            "status": "success",
            "data": {
                "takeaways": takeaways
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating takeaways: {str(e)}")
