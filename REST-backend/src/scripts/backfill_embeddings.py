import os
import time
import textwrap
import vertexai
from vertexai.language_models import TextEmbeddingModel, TextEmbeddingInput
from google.cloud import firestore
from google.cloud.firestore_v1.vector import Vector
from dotenv import load_dotenv

from src.core.embeddings import construct_embedding_text, generate_embeddings

# Use GOOGLE_CLOUD_PROJECT from .env if available, otherwise generic
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT") or os.getenv("GCP_PROJECT_ID")
LOCATION = os.getenv("GCP_REGION") or "us-central1"
COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")
DATABASE_NAME = os.getenv("FIRESTORE_DATABASE", "(default)")

def backfill_embeddings(limit: int = 0):
    if not PROJECT_ID:
        # It's possible we are running in a context where this is not set if not using .env
        # But the app usually loads .env
        print("PROJECT_ID not set")
        return

    print(f"Initializing Vertex AI for project: {PROJECT_ID} in {LOCATION}")
    vertexai.init(project=PROJECT_ID, location=LOCATION)

    print(f"Connecting to Firestore: {PROJECT_ID} (DB: {DATABASE_NAME})")
    print(f"Target Collection: {COLLECTION_NAME}")
    
    # Use Sync Client for scripts usually, or Async?
    # Original script used Sync Client.
    db = firestore.Client(project=PROJECT_ID, database=DATABASE_NAME)
    collection_ref = db.collection(COLLECTION_NAME)
    
    print(f"Fetching documents (Limit: {limit})...")
    
    if limit > 0:
        docs = list(collection_ref.limit(limit).stream())
    else:
        docs = list(collection_ref.stream())
    
    print(f"Found {len(docs)} documents.")
    
    batch_size = 200
    
    for i in range(0, len(docs), batch_size):
        if i > 0:
            time.sleep(1.0)
            
        batch_docs = docs[i : i + batch_size]
        text_batch = []
        doc_refs = []
        
        print(f"Processing batch {i // batch_size + 1}...")
        
        for doc in batch_docs:
            data = doc.to_dict()
            
            rich_text = construct_embedding_text(data)
            
            if not rich_text:
                print(f"Skipping doc {doc.id}: No meaningful text found.")
                continue
                
            text_batch.append(rich_text)
            doc_refs.append(doc.reference)
            
        if not text_batch:
            continue
            
        print(f"Generating embeddings for {len(text_batch)} items...")
        vectors = generate_embeddings(text_batch)
        
        if len(vectors) != len(text_batch):
            print("Mismatch in generated embeddings count!")
            continue
            
        print("Writing to Firestore...")
        for j, vector_values in enumerate(vectors):
            doc_ref = doc_refs[j]
            try:
                vector_obj = Vector(vector_values)
                doc_ref.update({"embedding": vector_obj})
                print(f"✅ Updated {doc_ref.id}")
            except Exception as e:
                print(f"❌ Failed to update {doc_ref.id}: {e}")

if __name__ == "__main__":
    load_dotenv()
    backfill_embeddings()
