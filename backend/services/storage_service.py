import json
import os
from datetime import datetime

TEST_JSON_DIR = "test_payloads"
os.makedirs(TEST_JSON_DIR, exist_ok=True)

def save_payload_to_file(payload: dict) -> str:
    """Saves the user input payload as a timestamped JSON file for testing."""
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"trip_request_{timestamp_str}.json"
    file_path = os.path.join(TEST_JSON_DIR, filename)

    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    return file_path