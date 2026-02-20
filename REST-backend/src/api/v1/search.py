import logging
from fastapi import APIRouter, Depends, Response, HTTPException
from google.cloud import firestore
from google.cloud.firestore_v1.vector import Vector
from google.cloud.firestore_v1.base_vector_query import DistanceMeasure
from pydantic import BaseModel

from src.utils.firestore import get_firestore_client
from src.core.embeddings import construct_embedding_text, generate_embeddings
from src.utils.genai import generate_explanation_safe

router = APIRouter(tags=["Search"])
logger = logging.getLogger(__name__)

class SearchRequest(BaseModel):
    doc_id: str

@router.post("/search/trigger")
async def trigger_search(
    request: SearchRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client)
):
    """
    Manually triggers similarity search for a specific document.
    """
    doc_id = request.doc_id
    logger.info(f"Triggering manual search for {doc_id}")
    
    # We assume collection name is available or we can derive it.
    # In main.py of new_work it was from env. 
    # Let's use env or a constant.
    import os
    COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")

    collection_ref = db.collection(COLLECTION_NAME)
    doc_ref = collection_ref.document(doc_id)
    doc = await doc_ref.get()
    
    if not doc.exists:
        logger.warning(f"Document {doc_id} not found.")
        raise HTTPException(status_code=404, detail="Document not found")
        
    doc_data = doc.to_dict()
    embedding_vector = doc_data.get("embedding")
    
    if not embedding_vector:
        logger.warning(f"Document {doc_id} has no embedding. Generating now...")
        text = construct_embedding_text(doc_data)
        if text:
            vectors = generate_embeddings([text])
            if vectors:
                embedding_vector = Vector(vectors[0])
                await doc_ref.update({"embedding": embedding_vector})
                logger.info(f"Generated and saved embedding for {doc_id}")
            else:
                logger.error(f"Failed to generate embedding for {doc_id}")
                raise HTTPException(status_code=500, detail="Failed to generate embedding")
        else:
            logger.warning(f"No text to embed for {doc_id}")
            raise HTTPException(status_code=400, detail="No text to embed")

    # SIMILARITY SEARCH
    logger.info(f"Starting similarity search for {doc_id}")
    if not isinstance(embedding_vector, Vector):
        # Handle potential list
        if isinstance(embedding_vector, list):
             embedding_vector = Vector(embedding_vector)
             
    vector_query = collection_ref.find_nearest(
        vector_field="embedding",
        query_vector=embedding_vector,
        distance_measure=DistanceMeasure.COSINE,
        limit=6 
    )
    
    docs = await vector_query.get()
    logger.info(f"Found {len(docs)} matching documents (including self)")
    related_projects = []
    
    source_text = construct_embedding_text(doc_data)
    
    for d in docs:
        if d.id == doc_id:
            continue
        
        d_data = d.to_dict()
        match_text = construct_embedding_text(d_data)
        
        logger.info(f"Generating explanation for match: {d.id}")
        explanation = generate_explanation_safe(source_text, match_text)
        
        related_projects.append({
            "id": d.id,
            "title": d_data.get("er_name", d_data.get("opportunity_name", "Unknown")),
            "explanation": explanation
        })
        
        if len(related_projects) >= 5:
            break
    
    logger.info(f"Updating {doc_id} with {len(related_projects)} related projects")
    # UPDATE FIRESTORE
    await doc_ref.update({
        "similar_documents": related_projects,
        "last_search_at": firestore.SERVER_TIMESTAMP
    })
    
    logger.info(f"Search complete for {doc_id}")
    
    return {"status": "success", "matches": len(related_projects)}
