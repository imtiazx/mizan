// Where the real-world facts come from. Read in December 2026.
export const sources: Record<string, { by: string; title: string; url: string }> = {
  jd: { by: "J.D. Power, 2025", title: "2025 U.S. Customer Service Index Study", url: "https://www.jdpower.com/business/press-releases/2025-us-customer-service-index-csi-study/" },
  ww: { by: "Warranty Week, 2026", title: "Worldwide Auto Warranty Report", url: "https://www.warrantyweek.com/" },
  survey: { by: "Automotive Warranty Survey", title: "Global Automotive Warranty Survey Report", url: "https://silo.tips/download/global-automotive-warranty-survey-report" },
  ntf: { by: "Symestic", title: "NTF rate: formula and root causes", url: "https://www.symestic.com/en-us/what-is/ntf" },
  clepa: { by: "CLEPA", title: "Warranty principles in the automotive industry", url: "https://www.clepa.eu/wp-content/uploads/2025/04/Warrenty-Guidelines_all-documents.pdf" },
  fret: { by: "HAL, connector study", title: "Study of minimum fretting for connectors used in automotive applications", url: "https://hal.science/hal-01119575v1/document" },
  mast: { by: "Cemri et al., 2025", title: "Why do multi-agent LLM systems fail?", url: "https://arxiv.org/abs/2503.13657" },
  seven: { by: "Barnett et al., 2024", title: "Seven failure points when engineering a retrieval augmented generation system", url: "https://arxiv.org/abs/2401.05856" },
  tau: { by: "τ-bench, 2024", title: "τ-bench: a benchmark for tool-agent-user interaction", url: "https://arxiv.org/abs/2406.12045" },
  otel: { by: "OpenTelemetry", title: "Semantic conventions for generative AI", url: "https://github.com/open-telemetry/semantic-conventions-genai" },
  owasp: { by: "OWASP, 2026", title: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" },
};
