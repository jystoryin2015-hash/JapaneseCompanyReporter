from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_session
from app.core.redis import get_redis
from app.schemas.report import (
    CompanyReport,
    GenerateReportRequest,
    GenerateReportResponse,
    ReportJobStatus,
)
from app.services.report import progress, repository, runner
from app.services.report.slugify import slugify_company

router = APIRouter()


def _new_thread_id() -> str:
    return str(uuid4())


@router.post("/generate", response_model=GenerateReportResponse, status_code=status.HTTP_202_ACCEPTED)
async def generate_report(
    payload: GenerateReportRequest,
    background_tasks: BackgroundTasks,
    redis: Redis = Depends(get_redis),
) -> GenerateReportResponse:
    company_name = payload.company_name.strip()
    if not company_name:
        raise HTTPException(status_code=400, detail="Company name is required")

    thread_id = _new_thread_id()
    slug = slugify_company(company_name)
    await progress.create_job(redis, thread_id, company_name, slug)
    background_tasks.add_task(runner.run_report_workflow, thread_id, company_name)

    return GenerateReportResponse(
        thread_id=thread_id,
        slug=slug,
        company_name=company_name,
        status="pending",
    )


@router.get("/jobs/{thread_id}", response_model=ReportJobStatus)
async def get_report_job(
    thread_id: str,
    redis: Redis = Depends(get_redis),
) -> ReportJobStatus:
    job = await progress.get_job_status(redis, thread_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Report job not found")
    return job


@router.get("/{slug}", response_model=CompanyReport)
async def get_report(
    slug: str,
    session: AsyncSession = Depends(get_session),
) -> CompanyReport:
    report = await repository.get_report_by_slug(session, slug)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    return report
