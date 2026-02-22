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

from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class ERStatus(str, Enum):
    DISCOVERY = "Discovery"
    SCOPING = "Scoping"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    CLOSED = "Closed"


class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"
    AT_RISK = "at_risk"


class HygieneStatus(str, Enum):
    COMPLETE = "complete"
    INCOMPLETE = "incomplete"
    NEEDS_REVIEW = "needs_review"


class Stakeholder(BaseModel):
    name: str
    role: str
    link: str | None = None


class WeeklyUpdate(BaseModel):
    date: str
    content: str
    author: str


class AssetDetail(BaseModel):
    type: str
    url: str


class Asset(BaseModel):
    type: str
    url: str | None = None
    details: list[AssetDetail] | None = None
    additional_details: dict[str, str] | None = None


class RevenueTracking(BaseModel):
    amount: float
    data: str


class UpdateERRequest(BaseModel):
    """Partial update for app-managed fsa_ fields only."""
    fsa_status: ERStatus | None = None
    fsa_start_date: str | None = None
    fsa_end_date: str | None = None
    fsa_er_usecase: str | None = None
    fsa_er_products: list[str] | None = None
    fsa_er_tags: list[str] | None = None
    fsa_er_category: list[str] | None = None
    fsa_er_insights: str | None = None
    fsa_er_retro: str | None = None
    fsa_prod_retro: str | None = None
    fsa_er_pillar_solution_type: str | None = None
    fsa_assets: list[Asset] | None = None
    fsa_workload_gross_revenue_tracking: list[RevenueTracking] | None = None
    fsa_sentiment: Sentiment | None = None
    fsa_blockers: list[str] | None = None
    fsa_stakeholders: list[Stakeholder] | None = None
    fsa_collaborators: list[str] | None = None
    fsa_hygiene_status: HygieneStatus | None = None
    fsa_effort_percentage: float | None = None
    fsa_member_effort: dict[str, float] | None = None
    fsa_sort_order: int | None = None


class UpdateStatusRequest(BaseModel):
    """Status-only update (for Kanban drag-drop)."""
    fsa_status: ERStatus


class AddWeeklyUpdateRequest(BaseModel):
    """Add a single weekly update entry."""
    date: str
    content: str
    author: str


class ReorderRequest(BaseModel):
    """Batch reorder ERs by setting sort_order values."""
    order: list[dict[str, Any]] = Field(
        ..., description="List of {id: str, fsa_sort_order: int}"
    )
