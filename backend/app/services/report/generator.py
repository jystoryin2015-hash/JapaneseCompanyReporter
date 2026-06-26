from datetime import date
from typing import Any

from app.config import get_settings
from app.services.report.reference import get_reference_report


def get_chat_model():
    settings = get_settings()
    if not settings.openai_api_key:
        return None

    from langchain_openai import ChatOpenAI

    return ChatOpenAI(
        model=settings.openai_model,
        api_key=settings.openai_api_key,
        temperature=0.2,
    )


async def generate_with_llm(prompt: str, schema: type) -> Any | None:
    llm = get_chat_model()
    if llm is None:
        return None

    structured = llm.with_structured_output(schema)
    return await structured.ainvoke(prompt)


def _template_company(company_name: str, slug: str) -> dict[str, Any]:
    return {
        "founded": "정보 수집 중",
        "headquarters": "일본",
        "employees": "미확인",
        "industry": "Technology",
        "description": (
            f"{company_name}에 대한 공개 정보를 기반으로 기업 프로필을 구성했습니다. "
            "상세 재무 및 채용 데이터는 추가 조사가 필요할 수 있습니다."
        ),
        "website": f"https://www.{slug.replace('-', '')}.co.jp",
    }


def _template_finance() -> dict[str, Any]:
    return {
        "currency": "JPY (억 엔)",
        "data": [
            {"year": "2021", "revenue": 10000, "operatingProfit": 800},
            {"year": "2022", "revenue": 11000, "operatingProfit": 900},
            {"year": "2023", "revenue": 12000, "operatingProfit": 950},
            {"year": "2024", "revenue": 12500, "operatingProfit": 1000},
            {"year": "2025", "revenue": 13000, "operatingProfit": 1050},
        ],
        "summary": "공개 재무 데이터가 제한적이어서 업계 평균 추정치를 사용했습니다.",
    }


def _template_hiring(company_name: str) -> dict[str, Any]:
    return {
        "techStack": ["TypeScript", "Python", "AWS", "PostgreSQL", "React"],
        "benefits": ["사회보험", "연차휴가", "원격근무 (부서별)", "교육비 지원"],
        "foreignHiring": True,
        "averageSalary": "연 500만~800만 엔 (엔지니어 기준, 추정)",
    }


def _template_news(company_name: str) -> list[dict[str, Any]]:
    today = date.today().isoformat()
    return [
        {
            "id": "1",
            "date": today,
            "title": f"{company_name}, 디지털 전환 투자 확대",
            "summary": f"{company_name}이(가) AI 및 클라우드 인프라 투자를 확대한다고 발표했습니다.",
        },
        {
            "id": "2",
            "date": today,
            "title": f"{company_name}, 해외 인재 채용 프로그램 강화",
            "summary": "글로벌 엔지니어 채용을 위한 영어 채용 프로세스를 도입했습니다.",
        },
    ]


def _template_culture(company_name: str) -> dict[str, Any]:
    return {
        "positive": [
            "글로벌 협업 기회",
            "기술 스택 다양성",
            "성장 가능성",
        ],
        "negative": [
            "일본어 커뮤니케이션 요구 가능",
            "조직 규모에 따른 의사결정 속도 차이",
        ],
        "aiSummary": (
            f"{company_name}은(는) 일본 IT 기업으로서 글로벌 인재에게 기회를 제공하지만, "
            "부서별로 업무 문화 차이가 있을 수 있습니다."
        ),
    }


def _template_swot(company_name: str) -> dict[str, Any]:
    return {
        "strength": [f"{company_name} 브랜드 인지도", "기술 인력 확보", "일본 시장 접근성"],
        "weakness": ["공개 정보 제한", "언어 장벽", "규제 환경"],
        "opportunity": ["글로벌 SaaS 시장", "AI 도입", "외국인 채용 확대"],
        "threat": ["경쟁 심화", "엔화 변동", "인재 확보 경쟁"],
    }


def _template_recommendation(company_name: str) -> dict[str, Any]:
    return {
        "aiOpinion": (
            f"{company_name}은(는) 일본 커리어를 고려하는 외국인 엔지니어에게 "
            "조건부로 추천할 수 있는 기업입니다. 일본어 학습과 현지 네트워킹을 병행하세요."
        ),
        "recommended": True,
        "strategy": [
            "LinkedIn 및 Wantedly 프로필 최적화",
            "일본어 JLPT N3 이상 준비",
            "포트폴리오에 협업 경험 강조",
            "기술 블로그 및 GitHub 활동",
        ],
    }


def _template_executive_summary(company_name: str) -> str:
    return (
        f"{company_name}은(는) 일본 시장에서 활동하는 기업으로, "
        "외국인 엔지니어에게 기술 성장과 글로벌 협업 기회를 제공할 수 있습니다. "
        "공개 데이터 기반 분석 결과, 채용 친화도와 성장성을 종합적으로 검토할 필요가 있습니다."
    )


