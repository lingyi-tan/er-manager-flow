import pytest
from src.utils.serialization import parse_fs_value, parse_fs_doc

def test_parse_fs_value():
    assert parse_fs_value({"stringValue": "foo"}) == "foo"
    assert parse_fs_value({"integerValue": "42"}) == 42
    assert parse_fs_value({"booleanValue": True}) is True
    assert parse_fs_value({"doubleValue": 3.14}) == 3.14
    assert parse_fs_value({"nullValue": None}) is None

def test_parse_fs_array():
    input_val = {"arrayValue": {"values": [{"stringValue": "a"}, {"integerValue": "1"}]}}
    assert parse_fs_value(input_val) == ["a", 1]

def test_parse_fs_map():
    input_val = {
        "mapValue": {
            "fields": {
                "key1": {"stringValue": "value1"},
                "key2": {"integerValue": "100"}
            }
        }
    }
    assert parse_fs_value(input_val) == {"key1": "value1", "key2": 100}

def test_parse_fs_doc():
    doc = {
        "fields": {
            "name": {"stringValue": "Alice"},
            "age": {"integerValue": "30"}
        }
    }
    expected = {"name": "Alice", "age": 30}
    assert parse_fs_doc(doc) == expected

def test_parse_fs_doc_empty():
    assert parse_fs_doc(None) == {}
    assert parse_fs_doc({}) == {}
