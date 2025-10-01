# AI Job Description → Skill Matrix

A Next.js application that analyzes job descriptions and extracts structured skill matrices using AI or deterministic fallback parsing.

## Features

- **Dual Extraction Methods**: Uses OpenAI API when available, falls back to deterministic parsing
- **Structured Output**: Extracts title, seniority, skills by category, requirements, salary, and summary
- **Web3 Detection**: Identifies blockchain/Web3 related skills (Solidity, Ethereum, DeFi, etc.)
- **Real-time Validation**: Uses Zod schema validation with user-friendly error messages
- **Modern UI**: Clean, responsive interface built with Tailwind CSS
- **Copy Functionality**: One-click JSON copying to clipboard

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **AI Integration**: OpenAI API
- **Deployment**: Vercel-ready

## Getting Started

1. **Clone and Install**

   ```bash
   git clone <repository-url>
   cd test-job
   npm install
   ```

2. **Environment Setup** (Optional)

   ```bash
   cp .env.example .env.local
   # Add your OpenAI API key to .env.local
   OPENAI_API_KEY=your_api_key_here
   ```

3. **Run Development Server**

   ```bash
   npm run dev
   ```

4. **Open Application**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Paste Job Description**: Enter a job description in the textarea
2. **Analyze**: Click the "Analyze" button to process the description
3. **View Results**: See the structured skill matrix and summary
4. **Copy JSON**: Use the "Copy JSON" button to copy the raw data

## Output Schema

```typescript
{
  title: string
  seniority: "junior" | "mid" | "senior" | "lead" | "unknown"
  skills: {
    frontend: string[]
    backend: string[]
    devops: string[]
    web3: string[]
    other: string[]
  }
  mustHave: string[]
  niceToHave: string[]
  salary?: {
    currency: "USD" | "EUR" | "PLN" | "GBP"
    min?: number
    max?: number
  }
  summary: string // ≤ 60 words
}
```

## Extraction Methods

### AI Extraction (Primary)

- Uses OpenAI GPT-3.5-turbo for intelligent parsing
- Automatic retry with fix prompt for invalid JSON
- Requires `OPENAI_API_KEY` environment variable

### Fallback Extraction (Always Available)

- Deterministic regex and keyword-based parsing
- Works without any API keys
- Comprehensive skill categorization dictionaries
- Salary pattern recognition for multiple currencies

## API Endpoints

### POST /api/extract

Analyzes job descriptions and returns structured skill matrices.

**Request Body:**

```json
{
  "jobDescription": "string"
}
```

**Response:**

```json
{
  "title": "Senior Full Stack Developer",
  "seniority": "senior",
  "skills": {
    "frontend": ["react", "typescript", "next.js"],
    "backend": ["node.js", "postgresql"],
    "devops": ["docker", "aws"],
    "web3": [],
    "other": ["git", "agile"]
  },
  "mustHave": ["5+ years experience", "React expertise"],
  "niceToHave": ["GraphQL knowledge", "AWS certification"],
  "salary": {
    "currency": "USD",
    "min": 80000,
    "max": 120000
  },
  "summary": "Senior Full Stack Developer position requiring React, TypeScript, and Node.js. Salary: 80000-120000 USD. Additional skills include Docker and AWS.",
  "_metadata": {
    "extractionMethod": "ai",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Development

### Project Structure

```
├── app/
│   ├── api/extract/route.ts    # API endpoint
│   ├── page.tsx                # Main UI component
│   └── layout.tsx              # App layout
├── lib/
│   ├── schema.ts               # Zod validation schema
│   ├── ai-extractor.ts         # OpenAI integration
│   └── fallback-extractor.ts   # Deterministic parser
└── README.md
```

### Key Features Implementation

- **Schema Validation**: All outputs validated with Zod before returning
- **Error Handling**: Graceful fallback and user-friendly error messages
- **Responsive Design**: Mobile-first Tailwind CSS implementation
- **Type Safety**: Full TypeScript coverage with strict mode

## Deployment

The application is ready for deployment on Vercel:

```bash
npm run build
npm start
```

Set the `OPENAI_API_KEY` environment variable in your deployment platform for AI functionality.

## License

MIT License
