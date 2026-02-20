import logging
import os
from fastapi import APIRouter, Depends, Response, HTTPException
from google.cloud import firestore

from src.utils.firestore import get_firestore_client

router = APIRouter(tags=["ERs"])
logger = logging.getLogger(__name__)

COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")

@router.get("/ers")
async def list_ers(
    limit: int = 1000,
    db: firestore.AsyncClient = Depends(get_firestore_client)
):
    """
    Lists all ERs (Expert Requests) with basic info.
    """
    try:
        # stream() on AsyncClient?
        # AsyncClient.collection(...).limit(...).stream() returns an AsyncGenerator
        collection_ref = db.collection(COLLECTION_NAME)
        # Use projection to fetch only necessary fields
        docs_stream = collection_ref.select(["er_name", "opportunity_name", "stage"]).limit(limit).stream()
        results = []
        async for doc in docs_stream:
            d = doc.to_dict()
            # Prioritize opportunity_name, then er_name, then Doc ID
            title = d.get("opportunity_name") or d.get("er_name") or doc.id
            if not title or title.strip() == "":
                 title = doc.id
                 
            results.append({
                "id": doc.id,
                "title": title,
                "status": d.get("stage"),  # Can be None
            })
        return results
    except Exception as e:
        logger.error(f"Error listing ERs: {e}")
        raise HTTPException(status_code=500, detail="Error listing ERs")

@router.get("/ers/{doc_id}")
async def get_er_details(
    doc_id: str,
    db: firestore.AsyncClient = Depends(get_firestore_client)
):
    """
    Gets full details for a specific ER, including cached related projects.
    """
    try:
        doc_ref = db.collection(COLLECTION_NAME).document(doc_id)
        doc = await doc_ref.get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="ER not found")
            
        data = doc.to_dict()
        
        # Hydrate similar_documents with asset links
        sim_docs_source = data.get("similar_documents")
        if not sim_docs_source and "related_projects_cache" in data:
            sim_docs_source = data["related_projects_cache"]

        if sim_docs_source and isinstance(sim_docs_source, list):
            hydrated_similar = []
            for item in sim_docs_source:
                sim_id = item.get("id")
                if sim_id:
                    # Fetch similar doc details
                    sim_doc_ref = db.collection(COLLECTION_NAME).document(sim_id)
                    sim_doc = await sim_doc_ref.get()
                    if sim_doc.exists:
                        sim_data = sim_doc.to_dict()
                        fsa_assets = sim_data.get("fsa_assets", [])
                        
                        # Extract URLs
                        assets_map = {}
                        if isinstance(fsa_assets, list):
                            for asset in fsa_assets:
                                if isinstance(asset, dict):
                                     a_type = asset.get("type")
                                     a_url = asset.get("url")
                                     if a_type and a_url:
                                         assets_map[a_type] = a_url
                        
                        item["assets"] = assets_map
                        item["industry"] = sim_data.get("industry")
                        item["product"] = sim_data.get("product")
                        item["stage"] = sim_data.get("stage")
                        item["genai_summary"] = sim_data.get("genai_summary")
                        item["genai_tldr"] = sim_data.get("genai_tldr")
                        item["details"] = sim_data.get("details")
                        item["account_name"] = sim_data.get("account_name")
                        item["opportunity_name"] = sim_data.get("opportunity_name") or sim_data.get("er_name") or "Unknown"
                        
                hydrated_similar.append(item)
            data["similar_documents"] = hydrated_similar

        if "embedding" in data:
            del data["embedding"]
            
        data["id"] = doc.id
        return data
    except Exception as e:
        logger.error(f"Error fetching ER {doc_id}: {e}")
        raise HTTPException(status_code=500, detail="Error fetching ER")
