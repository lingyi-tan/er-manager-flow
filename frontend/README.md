# Ikigai Frontend

This project follows a standard React/Frontend architecture designed for scalability and maintainability.

## Folder Structure & Patterns

The codebase is organized into the following directories within `src/`:

- **`api/`**: Contains the service layer for interacting with external APIs, including request configurations and response handling.
- **`assets/`**: Static assets like images, fonts, and SVGs that can be imported into components.
- **`components/`**: Reusable UI components. This may include atomic elements (buttons, inputs) and more complex, feature-specific components.
- **`context/`**: React Context providers and consumers for managing and sharing state across the component tree without prop-drilling.
- **`hooks/`**: Custom React hooks to encapsulate and reuse stateful logic across different components.
- **`layouts/`**: Reusable layout components (e.g., `MainLayout`, `AuthLayout`) that define the high-level structure of pages.
- **`pages/`**: Top-level components that represent specific routes or views within the application.
- **`state/`**: Logic for global state management (e.g., Redux, Zustand, or advanced context patterns).
- **`styles/`**: Global styles, themes, and CSS-in-JS configurations.
- **`types/`**: Centralized TypeScript interfaces and type definitions used throughout the project.
- **`utils/`**: Stateless helper functions and utility constants.

## Technical Patterns

- **Component-Driven Development**: Building small, reusable components.
- **Hooks for Logic**: Preferring custom hooks over mixing logic directly into component rendering.
- **Type Safety**: Leveraging TypeScript for end-to-end type safety from API responses to UI rendering.
- **Service Layer**: Decoupling API calls from component logic through the `api/` directory.


## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) with your browser to see the result.


## Airlock workaround
To not have internal registry paths in the lock file, run the following commands

```bash
npm config set registry https://registry.npmjs.org
npm i --package-lock-only
```