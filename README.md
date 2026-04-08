# TaskFlow: Professional Task Management App

TaskFlow is a high-performance, offline-first task management application built with React Native CLI, NativeWind v4, and Supabase. It features real-time synchronization, optimistic UI, smart reminders, and a premium dual-theme experience.

## ✨ Core Features
- **Offline-First**: Instant loading with local AsyncStorage caching.
- **Real-Time Sync**: Seamless bi-directional synchronization with Supabase.
- **Smart Reminders**: Local due-date notifications using `@notifee/react-native`.
- **Advanced Filtering**: Sort by Date/Priority and search by keywords instantly.
- **Premium UI/UX**: Professional Dark/Light themes with Reanimated animations and Haptic feedback.
- **Secure Auth**: Robust email/password authentication via Supabase.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [React Native CLI](https://reactnative.dev/docs/environment-setup)
- Android Studio / Xcode configured for development
- A [Supabase](https://supabase.com/) project

### Installation
1. **Clone & Install**:
   ```bash
   npm install
   ```
2. **Environment Setup**:
   Create a `.env` file in the root directory (see `.env.example`):
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. **Database Setup**:
   Follow the [Supabase Setup Guide](docs/SUPABASE.md) to configure your database and RLS policies.

### Running the App
- **Android**:
  ```bash
  npm run android
  ```
- **iOS**:
  ```bash
  npm run ios
  ```

## 🛠️ Tech Stack
- **Framework**: React Native CLI
- **Styling**: NativeWind v4 (Tailwind CSS)
- **Backend**: Supabase (Auth, DB)
- **Database**: PostgreSQL
- **State Management**: React Hooks + Context API
- **Local Storage**: AsyncStorage
- **Notifications**: Notifee
- **Animations**: React Native Reanimated

## 📂 Documentation
- [Architecture & Patterns](docs/ARCHITECTURE.md)
- [Supabase Setup & RLS](docs/SUPABASE.md)

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
