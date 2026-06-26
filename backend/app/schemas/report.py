from typing import Literal

from pydantic import BaseModel, Field


class FinanceDataPoint(BaseModel):
    year: str
    revenue: float
    operatingProfit: float


class CultureData(BaseModel):
    positive: list[str]
    negative: list[str]
    aiSummary: str


class HiringData(BaseModel):
    techStack: list[str]
    benefits: list[str]
    foreignHiring: bool
    averageSalary: str


class NewsItem(BaseModel):
    id: str
    date: str
    title: str
    summary: str


class SwotData(BaseModel):
    strength: list[str]
    weakness: list[str]
    opportunity: list[str]
    threat: list[str]


class RecommendationData(BaseModel):
    aiOpinion: str
    recommended: bool
    strategy: list[str]


class CompanyInfo(BaseModel):
    founded: str
    headquarters: str
    employees: str
    industry: str
    description: str
    website: str


class FinanceSection(BaseModel):
    currency: str
    data: list[FinanceDataPoint]
    summary: str


class CompanyReport(BaseModel):
    slug: str
    companyName: str
    companyNameJa: str
    generatedAt: str
    score: int = Field(ge=0, le=100)
    foreignerFriendliness: int = Field(ge=1, le=5)
    blackCompanyRisk: Literal["low", "medium", "high"]
    executiveSummary: str
    company: CompanyInfo
    finance: FinanceSection
    culture: CultureData
    hiring: HiringData
    news: list[NewsItem]
    swot: SwotData
    recommendation: RecommendationData


class WorkflowStepStatus(BaseModel):
    id: str
    label: str
    status: Literal["waiting", "running", "completed", "failed"]


class GenerateReportRequest(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=255)


class GenerateReportResponse(BaseModel):
    thread_id: str
    slug: str
    company_name: str
    status: Literal["pending", "running", "completed", "failed"]


class ReportJobStatus(BaseModel):
    thread_id: str
    slug: str
    company_name: str
    status: Literal["pending", "running", "completed", "failed"]
    progress: int = Field(ge=0, le=100)
    current_step: str | None = None
    steps: list[WorkflowStepStatus]
    error: str | None = None
