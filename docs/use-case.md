# Why "no trouble found"

The use case behind the Automotive book, and how it was chosen. Sources read in December 2026.

## The problem

Some electrical faults come and go. In the workshop the car behaves. Technicians replace the most
suspicious part, the supplier tests it and finds nothing wrong, and the customer comes back. The
industry calls this **no trouble found**, or NTF.

## Why this one

| Question | Answer |
|---|---|
| Is it real? | Yes, and it has been studied for decades |
| Is it big? | 30% to 70% of returned electronic parts are commonly reported as NTF ([Symestic](https://www.symestic.com/en-us/what-is/ntf)). Carmakers paid about 66 billion dollars in warranty claims in 2025 ([Warranty Week](https://www.warrantyweek.com/)). Nobody publishes how much of that is NTF |
| Does it hurt people? | 12% of repairs were not right after the first visit, and only half of those customers would surely return ([J.D. Power](https://www.jdpower.com/business/press-releases/2025-us-customer-service-index-csi-study/)) |
| Is the cause understood? | Yes. Vibration and temperature wear the contacts ([connector study](https://hal.science/hal-01119575v1/document)) |
| Can it be solved with what exists? | Mostly. Lost conditions, scattered knowledge, late feedback and no view across cars are all information problems |
| Does it need more than a chatbot? | Yes: language model, search, classification, an agent and a team of agents, each for a real reason |
| Does it stay away from work material? | Yes. Workshops and customers, with an invented carmaker. No employer or client content |

## What is invented

Veldt Motors, Ines, Jonas, Echo, connector C217, all bulletins, all prices, all results. The physics
is right in its direction and simplified in its numbers.

## Papers behind chapters 7 and 10

- Seven failure points of RAG: [Barnett et al., 2024](https://arxiv.org/abs/2401.05856)
- Why multi-agent systems fail: [Cemri et al., 2025](https://arxiv.org/abs/2503.13657)
- Agents judged by the end state: [τ-bench, 2024](https://arxiv.org/abs/2406.12045)
