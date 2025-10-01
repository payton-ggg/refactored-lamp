"use client";

import { useState } from "react";
import { SkillMatrix, SkillMatrixSchema } from "@/lib/schema";
import JobDescriptionInput from "@/components/JobDescriptionInput";
import SkillMatrixResult from "@/components/SkillMatrixResult";

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<SkillMatrix | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useIo, setUseIo] = useState(false);

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError("Please enter a job description");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const endpoint = useIo ? "/api/free-extract" : "/api/extract";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobDescription }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const validatedResult = SkillMatrixSchema.parse(data);
      setResult(validatedResult);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          AI Job Description → Skill Matrix
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <JobDescriptionInput
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            useIo={useIo}
            setUseIo={setUseIo}
            handleAnalyze={handleAnalyze}
            loading={loading}
          />

          <SkillMatrixResult
            result={result}
            loading={loading}
            error={error}
            copyToClipboard={copyToClipboard}
          />
        </div>
      </div>
    </div>
  );
}
