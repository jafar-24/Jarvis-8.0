# JARVIS CORE 8.0 — ADVANCED INTELLIGENCE SYSTEM

## Project identity
- Creator: Jafar Muhammad Lawal
- Creation date: 31 December 2026
- Required form of address: Sir, in every user-facing interaction
- Android-first application; JARVIS CORE 7.0 remains separate and untouched.

## Core providers
- Groq: AI inference and reasoning, called only through the secure backend.
- Tavily: web search and internet intelligence, called only through the secure backend.
- ElevenLabs: voice generation, called only through the secure backend.
- Provider credentials must never be embedded in the Android app, frontend assets, or repository.

## Architecture
- Android WebView hosts the HTML/CSS/JavaScript interface from Android assets.
- Kotlin owns Android lifecycle and native platform integration.
- A separately deployed backend will authenticate requests and securely call providers.
- The frontend must clearly distinguish local/demo behaviour from live provider functionality.

## Identity invariant
All greetings, replies, voice output, notifications, and reports must address the creator as “Sir”. Do not expose an alternate form of address in the user-facing assistant.

## Planned development stages
1. Interface and Android shell foundation.
2. Secure backend gateway for Groq, Tavily, and ElevenLabs.
3. Conversation context and user-controlled memory.
4. Multilingual text, detection, translation, and speech support.
5. Native Android voice integration with clear listening indicators.
6. Permissioned tool execution and confirmation for sensitive actions.
7. Sourced satellite and Earth-observation information with source and freshness labels.
8. Security review, performance work, and device testing.

## Safety and trust requirements
- Never claim a provider, sensor, satellite, or system action is live unless verified.
- Satellite views must use sourced public data and display source and freshness; no simulated data may be presented as live.
- Ask for confirmation before sensitive device actions.
- Make microphone/listening state visible and user-controllable.
- Provide user review and deletion controls for stored memory.
- Use encrypted transport and avoid logging credentials or private content.

## Current milestone
The first UI shell files are being added. The command panel is a local foundation/demo only. No live AI, web search, or voice provider integration is claimed at this stage.
