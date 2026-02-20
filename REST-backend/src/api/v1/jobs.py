import logging
import os
from fastapi import APIRouter, BackgroundTasks

# Import scripts
# We need to ensure these scripts are importable as modules
from src.scripts.backfill_embeddings import backfill_embeddings
from src.scripts.batch_find_similar import run_batch_search

router = APIRouter(tags=["Jobs"])
logger = logging.getLogger(__name__)

@router.post("/jobs/backfill")
async def trigger_backfill(background_tasks: BackgroundTasks, limit: int = 0):
    """
    Triggers a background job to backfill embeddings.
    """
    background_tasks.add_task(backfill_embeddings, limit=limit)
    return {"status": "Backfill job started", "limit": limit}

@router.post("/jobs/similarity-search")
async def trigger_similarity_search(background_tasks: BackgroundTasks, limit: int = 0, save: bool = True):
    """
    Triggers a background job to run similarity search for all documents.
    """
    background_tasks.add_task(run_batch_search, limit=limit, save=save)
    return {"status": "Similarity search job started", "limit": limit, "save": save}
