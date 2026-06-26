import json
from typing import Any, Literal

from redis.asyncio import Redis

from app.schemas.report import ReportJobStatus, WorkflowStepStatus

JOB_TTL_SECONDS = 3600

WORKFLOW_STEPS: list[tuple[str, str]] = [
    ("company", "Company Agent"),
    ("finance", "Finance Agent"),
    ("hiring", "Hiring Agent"),
    ("news", "News Agent"),
    ("culture", "Culture Agent"),
    ("swot", "SWOT Agent"),
    ("recommendation", "Recommendation Agent"),
    ("executive_summary", "Executive Summary"),
    ("finalize", "Finalize Report"),
]

VISIBLE_STEP_IDS = {"company", "finance", "hiring", "news"}


def _job_key(thread_id: str) -> str:
    return f"report:job:{thread_id}"


def _default_steps(status: Literal["waiting", "running", "completed", "failed"] = "waiting") -> list[dict[str, str]]:
    return [{"id": step_id, "label": label, "status": status} for step_id, label in WORKFLOW_STEPS]


async def create_job(redis: Redis, thread_id: str, company_name: str, slug: str) -> None:
    payload = {
        "thread_id": thread_id,
        "slug": slug,
        "company_name": company_name,
        "status": "pending",
        "progress": 0,
        "current_step": None,
        "steps": _default_steps(),
        "error": None,
    }
    await redis.set(_job_key(thread_id), json.dumps(payload), ex=JOB_TTL_SECONDS)


async def _load_job(redis: Redis, thread_id: str) -> dict[str, Any] | None:
    raw = await redis.get(_job_key(thread_id))
    if not raw:
        return None
    return json.loads(raw)


async def get_job_status(redis: Redis, thread_id: str) -> ReportJobStatus | None:
    payload = await _load_job(redis, thread_id)
    if payload is None:
        return None

    return ReportJobStatus(
        thread_id=payload["thread_id"],
        slug=payload["slug"],
        company_name=payload["company_name"],
        status=payload["status"],
        progress=payload["progress"],
        current_step=payload.get("current_step"),
        steps=[WorkflowStepStatus(**step) for step in payload["steps"]],
        error=payload.get("error"),
    )


async def mark_running(redis: Redis, thread_id: str) -> None:
    payload = await _load_job(redis, thread_id)
    if payload is None:
        return
    payload["status"] = "running"
    await redis.set(_job_key(thread_id), json.dumps(payload), ex=JOB_TTL_SECONDS)


async def update_step(redis: Redis, thread_id: str, step_id: str, step_status: str) -> None:
    payload = await _load_job(redis, thread_id)
    if payload is None:
        return

    step_ids = [step for step, _ in WORKFLOW_STEPS]
    current_index = step_ids.index(step_id)

    for index, step in enumerate(payload["steps"]):
        if index < current_index:
            step["status"] = "completed"
        elif step["id"] == step_id:
            step["status"] = step_status
        elif index > current_index:
            step["status"] = "waiting"

    completed = sum(1 for step in payload["steps"] if step["status"] == "completed")
    payload["current_step"] = step_id
    payload["progress"] = min(int((completed / len(payload["steps"])) * 100), 99)
    payload["status"] = "running"
    await redis.set(_job_key(thread_id), json.dumps(payload), ex=JOB_TTL_SECONDS)


async def mark_completed(redis: Redis, thread_id: str) -> None:
    payload = await _load_job(redis, thread_id)
    if payload is None:
        return

    for step in payload["steps"]:
        step["status"] = "completed"
    payload["status"] = "completed"
    payload["progress"] = 100
    payload["current_step"] = "finalize"
    await redis.set(_job_key(thread_id), json.dumps(payload), ex=JOB_TTL_SECONDS)


async def mark_failed(redis: Redis, thread_id: str, error: str) -> None:
    payload = await _load_job(redis, thread_id)
    if payload is None:
        return

    payload["status"] = "failed"
    payload["error"] = error
    if payload.get("current_step"):
        for step in payload["steps"]:
            if step["id"] == payload["current_step"]:
                step["status"] = "failed"
                break
    await redis.set(_job_key(thread_id), json.dumps(payload), ex=JOB_TTL_SECONDS)
