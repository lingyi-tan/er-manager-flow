import pytest
from datetime import datetime, timedelta
from src.core.logic import should_process_update

# Helpers
def get_past_date(days_ago):
    return (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d")

# Test Case 1: The "Zombie" Project
def test_zombie_project():
    old_data = {"er_name": "Old Bot"}
    new_data = {
        "er_name": "Old Bot Fixed", 
        "fsa_end_date": get_past_date(365) # 1 year ago
    }
    # Should be False because it's way past the 30-day cutoff
    assert should_process_update(old_data, new_data) is False

# Test Case 2: The "Semantic" No-Op
def test_semantic_noop():
    old_data = {
        "er_name": "Generic Bot",
        "genai_summary": "Doing things",
        "status": "Assigned"
    }
    new_data = {
        "er_name": "Generic Bot",
        "genai_summary": "Doing things",
        "status": "In Progress" # Changing status only
    }
    # Should be False because no semantic fields changed
    assert should_process_update(old_data, new_data) is False

# Test Case 3: The Valid Update
def test_valid_update():
    old_data = {"er_name": "Bot"}
    new_data = {"er_name": "Retail Bot"} # Title change
    # Should be True (active project by default logic when no date, and semantic change)
    assert should_process_update(old_data, new_data) is True

# Test Case 4: The "Grace Period"
def test_grace_period():
    yesterday = get_past_date(1)
    old_data = {"genai_summary": "Old summary"}
    new_data = {
        "genai_summary": "New summary",
        "fsa_end_date": yesterday
    }
    # Should be True because it's within 30 days of end date
    assert should_process_update(old_data, new_data) is True

# Test 5: 14-day cutoff logic
def test_cutoff_logic():
    # 13 days ago -> Should process (Active until 14 days after end)
    enc_date_13 = get_past_date(13)
    assert should_process_update({"er_name": "A"}, {"er_name": "B", "fsa_end_date": enc_date_13}) is True

    # 15 days ago -> Should NOT process (Expired)
    enc_date_15 = get_past_date(15)
    assert should_process_update({"er_name": "A"}, {"er_name": "B", "fsa_end_date": enc_date_15}) is False

# Test 6: New semantic fields
def test_new_semantic_fields():
    # Workload Solution change -> Should process
    assert should_process_update(
        {"workload_solution": "Old"}, 
        {"workload_solution": "New"}
    ) is True
    
    # Product change -> Should process
    assert should_process_update(
        {"product": "Old"}, 
        {"product": "New"}
    ) is True
    
    # Random field change -> Should NOT process
    assert should_process_update(
        {"random_field": "Old"}, 
        {"random_field": "New"}
    ) is False
