# E-Learning Platform - Universty Group Project

An intelligent mathematics e-learning platform featuring automated exercise generation, evaluation, and comprehensive student progress tracking.

## Overview

This platform provides an interactive learning environment where students can:
- Practice mathematics exercises (addition, multiplication, derivatives)
- Track their learning progress and statistics
- View personalized performance analytics

The system automatically generates exercises, evaluates student solutions, and maintains detailed statistics on student performance.

## Architecture

The application consists of two main components:

### Frontend
- **Technology**: React with TypeScript
- **Styling**: TailwindCSS

### Backend
- Infrastructure: AWS CDK deployed to LocalStack
- Services:
  - API Gateway: RESTful API endpoints
  - Lambda Functions for exercise generation and evalution, authentication, statistics, etc.
  - DynamoDB: NoSQL database
  - Cognito: User authentication and management
  - S3: Storage for frontend static assets

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm package manager
- LocalStack installed and configured (Pro license required)
- Docker (required for LocalStack)

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd elearning-platform-backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

## Deployment Options

There are two ways to start and deploy the application, each suited for different purposes:

### Option 1: Development Mode (Recommended for Development)

Run in project root folder:

**Command:**
```bash
./start-dev.sh
```

**What it does:**
1. Checks if LocalStack is running (starts it if not)
2. Deploys the backend infrastructure to LocalStack
3. Starts the frontend in development mode

This deployment is useful for active development and features hot-reload for frontend changes, which facilitates a more efficient workflow by enabling developers to see the effects of their changes in real-time.

The backend APIs are accessible through the LocalStack API Gateway, while the frontend is served by a React development server. This requires the terminal to remain open for ongoing server operations.

**Access:**
- Frontend: http://localhost:3000
- Backend API: Check CDK outputs for API Gateway endpoint.

---


## Option 2: Full Stack Deployment

Run in the project root folder:

**Command:**
```bash
cd elearning-platform-backend
npm run deploy-fullstack
```

**What it does:**
1. Bootstraps AWS CDK in LocalStack
2. Deploys the backend infrastructure to LocalStack
3. Builds the frontend for production
4. Deploys the frontend to LocalStack S3

This deployment creates a **production-like environment** where the frontend is served from S3 as a static build. It provides a complete AWS infrastructure simulation that tests the full deployment pipeline. However, note that this process is slower and does not support hot-reload; any frontend changes require a rebuild.

**Access:**
- Frontend: Check CDK outputs for the S3 website URL.
- Backend API: Check CDK outputs for API Gateway endpoint.
---

## Project Structure

```
.
├── README.md
├── start-dev.sh                    # Quick start script for development
│
├── elearning-platform-backend/     # Backend CDK infrastructure
│   ├── bin/                        # CDK app entry point
│   ├── lib/                        # CDK constructs and stacks
│   │   ├── api/                    # API Gateway configuration
│   │   ├── authentication/         # Cognito user management and Lambda functions
│   │   ├── coordinator/            # Exercise coordination logic
│   │   ├── database/               # DynamoDB table definitions
│   │   ├── evaluator/              # Solution evaluation Lambda functions
│   │   ├── frontend/               # Frontend S3 deployment stack
│   │   ├── generator/              # Exercise generation Lambda functions
│   │   ├── statistics/             # Statistics tracking Lambda
│   │   └── watcher/                # Watcher construct
│   ├── test/                       # Test files
│   ├── package.json
│   ├── tsconfig.json
│   └── cdk.json
│
└── frontend/                       # React frontend application
    ├── public/                     # Public static assets
    ├── src/
    │   ├── components/             # Reusable React components
    │   ├── pages/                  # Page components
    │   ├── services/               # API service layer
    │   ├── types/                  # TypeScript type definitions
    │   └── assets/                 # Images and static resources
    ├── build/                      # Production build output
    ├── package.json
    └── tsconfig.json
```

## Key Features

### Exercise Types
1. **Addition**: Basic arithmetic practice
2. **Multiplication**: Multiplication problem solving
3. **Derivatives**: Calculus derivative calculations

### User Management
- User management with profile pictures
- Secure authentication via AWS Cognito
- Session management with JWT tokens

### Statistics & Analytics
- Exercise completion tracking
- Success rate per exercise type
- Historical performance data
- Visual charts and graphs

## Team

Group 11 Team 2 - Advanced Internet Computing
