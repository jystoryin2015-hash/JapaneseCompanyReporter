from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from redis.asyncio import Redis

from app.api.deps import get_thread_id
from app.core.redis import get_redis
from app.schemas.agent import AgentRunRequest, AgentRunResponse
from app.schemas.report import ReportJobStatus
from app.services.report import progress, runner
from app.services.report.slugify import slugify_company

router = APIRouter()


@router.post("/run", response_model=AgentRunResponse, deprecated=True)
async def run_agent(
    payload: AgentRunRequest,
    background_tasks: BackgroundTasks,
    redis: Redis = Depends(get_redis),
) -> AgentRunResponse:
    company_name = payload.company_name.strip()
    if not company_name:
        raise HTTPException(status_code=400, detail="Company name is required")

    thread_id = get_thread_id(payload.thread_id)
    slug = slugify_company(company_name)
    await progress.create_job(redis, thread_id, company_name, slug)
    background_tasks.add_task(runner.run_report_workflow, thread_id, company_name)

    return AgentRunResponse(
        thread_id=thread_id,
        slug=slug,
        company_name=company_name,
        status="pending",
        message="Report workflow started.",
    )


@router.get("/jobs/{thread_id}", response_model=ReportJobStatus)
async def get_agent_job(
    thread_id: str,
    redis: Redis = Depends(get_redis),
) -> ReportJobStatus:
    job = await progress.get_job_status(redis, thread_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Report job not found")
    return job
