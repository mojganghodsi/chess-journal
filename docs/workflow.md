# Workflow

From requirements to shipping. A defect found in verification or in manual testing and review goes back to implementation.

```mermaid
flowchart TD
  R[Requirements] --> P[Prototype]
  P --> A[Architecture]
  A --> S[Specification]
  S --> I[Implementation]
  I --> V[Verification]
  V -->|Defect| I
  V --> H[PR handover]
  H --> D[Documentation]
  D --> M[Manual testing and review]
  M -->|Defect| I
  M -->|Approved| Ship[Ship]
```

The commands in this repository cover the steps up to Specification.

## Skills each command uses

| Command | Skills it uses |
| --- | --- |
| `/product` | None of its own; it uses the skills of whichever phase it runs |
| `/discover` | `interview-me` |
| `/refine` | `experience-first`, `doubt-driven-development` |
| `/prototype` | `experience-first` |
| `/architect-phase` | `architect`, `model-the-domain`, `api-and-interface-design`, `documentation-and-adrs`, and `doubt-driven-development` (only when needed) |
| `/spec` | `doubt-driven-development`, `documentation-and-adrs` |
