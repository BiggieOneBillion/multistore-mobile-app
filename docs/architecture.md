# Architecture

This document describes the high-level architecture of the Multistore application.

## Directory Structure

- `app/`: Contains the application routes and screens using Expo Router.
    - `(tabs)/`: Tab-based navigation routes.
    - `(account-management)/`: Routes for user authentication and profile management.
- `components/`: Reusable UI components shared across the application.
- `services/`: Contains API service layers and integration logic.
    - `api/`: Individual service files for different entities (auth, products, orders, etc.).
- `store/`: Zustand stores for global state management (e.g., user session, cart).
- `hooks/`: Custom React hooks for shared logic.
- `libs/`: External libraries or helper utilities.
- `types/`: TypeScript type definitions and interfaces.
- `assets/`: Static assets like images and fonts.

## Key Patterns

### File-Based Routing
The app uses `expo-router`, where the file structure in the `app/` directory defines the navigation paths. This makes navigation intuitive and easy to manage.

### Service Layer
API calls are abstracted into a service layer located in `services/api/`. This keeps the components clean and allows for easy reuse of API logic.

### State Management
- **Local State:** Component-level state is managed using standard React `useState` and `useReducer`.
- **Global State:** Shared application state like user information and shopping cart items are managed via **Zustand**.
- **Server State:** Data fetching, caching, and background synchronization are handled by **React Query**, which provides a robust way to manage asynchronous data.

### Styling with NativeWind
The application leverages NativeWind to bring Tailwind CSS utilities to React Native. This allows for rapid UI development and a consistent design system throughout the app.

### API Integration and Validation
All API requests and responses are strongly typed using TypeScript. Where applicable, `zod` is used for runtime validation of API responses and form data.
