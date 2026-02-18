import google.generativeai as genai
import os
import json
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()

class LLMEngine:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            print("Warning: GEMINI_API_KEY not found in environment variables.")
        else:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-2.5-flash')

    def _generate_content(self, prompt: str) -> str:
        if not self.api_key:
            return "Error: Gemini API key not configured."
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error generating content: {str(e)}"

    def explain_section(self, section_name: str, section_text: str) -> str:
        prompt = f"""
        You are a research mentor explaining a research paper to a final-year undergraduate student.
        
        Task: Explain the following section identifying it as '{section_name}'.
        
        Guidelines:
        - Simplify complex concepts.
        - Avoid jargon where possible.
        - Explain *why* this section matters.
        - Keep it concise but covering the main points.
        
        Section Text:
        {section_text[:5000]}  # Truncate to avoid context limits if necessary
        """
        return self._generate_content(prompt)

    def explain_text(self, text: str, context: str = "") -> str:
        prompt = f"""
        You are a research mentor.
        
        Task: Explain the following text snippet from a research paper.
        
        Context (optional): {context[:1000]}
        
        Text to explain:
        "{text}"
        
        Explanation:
        """
        return self._generate_content(prompt)

    def get_key_takeaways(self, full_text: str) -> str:
        prompt = f"""
        You are a research mentor.
        
        Task: Provide 5-7 key takeaways and 2-4 limitations from the following research paper text.
        
        Format the output clearly with bullet points.
        
        Paper Text:
        {full_text[:10000]} # Truncate to avoid context limits
        """
        return self._generate_content(prompt)

llm_engine = LLMEngine()
