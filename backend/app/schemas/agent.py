from pydantic import BaseModel, Field


class AgentRunRequest(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=255)
    thread_id: str | None = None


class AgentRunResponse(BaseModel):
    thread_id: str
    slug: str
    company_name: str
    status: str
    message: str
