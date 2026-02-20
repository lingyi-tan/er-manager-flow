from datetime import datetime, timedelta

def should_process_update(old_data: dict, new_data: dict) -> bool:
    """
    Determines if an update requires re-generating embeddings.
    """
    # 1. The "Zombie" Check
    fsa_end_date_str = new_data.get("fsa_end_date")
    if fsa_end_date_str:
        try:
            # Assuming format YYYY-MM-DD based on typical Firestore dates,
            # but handle potential variations or failures safely.
            fsa_end_date = datetime.strptime(fsa_end_date_str, "%Y-%m-%d")
            cutoff = fsa_end_date + timedelta(days=14)
            if datetime.now() > cutoff:
                return False
        except ValueError:
             # Log warning? For now assume active if date format is weird
             pass

    # 2. The "Semantic" Check
    semantic_fields = [
        "er_name", 
        "genai_tldr",
        "genai_summary", 
        "account_segment", 
        "industry",
        "workload_solution", 
        "product", 
        "questions",
        "details"
    ]
    
    has_semantic_change = False
    for field in semantic_fields:
        old_val = old_data.get(field)
        new_val = new_data.get(field)
        if old_val != new_val:
            has_semantic_change = True
            break
            
    if not has_semantic_change:
        return False
        
    return True
