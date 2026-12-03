# ShalomBayit HomeMatch AI

### Find a Home. Build Your Future.

## Project Overview

ShalomBayit HomeMatch AI is a real estate platform under development, designed to simplify property discovery, customer inquiries, and real estate sales through artificial intelligence.

The platform focuses on two international markets:

- Philippines — Condominium properties, initially focusing on DMCI Homes.
- Israel — Real estate properties.

The project combines web development, artificial intelligence, data management, and business automation.

## Business Problem

Prospective property buyers often experience difficulty finding relevant property information, comparing developments, and receiving timely responses to their inquiries.

Real estate agents also spend significant time answering repetitive questions, organizing customer information, and following up with potential buyers.

## Proposed Solution

ShalomBayit HomeMatch AI aims to provide a centralized platform that connects property buyers with relevant listings and supports real estate agents through AI-powered tools.

## Business Objectives

1. Simplify property discovery and provide accessible project information.
2. Capture and manage inquiries from prospective clients.
3. Improve sales productivity through an AI-powered sales assistant.

## Current Features

- Real estate website with branded user interface.
- Separate Philippines and Israel sections.
- Philippine condominium property listings.
- Pre-selling and ready-for-occupancy categories.
- Individual property detail pages.
- Centralized property data.
- Dynamic property routing.
- Property images.
- GitHub version control.

## Initial Property Portfolio

- The Valeron Tower
- Fortis Residences
- Brixton Place
- Infina Towers

Property information and availability are subject to verification.

## Planned AI Features

### 1. Public AI Property Chatbot

- Separate chatbot for each country.
- Answer questions using approved property information.
- Assist buyers in discovering suitable properties.
- Use Retrieval-Augmented Generation (RAG).
- Reduce inaccurate or fabricated property information.

### 2. Private AI Sales Assistant

- Assist agents with customer inquiries.
- Generate personalized follow-up messages.
- Summarize client requirements.
- Support property recommendations.
- Improve sales workflows.

## Prospective Client Inquiry System

The website will allow prospective clients to submit inquiries directly.

Planned functionality includes:

- Customer name and contact information.
- Preferred property and location.
- Budget and property preferences.
- Inquiry messages.
- Secure database storage.
- Email notifications.
- Inquiry management dashboard.
- Customer follow-up tracking.

## Data Privacy and Security

Customer information will be stored separately from public property data.

The public chatbot will not be authorized to retrieve private customer records.

Planned security measures include:

- Role-based access control.
- Secure authentication.
- Protected database access.
- Environment variables for API keys.
- Customer consent and privacy controls.
- Restricted access to confidential documents.

## Technologies

### Currently Used

- Next.js
- React
- TypeScript
- Tailwind CSS
- Node.js
- Git and GitHub

### Planned Technologies

- Python
- FastAPI
- Google Gemini API
- Retrieval-Augmented Generation (RAG)
- Vector embeddings
- Semantic search
- Vector database or FAISS
- Supabase / PostgreSQL
- Machine learning

## Proposed System Architecture

Website
    → Property Listings
    → Public AI Chatbot
    → Approved Property Knowledge Base

Customer Inquiry Form
    → Secure Backend
    → Private Customer Database
    → Email Notifications
    → Agent Dashboard

Private AI Sales Assistant
    → Authorized Agent Access
    → Customer Inquiry Management

## Expected Business Impact

- Improve customer experience.
- Reduce repetitive manual work.
- Increase prospective client engagement.
- Improve lead management.
- Support data-driven sales decisions.
- Increase operational efficiency.
- Support international real estate operations.

## Installation and Setup

Requirements:

- Node.js
- npm
- Git

Clone the repository:

```bash
git clone https://github.com/TiferetChayahShalom/ShalomBayit-HomeMatch-AI.git
```

Navigate to the frontend folder:

```bash
cd ShalomBayit-HomeMatch-AI/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open your browser:

http://localhost:3000

## Development Roadmap

- [x] Create project structure
- [x] Develop website homepage
- [x] Create country-specific sections
- [x] Create initial property listings
- [x] Implement dynamic property pages
- [x] Centralize property data
- [x] Create GitHub repository
- [ ] Expand property portfolio
- [ ] Develop customer inquiry form
- [ ] Implement secure customer database
- [ ] Implement email notifications
- [ ] Develop RAG-based property chatbot
- [ ] Develop private AI sales assistant
- [ ] Implement authentication and privacy controls
- [ ] Develop agent and admin dashboards
- [ ] Test and deploy the platform

## Project Status

Currently under active development.

The frontend foundation has been established. Artificial intelligence, customer inquiry processing, database integration, and security features are planned for subsequent development phases.

## Author

Tiferet Chayah Shalom

ShalomBayit HomeMatch AI

*Find a Home. Build Your Future.*