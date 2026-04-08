# Architecture & Technical Documentation

TaskFlow is designed for high performance and reliability with an **Offline-First** core.

## 🏗️ Architecture Patterns

### 1. Custom Hook Pattern (`useTasks`)
The primary source of truth for task data is the `useTasks` hook. It centralizes all CRUD operations and state handling:
- **Optimistic UI**: When adding/deleting/updating, the UI state is updated **instantly** before the network request completes.
- **Rollback Logic**: If a network request fails, the state is rolled back to its previous value to ensure data integrity.
- **Bi-Directional Sync**: 
    - **Cloud -> Local**: Every launch, it revalidates local data from Supabase.
    - **Local -> Cloud**: Each operation is persisted to Supabase and cached locally.

### 2. Context API (`AuthContext`)
The `AuthContext` provides a global authentication state:
- Manages session persistence.
- Handles user login, sign-up, and sign-out.
- Restricts data access with a `user_id` foreign key on the `tasks` table.

### 3. NativeWind v4 (Tailwind CSS)
Styling follows a utility-first approach integrated into the React Native runtime:
- **Theming**: Dynamic switching between Light and Dark modes.
- **Performance**: High frame rate by leveraging Native CSS-to-Native interop.

## 💾 Caching & Offline Strategy

- **AsyncStorage**: All tasks are serialized and stored locally. On app start, the cache is loaded instantly, then silently updated from the cloud.
- **Optimistic Delete with Undo**: Deletions show an immediate 3s "Undo" snackbar to improve the user experience.

## 🔔 Smart Reminders

The app utilizes `@notifee/react-native` for local notifications:
- **Scheduling**: Reminders are scheduled **1 hour before** a task's due date.
- **Lifecycle**: Notifications are automatically cancelled when a task is marked as "completed" or deleted.

## 🛡️ Error Handling Strategies

- **Network Resilience**: Uses `AsyncStorage` as a fallback.
- **Validation**: Uses `zod` for strong schema validation in the Auth flow.
- **Consistent UI**: Every CRUD operation is wrapped in a try/catch block with descriptive `Alert.alert` feedback for the user.
