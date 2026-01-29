# Implementation Plan - Truber (Uber for Services)

## Goal
Create a mobile application using React Native (Expo) that connects clients with service providers (electricity, plumbing, etc.) in a "Uber-like" interface.
Key features: Real-time map search, service requests with photos, budget ranges, proposal system (Accept/Reject), and milestone-based payments.

## Architecture
- **Framework**: Expo (React Native).
- **Navigation**: `expo-router` (File-based routing).
- **Styling**: `StyleSheet` with a centralized Theme System (Dark Mode, Glassmorphism).
- **Maps**: `react-native-maps`.
- **State Management**: React Context or local state (for MVP).
- **Assets**: `lucide-react-native` for icons.

## Tasks

### Phase 1: Setup & Configuration
- [x] Create Expo Project.
- [ ] Install `expo-router` and required dependencies (`react-native-screens`, `react-native-safe-area-context`, etc.).
- [ ] Install `react-native-maps` and `expo-location`.
- [ ] Install UI utilities (`expo-blur`, `expo-image-picker`).
- [ ] Configure `app.json` and `babel.config.js` (if needed for Reanimated/Plugins).

### Phase 2: Design System (Dark/Premium)
- [ ] Create `constants/Colors.ts` with a premium palette (Deep Charcoal, Neon Blue/Amber, White).
- [ ] Create `components/ThemedText.tsx`, `components/ThemedView.tsx` (or basic layout wrappers).
- [ ] Create `components/PrimaryButton.tsx`, `components/GlassCard.tsx`.

### Phase 3: Core Features
- [ ] **Home Screen (`app/index.tsx`)**:
    - Map background (custom dark style json).
    - Floating Search Bar / Category Filter (Plumbing, Electric).
    - "Request Service" CTA.
- [ ] **Request Flow (`app/request/index.tsx`)**:
    - Form for Service Type.
    - Description Input.
    - Image Picker (Upload photo of issue).
    - Budget Slider ($50 - $80).
- [ ] **Provider Discovery (`app/search/[category].tsx`)**:
    - Map view with markers for providers.
    - Bottom sheet or list of providers with ratings.
- [ ] **Proposal & Agreement (`app/proposal/[id].tsx`)**:
    - Chat interface mock.
    - "Accept Offer" / "Reject" buttons.
    - "Release Payment" visual flow (Advance vs Final).

### Phase 4: Polish & "Wow" Factor
- [ ] Add animations (Entering/Exiting layout animations).
- [ ] Add Map custom styling (Dark mode map).
- [ ] Review UX flows.

## Immediate Steps
1. Install dependencies.
2. Configure Router.
3. Build the Home Screen with Map.