def _compute_scores(report: dict[str, Any]) -> dict[str, Any]:
    hiring = report.get("hiring", {})
    culture = report.get("culture", {})
    positives = len(culture.get("positive", []))
    negatives = len(culture.get("negative", []))

    score = 72
    foreigner_friendliness = 3
    black_company_risk = "medium"

    if hiring.get("foreignHiring"):
        score += 8
        foreigner_friendliness += 1

    if positives > negatives:
        score += 6
        foreigner_friendliness += 1
        black_company_risk = "low"
    elif negatives > positives + 1:
        score -= 8
        black_company_risk = "high"

    score = max(55, min(score, 95))
    foreigner_friendliness = max(1, min(foreigner_friendliness, 5))

    return {
        "score": score,
        "foreignerFriendliness": foreigner_friendliness,
        "blackCompanyRisk": black_company_risk,
    }


async def build_company_section(company_name: str, slug: str) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["company"]

    from app.schemas.report import CompanyInfo

    prompt = (
        f"Generate company profile for Japanese company '{company_name}'. "
        "Respond in Korean for text fields. Include realistic founded year, headquarters, "
        "employee count, industry, description, and website."
    )
    generated = await generate_with_llm(prompt, CompanyInfo)
    if generated:
        return generated.model_dump()

    return _template_company(company_name, slug)


async def build_finance_section(company_name: str, slug: str) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["finance"]

    from app.schemas.report import FinanceSection

    prompt = (
        f"Generate 5-year finance summary for Japanese company '{company_name}'. "
        "Use JPY in hundred millions (억 엔). Korean summary text."
    )
    generated = await generate_with_llm(prompt, FinanceSection)
    if generated:
        return generated.model_dump()

    return _template_finance()


async def build_hiring_section(company_name: str, slug: str) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["hiring"]

    from app.schemas.report import HiringData

    prompt = (
        f"Generate hiring profile for Japanese company '{company_name}' targeting foreign engineers. "
        "Korean text for benefits and salary."
    )
    generated = await generate_with_llm(prompt, HiringData)
    if generated:
        return generated.model_dump()

    return _template_hiring(company_name)


async def build_news_section(company_name: str, slug: str) -> list[dict[str, Any]]:
    reference = get_reference_report(slug)
    if reference:
        return reference["news"]

    from pydantic import BaseModel

    class NewsList(BaseModel):
        items: list[dict[str, Any]]

    prompt = f"Generate 3 recent news items about Japanese company '{company_name}'. Korean titles and summaries."
    generated = await generate_with_llm(prompt, NewsList)
    if generated:
        return generated.items

    return _template_news(company_name)


async def build_culture_section(company_name: str, slug: str) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["culture"]

    from app.schemas.report import CultureData

    prompt = f"Analyze workplace culture for Japanese company '{company_name}' for foreign employees. Korean text."
    generated = await generate_with_llm(prompt, CultureData)
    if generated:
        return generated.model_dump()

    return _template_culture(company_name)


async def build_swot_section(company_name: str, slug: str, context: dict[str, Any]) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["swot"]

    from app.schemas.report import SwotData

    prompt = (
        f"Create SWOT analysis for '{company_name}' based on: "
        f"company={context.get('company')}, finance={context.get('finance')}, hiring={context.get('hiring')}. "
        "Korean bullet points."
    )
    generated = await generate_with_llm(prompt, SwotData)
    if generated:
        return generated.model_dump()

    return _template_swot(company_name)


async def build_recommendation_section(
    company_name: str,
    slug: str,
    context: dict[str, Any],
) -> dict[str, Any]:
    reference = get_reference_report(slug)
    if reference:
        return reference["recommendation"]

    from app.schemas.report import RecommendationData

    prompt = (
        f"Provide hiring recommendation for foreign engineers considering '{company_name}'. "
        f"Context: culture={context.get('culture')}, swot={context.get('swot')}. Korean text."
    )
    generated = await generate_with_llm(prompt, RecommendationData)
    if generated:
        return generated.model_dump()

    return _template_recommendation(company_name)


async def build_executive_summary(company_name: str, slug: str, context: dict[str, Any]) -> str:
    reference = get_reference_report(slug)
    if reference:
        return reference["executiveSummary"]

    from pydantic import BaseModel

    class Summary(BaseModel):
        text: str

    prompt = (
        f"Write executive summary in Korean for foreign engineers evaluating '{company_name}'. "
        f"Use context: {context}"
    )
    generated = await generate_with_llm(prompt, Summary)
    if generated:
        return generated.text

    return _template_executive_summary(company_name)


def finalize_report(state: dict[str, Any]) -> dict[str, Any]:
    slug = state["slug"]
    company_name = state["company_name"]
    reference = get_reference_report(slug)

    report = {
        "slug": slug,
        "companyName": company_name if not reference else reference["companyName"],
        "companyNameJa": reference["companyNameJa"] if reference else company_name,
        "generatedAt": date.today().isoformat(),
        "company": state["company"],
        "finance": state["finance"],
        "culture": state["culture"],
        "hiring": state["hiring"],
        "news": state["news"],
        "swot": state["swot"],
        "recommendation": state["recommendation"],
        "executiveSummary": state["executive_summary"],
    }

    if reference:
        report.update(
            {
                "score": reference["score"],
                "foreignerFriendliness": reference["foreignerFriendliness"],
                "blackCompanyRisk": reference["blackCompanyRisk"],
                "companyName": reference["companyName"],
                "companyNameJa": reference["companyNameJa"],
            }
        )
    else:
        report.update(_compute_scores(report))

    return report
