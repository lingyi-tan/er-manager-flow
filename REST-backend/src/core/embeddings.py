import os
import vertexai
from vertexai.language_models import TextEmbeddingModel, TextEmbeddingInput

# Initialize Vertex AI
# We might want to move this init to a central place or lifespan, but for now keeping it here to match source
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT") or os.getenv("GCP_PROJECT_ID")
LOCATION = os.getenv("GCP_REGION") or "us-central1"

if PROJECT_ID:
    vertexai.init(project=PROJECT_ID, location=LOCATION)

def clean_text(text: str) -> str:
    if not text:
        return ""
    return text.replace("\n", " ").strip()

def construct_embedding_text(doc_data: dict) -> str:
    """
    Constructs a labeled text string from document fields.
    Format: "{Label}: {Value}"
    Rules: Skip empty/None values. Replace newlines with spaces.
    """
    parts = []
    
    # Map of Label -> Field Key
    field_map = {
        "Opportunity": "er_name",
        "TLDR": "genai_tldr",
        "Summary": "genai_summary",
        "Details": "details",
        "Segment": "account_segment",
        "Industry": "industry",
        "Questions": "questions",
        "Workload": "workload_solution",
        "Product": "product"
    }

    for label, key in field_map.items():
        value = doc_data.get(key)
        if value:
            if isinstance(value, str):
                cleaned_value = clean_text(value)
                if cleaned_value:
                    parts.append(f"{label}: {cleaned_value}")
            # Handle other types if necessary
            
    return " ".join(parts) 

def generate_embeddings(text_list: list[str]) -> list[list[float]]:
    """
    Generates embeddings for a batch of strings.
    """
    if not text_list:
        return []
        
    try:
        model_name = os.getenv("TEXT_EMBEDDING_MODEL", "text-embedding-004")
        model = TextEmbeddingModel.from_pretrained(model_name)
        inputs = [TextEmbeddingInput(text, "RETRIEVAL_DOCUMENT") for text in text_list]
        embeddings = model.get_embeddings(inputs, output_dimensionality=768)
        return [embedding.values for embedding in embeddings]
    except Exception as e:
        print(f"Error generating embeddings: {e}")
        return []
