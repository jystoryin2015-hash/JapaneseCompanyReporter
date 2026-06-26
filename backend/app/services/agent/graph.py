from langgraph.graph import END, START, StateGraph

from app.services.agent import nodes
from app.services.agent.state import ReportWorkflowState


def _route_after_validate(state: ReportWorkflowState) -> str:
    if state.get("status") == "failed":
        return END
    return "research_company"


def build_report_graph():
    graph = StateGraph(ReportWorkflowState)

    graph.add_node("validate_input", nodes.validate_input)
    graph.add_node("research_company", nodes.research_company)
    graph.add_node("research_finance", nodes.research_finance)
    graph.add_node("research_hiring", nodes.research_hiring)
    graph.add_node("research_news", nodes.research_news)
    graph.add_node("analyze_culture", nodes.analyze_culture)
    graph.add_node("analyze_swot", nodes.analyze_swot)
    graph.add_node("build_recommendation", nodes.build_recommendation)
    graph.add_node("synthesize_executive_summary", nodes.synthesize_executive_summary)
    graph.add_node("finalize_report", nodes.finalize_report)

    graph.add_edge(START, "validate_input")
    graph.add_conditional_edges("validate_input", _route_after_validate)
    graph.add_edge("research_company", "research_finance")
    graph.add_edge("research_finance", "research_hiring")
    graph.add_edge("research_hiring", "research_news")
    graph.add_edge("research_news", "analyze_culture")
    graph.add_edge("analyze_culture", "analyze_swot")
    graph.add_edge("analyze_swot", "build_recommendation")
    graph.add_edge("build_recommendation", "synthesize_executive_summary")
    graph.add_edge("synthesize_executive_summary", "finalize_report")
    graph.add_edge("finalize_report", END)

    return graph.compile()


report_graph = build_report_graph()

# Backward-compatible alias used by the legacy agent route.
agent_graph = report_graph
