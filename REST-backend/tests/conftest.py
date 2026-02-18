# Copyright 2026 Google LLC
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

from unittest.mock import MagicMock

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from src.main import app
from src.utils.firestore import get_firestore_client


@pytest.fixture
def mock_firestore():
    """Fixture to provide a mocked Firestore client."""
    return MagicMock()


@pytest_asyncio.fixture
async def client(mock_firestore):
    """Fixture to provide an AsyncClient for testing with mocked Firestore."""
    # Override the get_firestore_client dependency
    app.dependency_overrides[get_firestore_client] = lambda: mock_firestore

    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as ac:
        yield ac

    # Clean up overrides after the test
    app.dependency_overrides.clear()
