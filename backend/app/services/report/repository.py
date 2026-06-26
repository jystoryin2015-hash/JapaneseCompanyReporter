import json
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import CompanyReportRecord
from app.schemas.report import CompanyReport
from app.services.report.reference import get_reference_report


async def get_report_by_slug(session: AsyncSession, slug: str) -> CompanyReport | None:
    result = await session.execute(
        select(CompanyReportRecord).where(CompanyReportRecord.slug == slug)
    )
    record = result.scalar_one_or_none()
    if record is not None:
        return CompanyReport.model_validate(json.loads(record.report_json))

    reference = get_reference_report(slug)
    if reference is not None:
        return CompanyReport.model_validate(reference)

    return None


async def save_report(session: AsyncSession, report: dict[str, Any]) -> CompanyReport:
    validated = CompanyReport.model_validate(report)
    payload = validated.model_dump()

    result = await session.execute(
        select(CompanyReportRecord).where(CompanyReportRecord.slug == validated.slug)
    )
    record = result.scalar_one_or_none()

    if record is None:
        record = CompanyReportRecord(
            slug=validated.slug,
            company_name=validated.companyName,
            report_json=json.dumps(payload, ensure_ascii=False),
        )
        session.add(record)
    else:
        record.company_name = validated.companyName
        record.report_json = json.dumps(payload, ensure_ascii=False)

    await session.commit()
    await session.refresh(record)
    return validated
