import logging
from typing import Dict, Any
from fastapi import APIRouter, Request, Response, Depends
from cloudevents.http import from_http
from google.cloud import firestore
from google.cloud.firestore_v1.vector import Vector

from src.utils.firestore import get_firestore_client
from src.core.logic import should_process_update
from src.core.embeddings import construct_embedding_text, generate_embeddings
from src.utils.serialization import parse_fs_doc

router = APIRouter(tags=["Events"])
logger = logging.getLogger(__name__)

# Helper to verify/extract doc_id from event logic
# We'll duplicate some logic here for now, or move to core/events.py
import os
COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")

@router.post("/events/firestore-trigger")
async def firestore_trigger(
    request: Request,
    db: firestore.AsyncClient = Depends(get_firestore_client)
):
    """
    Handles Firestore on_write events triggered by Eventarc.
    """
    try:
        # Parse CloudEvent
        body = await request.body()
        event = from_http(request.headers, body)
        data = event.data
        
        logger.info(f"Received event: {event['id']} type: {event['type']}")
        
        # Extract Document ID
        subject = event.get("subject", "")
        if not subject:
             subject = data.get("value", {}).get("name", "")
             
        if not subject:
             logger.warning("Could not determine subject/document path.")
             return Response(status_code=400)
             
        doc_path_suffix = subject.split("/documents/")[-1]
        
        logger.info(f"Processing document: {doc_path_suffix}")
        
        if not doc_path_suffix.startswith(COLLECTION_NAME):
            logger.info(f"Ignoring doc outside target collection: {doc_path_suffix}")
            return Response(status_code=200)

        doc_id = doc_path_suffix.split("/")[-1]
        
        new_data_raw = data.get("value")
        old_data_raw = data.get("oldValue")
        
        new_data = parse_fs_doc(new_data_raw)
        old_data = parse_fs_doc(old_data_raw)
        
        if not should_process_update(old_data, new_data):
            logger.info(f"Skipping {doc_id}: No relevant changes.")
            return Response(status_code=200)
            
        logger.info(f"Generating embedding for {doc_id}...")
        
        text = construct_embedding_text(new_data)
        if not text:
            logger.warning("No text content to embed.")
            return Response(status_code=200)
            
        vectors = generate_embeddings([text])
        if not vectors:
            logger.error("Failed to generate embedding.")
            return Response(status_code=500)
            
        embedding_vector = vectors[0]
        
        # UPDATE FIRESTORE
        # Note: 'db' from Depends is AsyncClient, but we might want SyncClient for some ops if we didn't await?
        # But here we are in async, so we should await.
        doc_ref = db.collection(COLLECTION_NAME).document(doc_id)
        await doc_ref.update({
            "embedding": Vector(embedding_vector),
            "last_embedded_at": firestore.SERVER_TIMESTAMP
        })
        
        logger.info(f"Successfully updated embedding for {doc_id}.")
        return Response(status_code=200)

    except Exception as e:
        logger.exception(f"Error processing event: {e}")
        return Response(status_code=500)
