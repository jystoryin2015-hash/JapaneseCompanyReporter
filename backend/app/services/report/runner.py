import logging

from app.core.database import AsyncSessionLocal
from app.core.redis import get_redis
from app.services.agent.graph import report_graph
from app.services.report import progress, repository

logger = logging.getLogger(__name__)


async def run_report_workflow(thread_id: str, company_name: str) -> None:
    redis = get_redis()
    initial_state = {
        "thread_id": thread_id,
        "company_name": company_name,
        "status": "pending",
    }

    try:
        final_state = await report_graph.ainvoke(initial_state)

        if final_state.get("status") == "failed":
            await progress.mark_failed(redis, thread_id, final_state.get("error", "Workflow failed"))
            return

        report = final_state.get("report")
        if not report:
            await progress.mark_failed(redis, thread_id, "Report was not generated")
            return

        async with AsyncSessionLocal() as session:
            await repository.save_report(session, report)

    except Exception as exc:
        logger.exception("Report workflow failed for thread %s", thread_id)
        await progress.mark_failed(redis, thread_id, str(exc))
