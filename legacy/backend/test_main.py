import json
from google.cloud import firestore

# MOCK the firestore document snapshot to replicate the local test file
class MockDoc:
    def __init__(self, data):
        self.data = data
        self.id = data.get('er_name', 'unknown')
        
    def to_dict(self):
        return self.data

def get_test_docs():
    with open('../sample_data/test_team.json', 'r') as f:
        data = json.load(f)
        return [MockDoc(d) for d in data]

# Let's temporarily inject this into main.py for testing
