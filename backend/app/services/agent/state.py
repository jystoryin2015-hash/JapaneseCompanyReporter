from typing import Any, Literal, TypedDict


class ReportWorkflowState(TypedDict, total=False):
    thread_id: str
    company_name: str
    slug: str
    status: Literal["pending", "running", "completed", "failed"]
    error: str | None
    company: dict[str, Any]
    finance: dict[str, Any]
    hiring: dict[str, Any]
    news: list[dict[str, Any]]
    culture: dict[str, Any]
    swot: dict[str, Any]
    recommendation: dict[str, Any]
    executive_summary: str
    report: dict[str, Any]
