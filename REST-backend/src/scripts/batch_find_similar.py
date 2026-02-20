import os
import json
import argparse
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from google.cloud import firestore
from google.cloud.firestore_v1.base_vector_query import DistanceMeasure
from google.cloud.firestore_v1.vector import Vector
from dotenv import load_dotenv

from src.core.embeddings import construct_embedding_text
from src.utils.genai import generate_explanation_safe

# Load environment variables
load_dotenv()

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT") or os.getenv("GCP_PROJECT_ID")
LOCATION = "global" 
COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")
DATABASE_NAME = os.getenv("FIRESTORE_DATABASE", "(default)")

OUTPUT_FILE = "similarity_results.jsonl"
MAX_WORKERS = 128 # High concurrency for Firestore/Gemini I/O

db = None # Firestore Client

def process_single_document(doc_snapshot):
    """
    Process a single document: search nearest neighbors and generate explanations.
    Returns a dict with results or None if skipped.
    """
    try:
        doc_data = doc_snapshot.to_dict()
        if "embedding" not in doc_data:
            return None
            
        doc_id = doc_snapshot.id
        embedding_vec = doc_data["embedding"]
        
        # Ensure it's a Vector object from firestore or convert list
        query_vec = None
        if isinstance(embedding_vec, Vector):
            query_vec = embedding_vec
        elif isinstance(embedding_vec, list):
            query_vec = Vector(embedding_vec)
        else:
            # Try iterable
            query_vec = Vector(list(embedding_vec))
            
        # Search Nearest
        # Firestore client is thread-safe usually, but let's use the global one.
        collection_ref = db.collection(COLLECTION_NAME)
        
        vector_query = collection_ref.find_nearest(
            vector_field="embedding",
            query_vector=query_vec,
            distance_measure=DistanceMeasure.DOT_PRODUCT,
            limit=4 
        )
        
        search_results = vector_query.get()
        matches = []
        
        source_text = construct_embedding_text(doc_data)
        
        for res in search_results:
            if res.id == doc_id:
                continue
                
            match_data = res.to_dict()
            match_text = construct_embedding_text(match_data)
            
            explanation = generate_explanation_safe(source_text, match_text)
            
            matches.append({
                "id": res.id,
                # "score": ... # User requested to NOT calculate manually. 
                # If Firestore SDK makes it available in future/update, we'd get it here.
                "explanation": explanation
            })
            
            if len(matches) >= 3:
                break
                
        if not matches:
            return None
            
        result = {
            "source_id": doc_id,
            "matches": matches
        }
        
        return result
        
    except Exception as e:
        print(f"Error processing {doc_snapshot.id}: {e}")
        return None

def run_batch_search(limit: int = 0, save: bool = True):
    global db
    
    print(f"Initializing clients... (Project: {PROJECT_ID})")
    
    # Initialize Firestore
    db = firestore.Client(project=PROJECT_ID, database=DATABASE_NAME)
    collection_ref = db.collection(COLLECTION_NAME)
    
    print("Fetching documents with embeddings...")
    
    if limit > 0:
        docs = list(collection_ref.limit(limit).stream())
    else:
        # Stream all documents
        docs = list(collection_ref.stream())
        
    # Filter only those with embeddings
    docs_with_embedding = [d for d in docs if "embedding" in d.to_dict()]
    
    print(f"Found {len(docs_with_embedding)} documents with embeddings to process.")
    
    # Prepare output file
    results_file = open(OUTPUT_FILE, "w")
    processed_count = 0
    
    batch = db.batch()
    batch_count = 0
    
    print(f"Starting processing with {MAX_WORKERS} workers...")
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        # Map returns in order, but as_completed is better for progress
        future_to_doc = {executor.submit(process_single_document, doc): doc for doc in docs_with_embedding}
        
        for future in as_completed(future_to_doc):
            doc = future_to_doc[future]
            try:
                result = future.result()
                if result:
                    json.dump(result, results_file)
                    results_file.write("\n")
                    results_file.flush()
                    
                    if save:
                        doc_ref = collection_ref.document(result["source_id"])
                        batch.update(doc_ref, {"similar_documents": result["matches"]})
                        batch_count += 1
                        
                        if batch_count >= 400:
                            print(f"Committing batch of {batch_count} updates...")
                            batch.commit()
                            batch = db.batch()
                            batch_count = 0
                        
                    processed_count += 1
                    if processed_count % 10 == 0:
                        print(f"Processed {processed_count}/{len(docs_with_embedding)}...")
            except Exception as e:
                print(f"Exception for {doc.id}: {e}")
                
    # Commit remaining
    if save and batch_count > 0:
        print(f"Committing final batch of {batch_count} updates...")
        batch.commit()
                
    results_file.close()
    print(f"Done! Results query saved to {OUTPUT_FILE}")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=0, help="Limit number of documents to process (0 for all)")
    parser.add_argument("--save", action="store_true", help="Save results to Firestore")
    args = parser.parse_args()
    
    run_batch_search(limit=args.limit, save=args.save)

if __name__ == "__main__":
    main()
