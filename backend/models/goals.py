"""Pydantic schemas for financial goals management."""

from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional, List, Literal
from datetime import datetime, timezone


class GoalBase(BaseModel):
    """Base goal model with common fields."""

    name: str = Field(..., min_length=1, max_length=100, description="Goal name")
    target_amount: float = Field(..., gt=0, description="Target amount in rupees")
    timeline_months: int = Field(..., gt=0, le=1200, description="Timeline in months (1-1200)")
    priority: Literal["low", "medium", "high", "critical"] = Field(
        default="medium", description="Goal priority"
    )
    category: Optional[str] = Field("Wealth Building", max_length=50, description="Goal category")
    description: Optional[str] = Field(None, max_length=500, description="Goal description")

    @field_validator('name')
    @classmethod
    def sanitize_name(cls, v: str) -> str:
        """Sanitize goal name to prevent XSS."""
        # Remove any HTML tags
        import re
        return re.sub(r'<[^>]*>', '', v).strip()

    @field_validator('description')
    @classmethod
    def sanitize_description(cls, v: Optional[str]) -> Optional[str]:
        """Sanitize description to prevent XSS."""
        if v is None:
            return None
        import re
        return re.sub(r'<[^>]*>', '', v).strip()


class GoalCreate(GoalBase):
    """Request model for creating a new goal."""

    pass


class GoalUpdate(BaseModel):
    """Request model for updating a goal."""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    target_amount: Optional[float] = Field(None, gt=0)
    timeline_months: Optional[int] = Field(None, gt=0, le=1200)
    priority: Optional[Literal["low", "medium", "high", "critical"]] = None
    category: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = Field(None, max_length=500)
    achieved: Optional[bool] = None

    @field_validator('name')
    @classmethod
    def sanitize_name(cls, v: Optional[str]) -> Optional[str]:
        """Sanitize goal name to prevent XSS."""
        if v is None:
            return None
        import re
        return re.sub(r'<[^>]*>', '', v).strip()

    @field_validator('description')
    @classmethod
    def sanitize_description(cls, v: Optional[str]) -> Optional[str]:
        """Sanitize description to prevent XSS."""
        if v is None:
            return None
        import re
        return re.sub(r'<[^>]*>', '', v).strip()


class GoalResponse(GoalBase):
    """Response model for a goal."""

    id: str
    category: str = Field(default="Wealth Building", description="Goal category")
    target_date: Optional[str] = Field(default=None, description="Target date ISO string")
    achieved: bool = Field(default=False, description="Whether goal is achieved")
    current_amount: float = Field(default=0, description="Current allocated amount")
    completion_percentage: float = Field(default=0, description="Completion percentage")
    monthly_suggested_contribution: float = Field(
        default=0, description="Suggested monthly contribution"
    )
    status: Literal["on-track", "behind", "ahead", "completed"] = Field(
        default="on-track", description="Goal status"
    )
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

    model_config = ConfigDict(from_attributes=True)


class GoalsListResponse(BaseModel):
    """Response model for listing all goals."""

    goals: List[GoalResponse]
    total_count: int
    total_target_amount: float
    total_current_amount: float
    overall_completion: float
