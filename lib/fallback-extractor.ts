import { SkillMatrix } from './schema';

// Skill categorization dictionaries
const SKILL_CATEGORIES = {
  frontend: [
    'react', 'vue', 'angular', 'svelte', 'next.js', 'nuxt', 'gatsby',
    'html', 'css', 'javascript', 'typescript', 'jsx', 'tsx',
    'sass', 'scss', 'less', 'tailwind', 'bootstrap', 'material-ui', 'mui',
    'styled-components', 'emotion', 'webpack', 'vite', 'parcel',
    'redux', 'mobx', 'zustand', 'recoil', 'context api'
  ],
  backend: [
    'node.js', 'express', 'fastify', 'koa', 'nest.js',
    'python', 'django', 'flask', 'fastapi', 'tornado',
    'java', 'spring', 'spring boot', 'hibernate',
    'c#', '.net', 'asp.net', 'entity framework',
    'php', 'laravel', 'symfony', 'codeigniter',
    'ruby', 'rails', 'sinatra',
    'go', 'gin', 'echo', 'fiber',
    'rust', 'actix', 'rocket', 'warp',
    'graphql', 'rest', 'api', 'microservices',
    'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch'
  ],
  devops: [
    'docker', 'kubernetes', 'k8s', 'helm',
    'aws', 'azure', 'gcp', 'google cloud',
    'terraform', 'ansible', 'puppet', 'chef',
    'jenkins', 'gitlab ci', 'github actions', 'circleci',
    'nginx', 'apache', 'load balancer',
    'monitoring', 'prometheus', 'grafana', 'elk stack',
    'ci/cd', 'devops', 'sre', 'infrastructure'
  ],
  web3: [
    'solidity', 'ethereum', 'bitcoin', 'blockchain',
    'smart contracts', 'defi', 'nft', 'dapp',
    'web3', 'metamask', 'wagmi', 'viem', 'ethers',
    'hardhat', 'truffle', 'foundry', 'remix',
    'merkle', 'staking', 'yield farming', 'liquidity',
    'polygon', 'binance smart chain', 'avalanche', 'arbitrum'
  ]
};

const SENIORITY_KEYWORDS = {
  junior: ['junior', 'entry level', 'graduate', 'trainee', '0-2 years', 'beginner'],
  mid: ['mid level', 'intermediate', '2-5 years', '3-5 years', 'experienced'],
  senior: ['senior', '5+ years', '5-8 years', 'expert', 'lead developer'],
  lead: ['lead', 'principal', 'architect', 'team lead', 'tech lead', 'staff', '8+ years']
};

const CURRENCY_PATTERNS = {
  USD: /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g,
  EUR: /€(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g,
  GBP: /£(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g,
  PLN: /(\d{1,3}(?:,\d{3})*(?:\.\d{2})?) ?PLN/gi
};

export function extractSkillMatrix(jobDescription: string): SkillMatrix {
  const text = jobDescription.toLowerCase();
  
  // Extract title (first line or look for "position:", "role:", etc.)
  const title = extractTitle(jobDescription);
  
  // Extract seniority
  const seniority = extractSeniority(text);
  
  // Extract skills by category
  const skills = extractSkills(text);
  
  // Extract requirements
  const { mustHave, niceToHave } = extractRequirements(jobDescription);
  
  // Extract salary
  const salary = extractSalary(jobDescription);
  
  // Generate summary
  const summary = generateSummary(title, seniority, skills, salary);
  
  return {
    title,
    seniority,
    skills,
    mustHave,
    niceToHave,
    salary,
    summary
  };
}

function extractTitle(text: string): string {
  // Look for common title patterns
  const titlePatterns = [
    /(?:position|role|job title|title):\s*(.+)/i,
    /^(.+?)(?:\n|$)/m, // First line
    /hiring\s+(.+?)(?:\n|developer|engineer)/i,
    /looking for\s+(?:a\s+)?(.+?)(?:\n|developer|engineer)/i
  ];
  
  for (const pattern of titlePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/[^\w\s-]/g, '');
    }
  }
  
  return 'Software Developer';
}

function extractSeniority(text: string): SkillMatrix['seniority'] {
  for (const [level, keywords] of Object.entries(SENIORITY_KEYWORDS)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return level as SkillMatrix['seniority'];
    }
  }
  return 'unknown';
}

