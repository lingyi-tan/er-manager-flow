import os
import logging
from google.genai import Client, types

logger = logging.getLogger(__name__)

# Initialize GenAI Client
# We could make this a dependency, but for now global lazy access or init here is fine
# logic from main.py: client = Client(vertexai=True, project=PROJECT_ID, location="us-central1")

_client = None

def get_genai_client():
    global _client
    if _client is None:
        project_id = os.getenv("GOOGLE_CLOUD_PROJECT") or os.getenv("GCP_PROJECT_ID")
        location = os.getenv("GCP_REGION", "us-central1")
        _client = Client(vertexai=True, project=project_id, location=location)
    return _client

def generate_explanation_safe(text1: str, text2: str) -> str:
    """
    Generates explanation with retry/error handling.
    """
    prompt = f"""
    Analyze the relationship between these two sales opportunities.

    **Opportunity A (Source):**
    {text1}

    **Opportunity B (Match):**
    {text2}

    Explain the similarity by strictly focusing on **Industry**, **Use Case**, and **Products/Technologies**.
    
    **CRITICAL INSTRUCTIONS**:
    - **Do NOT** using any specific product names like "**Vertex AI**", "**Gemini**", "**Agent Builder**", "**Google Cloud**", or "**GenAI**".
    - **Do NOT** use generic phrases like "strategic engagements", "co-building", "business impact", or "operational tasks".
    - **REQUIREMENT**: You MUST identify a **Specific Shared Use Case** (e.g., "summarizing legal contracts"), **Specific User Group** (e.g., "call center agents"), or **Specific Technical Approach** (e.g., "RAG only").
    - **IF NO SPECIFIC SIMILARITY EXISTS** (i.e., they only share "using AI" or "digital transformation"), return an empty string "".
    - **Format**: "Both are [Industry] companies building [Specific Tool] for [Specific User] to [Specific Outcome]." 
    - Keep it under 2 sentences.
    """
    
    try:
        client = get_genai_client()
        if not client:
             logger.error("GenAI client not initialized.")
             return ""

        logger.info("Sending prompt to GenAI...")
        response = client.models.generate_content(
            model=os.getenv("FLASH_MODEL", "gemini-2.0-flash-exp"), # Default updated to latest flash if desired, but keeping close to source
            contents=prompt
        )
        logger.info("Received response from GenAI.")
        return response.text.strip()
    except Exception as e:
        logger.error(f"GenAI Error: {e}")
        return ""
