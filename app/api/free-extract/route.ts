import { NextRequest, NextResponse } from 'next/server';
import { extractWithIoNet } from '@/lib/io-extractor';
import { extractSkillMatrix } from '@/lib/fallback-extractor';
import { SkillMatrixSchema } from '@/lib/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobDescription } = body;

    if (!jobDescription || typeof jobDescription !== 'string') {
      return new Response(
        JSON.stringify({ error: 'A valid job description (string) is required.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    if (jobDescription.length < 100) {
      return new Response(
        JSON.stringify({ error: 'Job description is too short. Add more details.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    let result;
    let usedFallback = false;

    // Try io.net first if token is available
    if (process.env.IO_BEARER_TOKEN) {
      try {
        result = await extractWithIoNet(jobDescription);
      } catch (aiError) {
        usedFallback = true;
        result = extractSkillMatrix(jobDescription);
      }
    } else {
      usedFallback = true;
      result = extractSkillMatrix(jobDescription);
    }

    try {
      const validatedResult = SkillMatrixSchema.parse(result);
      const response = {
        ...validatedResult,
        _metadata: {
          extractionMethod: usedFallback ? 'fallback' : 'io.net',
          timestamp: new Date().toISOString(),
        },
      };
      return NextResponse.json(response);
    } catch (validationError) {
      // If validation fails, try fallback if not yet
      if (!usedFallback) {
        try {
          const fallbackResult = extractSkillMatrix(jobDescription);
          const validatedFallback = SkillMatrixSchema.parse(fallbackResult);
          const response = {
            ...validatedFallback,
            _metadata: {
              extractionMethod: 'fallback',
              timestamp: new Date().toISOString(),
              note: 'io.net result failed validation, used fallback',
            },
          };
          return NextResponse.json(response);
        } catch {
          return new Response(
            JSON.stringify({ error: 'Failed to extract a valid object from the description.' }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }
      }

      return new Response(
        JSON.stringify({ error: 'Internal server error' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (error) {
    return NextResponse.json(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}