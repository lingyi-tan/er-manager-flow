# Tech Stack

## Frontend
*   **Primary Programming Language**: JavaScript
*   **Framework**: React
*   **CSS Framework**: Tailwind CSS

## Data Management
*   **Current**: CSV files for source of truth, in-app state for enrichment.
*   **Future Consideration**: Modular architecture to allow replacing mocked data sources with real APIs (e.g., CRM, HR systems) and a robust database solution if persistence beyond local storage is required.

## AI/ML Integration
*   **Approach**: AI-assisted features will initially use mock responses or simulated LLM calls. The architecture will support future integration with actual LLM services for dynamic content generation and contextual assistance.

## Deployment
*   **Platform**: Google Cloud Run
*   **Build Tool**: Vite (for frontend)
