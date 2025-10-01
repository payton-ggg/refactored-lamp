import { NextRequest, NextResponse } from 'next/server';
import { extractWithAI } from '@/lib/ai-extractor';
import { extractSkillMatrix } from '@/lib/fallback-extractor';
import { SkillMatrixSchema } from '@/lib/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobDescription } = body;

    if (!jobDescription || typeof jobDescription !== 'string') {
      return NextResponse.json(
        { error: 'Job description is required and must be a string' },
        { status: 400 }
      );
    }

    if (jobDescription.trim().length < 50) {
      return NextResponse.json(
        { error: 'Job description is too short. Please provide a more detailed description.' },
        { status: 400 }
      );
    }

    let result;
    let usedFallback = false;

    // Try AI extraction first if API key is available
    if (process.env.OPENAI_API_KEY) {
      try {
        console.log('Attempting AI extraction...');
        result = await extractWithAI(jobDescription);
        console.log('AI extraction successful');
      } catch (aiError) {
        console.log('AI extraction failed, falling back to deterministic extraction:', aiError);
        usedFallback = true;
        result = extractSkillMatrix(jobDescription);
      }
    } else {
      console.log('No OpenAI API key found, using fallback extraction');
      usedFallback = true;
      result = extractSkillMatrix(jobDescription);
    }

    // Validate the result with Zod schema
    try {
      const validatedResult = SkillMatrixSchema.parse(result);
      
      // Add metadata about extraction method (for debugging)
      const response = {
        ...validatedResult,
        _metadata: {
          extractionMethod: usedFallback ? 'fallback' : 'ai',
          timestamp: new Date().toISOString()
        }
      };

      return NextResponse.json(response);
    } catch (validationError) {
      console.error('Validation error:', validationError);
      
      // If validation fails, try fallback if we haven't already
      if (!usedFallback) {
        console.log('Validation failed for AI result, trying fallback...');
        try {
          const fallbackResult = extractSkillMatrix(jobDescription);
          const validatedFallback = SkillMatrixSchema.parse(fallbackResult);
          
          const response = {
            ...validatedFallback,
            _metadata: {
              extractionMethod: 'fallback',
              timestamp: new Date().toISOString(),
              note: 'AI extraction failed validation, used fallback'
            }
          };

          return NextResponse.json(response);
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
          return NextResponse.json(
            { error: 'Failed to extract valid skill matrix from job description' },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          { error: 'Failed to extract valid skill matrix from job description' },
          { status: 500 }
        );
      }
    }
  } catch (error) {
    console.error('API route error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}