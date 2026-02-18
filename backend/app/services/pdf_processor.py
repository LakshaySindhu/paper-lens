import fitz  # PyMuPDF
import re
from typing import Dict, List, Optional
import io

class PDFProcessor:
    def __init__(self):
        self.common_sections = [
            "abstract", "introduction", "related work", "method", "methodology",
            "experiments", "results", "discussion", "conclusion", "references"
        ]

    def extract_text_from_pdf(self, file_content: bytes) -> str:
        """Extracts full text from a PDF file content."""
        # fitz.open expects a stream or filename, ensuring we handle bytes correctly
        with fitz.open(stream=file_content, filetype="pdf") as doc:
            text = ""
            for page in doc:
                text += page.get_text()
        return text

    def split_into_sections(self, text: str) -> Dict[str, str]:
        """
        Splits text into sections based on heuristics.
        Returns a dictionary mapping section titles to their content.
        """
        sections = {}
        lines = text.split('\n')
        current_section = "preamble"
        buffer = []
        
        # Simple heuristic: title-like lines that match known section names
        # Normalize to lower case for matching
        
        # Regex for section headers: 
        # - Optional numbering (1., 2, I., etc)
        # - Followed by section name
        # - Whole line match
        
        section_pattern = re.compile(r'^(?:\d+\.?\s+|[IVX]+\.?\s+)?(abstract|introduction|related work|method(?:ology)?|experiments?|results?|discussion|conclusion|references)\s*$', re.IGNORECASE)

        for line in lines:
            line = line.strip()
            if not line:
                continue

            # Check if line is a section header
            match = section_pattern.match(line)
            is_header = bool(match) and len(line) < 50 # Heuristic: headers are usually short

            if is_header:
                # Save previous section content
                if buffer:
                    # Clean up the key
                    key = current_section.lower()
                    sections[key] = "\n".join(buffer).strip()
                
                current_section = match.group(1).title() # Use the captured group as the section name
                buffer = []
            else:
                buffer.append(line)
        
        # Add the last section
        if buffer:
            key = current_section.lower()
            sections[key] = "\n".join(buffer).strip()
            
        return sections

pdf_processor = PDFProcessor()
