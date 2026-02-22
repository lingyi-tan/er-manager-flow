import logging
import os
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from google.cloud import firestore

from src.core.models import (
    AddWeeklyUpdateRequest,
    ReorderRequest,
    UpdateERRequest,
    UpdateStatusRequest,
)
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


@router.get("/ers/full")
async def list_ers_full(
    fsa_status: str | None = Query(None),
    assigned_ce_name: str | None = Query(None),
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """List all ERs with full document data (for expert-flow views)."""
    query = db.collection(COLLECTION_NAME)
    if fsa_status:
        query = query.where("fsa_status", "==", fsa_status)
    if assigned_ce_name:
        query = query.where("assigned_ce_name", "==", assigned_ce_name)

    results = []
    async for doc in query.stream():
        data = doc.to_dict()
        if "embedding" in data:
            del data["embedding"]
        data["id"] = doc.id
        results.append(data)
    return results


@router.patch("/ers/{doc_id}")
async def update_er(
    doc_id: str,
    body: UpdateERRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """Partial update of app-managed fsa_ fields."""
    doc_ref = db.collection(COLLECTION_NAME).document(doc_id)
    doc = await doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="ER not found")

    update_data = body.model_dump(exclude_none=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    await doc_ref.update(update_data)
    updated = await doc_ref.get()
    data = updated.to_dict()
    if "embedding" in data:
        del data["embedding"]
    data["id"] = updated.id
    return data


@router.patch("/ers/{doc_id}/status")
async def update_er_status(
    doc_id: str,
    body: UpdateStatusRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """Update ER status (Kanban drag-drop)."""
    doc_ref = db.collection(COLLECTION_NAME).document(doc_id)
    doc = await doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="ER not found")

    update_data: dict = {"fsa_status": body.fsa_status.value}
    if body.fsa_status in ("Completed", "Closed"):
        update_data["fsa_end_date"] = date.today().isoformat()

    await doc_ref.update(update_data)
    updated = await doc_ref.get()
    data = updated.to_dict()
    if "embedding" in data:
        del data["embedding"]
    data["id"] = updated.id
    return data


@router.post("/ers/{doc_id}/updates")
async def add_weekly_update(
    doc_id: str,
    body: AddWeeklyUpdateRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """Append a weekly update to an ER."""
    doc_ref = db.collection(COLLECTION_NAME).document(doc_id)
    doc = await doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="ER not found")

    await doc_ref.update(
        {"fsa_weekly_update": firestore.ArrayUnion([body.model_dump()])}
    )
    updated = await doc_ref.get()
    data = updated.to_dict()
    if "embedding" in data:
        del data["embedding"]
    data["id"] = updated.id
    return data


@router.post("/ers/reorder")
async def reorder_ers(
    body: ReorderRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """Batch update sort_order for multiple ERs."""
    batch = db.batch()
    for item in body.order:
        doc_ref = db.collection(COLLECTION_NAME).document(item["id"])
        batch.update(doc_ref, {"fsa_sort_order": item["fsa_sort_order"]})
    await batch.commit()
    return {"status": "ok", "updated": len(body.order)}