function extractSkills(text: string): SkillMatrix['skills'] {
  const skills: SkillMatrix['skills'] = {
    frontend: [],
    backend: [],
    devops: [],
    web3: [],
    other: []
  };
  
  // Extract skills for each category
  for (const [category, keywords] of Object.entries(SKILL_CATEGORIES)) {
    const foundSkills = keywords.filter(skill => 
      text.includes(skill.toLowerCase())
    );
    skills[category as keyof typeof skills] = foundSkills;
  }
  
  // Extract other technical terms that don't fit categories
  const technicalTerms = text.match(/\b[A-Z][a-z]*(?:\.[a-z]+|[A-Z][a-z]*)*\b/g) || [];
  const otherSkills = technicalTerms
    .filter(term => term.length > 2)
    .filter(term => !Object.values(SKILL_CATEGORIES).flat().includes(term.toLowerCase()))
    .slice(0, 5); // Limit to avoid noise
  
  skills.other = [...new Set(otherSkills)];
  
  return skills;
}

function extractRequirements(text: string): { mustHave: string[], niceToHave: string[] } {
  const mustHave: string[] = [];
  const niceToHave: string[] = [];
  
  // Split text into sections
  const sections = text.split(/\n\s*\n/);
  
  for (const section of sections) {
    const lowerSection = section.toLowerCase();
    
    // Must have requirements
    if (lowerSection.includes('required') || lowerSection.includes('must have') || 
        lowerSection.includes('essential') || lowerSection.includes('mandatory')) {
      const requirements = extractBulletPoints(section);
      mustHave.push(...requirements);
    }
    
    // Nice to have requirements
    if (lowerSection.includes('nice to have') || lowerSection.includes('preferred') || 
        lowerSection.includes('bonus') || lowerSection.includes('plus')) {
      const requirements = extractBulletPoints(section);
      niceToHave.push(...requirements);
    }
  }
  
  // If no clear sections found, extract from common patterns
  if (mustHave.length === 0) {
    const experiencePattern = /(\d+\+?\s*years?\s+(?:of\s+)?experience\s+(?:in\s+|with\s+)?[^.\n]+)/gi;
    const matches = text.match(experiencePattern);
    if (matches) {
      mustHave.push(...matches.slice(0, 3));
    }
  }
  
  return { mustHave: mustHave.slice(0, 5), niceToHave: niceToHave.slice(0, 5) };
}

function extractBulletPoints(text: string): string[] {
  const bulletPatterns = [
    /[•\-\*]\s*(.+)/g,
    /^\s*\d+\.\s*(.+)/gm,
    /^\s*[a-z]\)\s*(.+)/gmi
  ];
  
  const points: string[] = [];
  
  for (const pattern of bulletPatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const point = match[1].trim();
      if (point.length > 10 && point.length < 100) {
        points.push(point);
      }
    }
  }
  
  return [...new Set(points)];
}

function extractSalary(text: string): SkillMatrix['salary'] | undefined {
  for (const [currency, pattern] of Object.entries(CURRENCY_PATTERNS)) {
    const matches = [...text.matchAll(pattern)];
    if (matches.length > 0) {
      const amounts = matches.map(match => {
        const numStr = match[1].replace(/,/g, '');
        return parseInt(numStr);
      }).filter(num => num > 1000); // Filter out unrealistic amounts
      
      if (amounts.length > 0) {
        const min = Math.min(...amounts);
        const max = amounts.length > 1 ? Math.max(...amounts) : undefined;
        
        return {
          currency: currency as 'USD' | 'EUR' | 'PLN' | 'GBP',
          min,
          max
        };
      }
    }
  }
  
  // Look for salary ranges in text format
  const rangePattern = /(\d+)k?\s*[-–]\s*(\d+)k?\s*(?:per\s+year|annually|\/year)?/i;
  const rangeMatch = text.match(rangePattern);
  
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1]) * (rangeMatch[1].length <= 2 ? 1000 : 1);
    const max = parseInt(rangeMatch[2]) * (rangeMatch[2].length <= 2 ? 1000 : 1);
    
    return {
      currency: 'USD', // Default assumption
      min,
      max
    };
  }
  
  return undefined;
}

function generateSummary(
  title: string, 
  seniority: string, 
  skills: SkillMatrix['skills'], 
  salary?: SkillMatrix['salary']
): string {
  const allSkills = Object.values(skills).flat();
  const topSkills = allSkills.slice(0, 3).join(', ');
  
  let summary = `${seniority.charAt(0).toUpperCase() + seniority.slice(1)} ${title} position`;
  
  if (topSkills) {
    summary += ` requiring ${topSkills}`;
  }
  
  if (salary) {
    const salaryStr = salary.max 
      ? `${salary.min}-${salary.max}` 
      : `${salary.min}+`;
    summary += `. Salary: ${salaryStr} ${salary.currency}`;
  }
  
  summary += '. ' + (allSkills.length > 3 
    ? `Additional skills include ${allSkills.slice(3, 6).join(', ')}.`
    : 'Competitive package offered.');
  
  return summary.length > 300 ? summary.substring(0, 297) + '...' : summary;
}