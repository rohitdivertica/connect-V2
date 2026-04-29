from __future__ import annotations

import logging
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from connect.auth import AuthenticatedUser, require_user

log = logging.getLogger(__name__)
router = APIRouter(prefix="/v1/dashboard", tags=["dashboard"])


class SessionsByOutcomeDay(BaseModel):
    date: str
    human: int
    dnc: int
    medium: int
    low: int
    high: int


class StatWithChange(BaseModel):
    pct: float | None = None
    count: int | None = None
    change: float
    sessions: int | None = None
    sessionPct: float | None = None


class DashboardStatsResponse(BaseModel):
    period: str
    verifiedHumans: StatWithChange
    threatsBlocked: StatWithChange
    didNotComplete: StatWithChange
    totalInvites: StatWithChange
    sessionsByOutcome: list[SessionsByOutcomeDay]


def _last_7_days() -> list[SessionsByOutcomeDay]:
    days = []
    today = datetime.now(tz=UTC).date()
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        label = d.strftime("%a %-d")
        days.append(SessionsByOutcomeDay(
            date=label,
            human=0, dnc=0, medium=0, low=0, high=0,
        ))
    return days


@router.get("/stats", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    user: AuthenticatedUser = Depends(require_user),
) -> DashboardStatsResponse:
    log.info("dashboard.stats.requested user_id=%s org_id=%s", user.user_id, user.org_id)
    return DashboardStatsResponse(
        period="This Week",
        verifiedHumans=StatWithChange(pct=0.0, change=0.0, sessions=0),
        threatsBlocked=StatWithChange(count=0, change=0.0, sessionPct=0.0),
        didNotComplete=StatWithChange(pct=0.0, change=0.0, sessions=0),
        totalInvites=StatWithChange(count=0, change=0.0),
        sessionsByOutcome=_last_7_days(),
    )
