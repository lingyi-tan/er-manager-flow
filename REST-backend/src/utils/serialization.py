from typing import Any, Dict, List, Optional

def parse_fs_value(v: Dict[str, Any]) -> Any:
    """
    Parses a Firestore value object into a Python native type.
    """
    if "stringValue" in v:
        return v["stringValue"]
    if "integerValue" in v:
        return int(v["integerValue"])
    if "doubleValue" in v:
        return float(v["doubleValue"])
    if "booleanValue" in v:
        return v["booleanValue"]
    if "timestampValue" in v:
        return v["timestampValue"]
    if "mapValue" in v:
        return {k: parse_fs_value(val) for k, val in v["mapValue"].get("fields", {}).items()}
    if "arrayValue" in v:
        return [parse_fs_value(x) for x in v["arrayValue"].get("values", [])]
    if "nullValue" in v:
        return None
    return None

def parse_fs_doc(doc_root: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Parses a complete Firestore document object (from Eventarc/Audit Log) into a Python dict.
    """
    if not doc_root:
        return {}
    fields = doc_root.get("fields", {})
    return {k: parse_fs_value(v) for k, v in fields.items()}
