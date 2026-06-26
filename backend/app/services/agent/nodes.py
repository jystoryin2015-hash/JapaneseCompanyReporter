from typing import Any

from app.core.redis import get_redis
from app.services.agent.state import ReportWorkflowState
from app.services.report import generator, progress
from app.services.report.slugify import slugify_company


async def validate_input(state: ReportWorkflowState) -> ReportWorkflowState:
    company_name = state["company_name"].strip()
    redis = get_redis()
    if not company_name:
        await progress.mark_failed(redis, state["thread_id"], "Company name is required.")
        return {
            **state,
            "status": "failed",
            "error": "Company name is required.",
        }
    slug = slugify_company(company_name)
    await progress.mark_running(redis, state["thread_id"])

    return {
        **state,
        "company_name": company_name,
        "slug": slug,
        "status": "running",
        "error": None,
    }


async def research_company(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "company", "running")
    company = await generator.build_company_section(state["company_name"], state["slug"])
    await progress.update_step(redis, state["thread_id"], "company", "completed")
    return {**state, "company": company}


async def research_finance(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "finance", "running")
    finance = await generator.build_finance_section(state["company_name"], state["slug"])
    await progress.update_step(redis, state["thread_id"], "finance", "completed")
    return {**state, "finance": finance}


async def research_hiring(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "hiring", "running")
    hiring = await generator.build_hiring_section(state["company_name"], state["slug"])
    await progress.update_step(redis, state["thread_id"], "hiring", "completed")
    return {**state, "hiring": hiring}


async def research_news(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "news", "running")
    news = await generator.build_news_section(state["company_name"], state["slug"])
    await progress.update_step(redis, state["thread_id"], "news", "completed")
    return {**state, "news": news}


async def analyze_culture(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "culture", "running")
    culture = await generator.build_culture_section(state["company_name"], state["slug"])
    await progress.update_step(redis, state["thread_id"], "culture", "completed")
    return {**state, "culture": culture}


async def analyze_swot(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "swot", "running")
    context: dict[str, Any] = {
        "company": state.get("company"),
        "finance": state.get("finance"),
        "hiring": state.get("hiring"),
        "news": state.get("news"),
    }
    swot = await generator.build_swot_section(state["company_name"], state["slug"], context)
    await progress.update_step(redis, state["thread_id"], "swot", "completed")
    return {**state, "swot": swot}


async def build_recommendation(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "recommendation", "running")
    context = {
        "culture": state.get("culture"),
        "swot": state.get("swot"),
        "hiring": state.get("hiring"),
    }
    recommendation = await generator.build_recommendation_section(
        state["company_name"],
        state["slug"],
        context,
    )
    await progress.update_step(redis, state["thread_id"], "recommendation", "completed")
    return {**state, "recommendation": recommendation}


async def synthesize_executive_summary(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "executive_summary", "running")
    context = {
        "company": state.get("company"),
        "finance": state.get("finance"),
        "culture": state.get("culture"),
        "hiring": state.get("hiring"),
        "recommendation": state.get("recommendation"),
    }
    executive_summary = await generator.build_executive_summary(
        state["company_name"],
        state["slug"],
        context,
    )
    await progress.update_step(redis, state["thread_id"], "executive_summary", "completed")
    return {**state, "executive_summary": executive_summary}


async def finalize_report(state: ReportWorkflowState) -> ReportWorkflowState:
    if state.get("status") == "failed":
        return state

    redis = get_redis()
    await progress.update_step(redis, state["thread_id"], "finalize", "running")
    report = generator.finalize_report(state)
    await progress.update_step(redis, state["thread_id"], "finalize", "completed")
    await progress.mark_completed(redis, state["thread_id"])

    return {
        **state,
        "report": report,
        "status": "completed",
    }
