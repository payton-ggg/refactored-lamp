import React from 'react';
import { SkillMatrix } from '@/lib/schema';

interface SkillMatrixResultProps {
  result: SkillMatrix | null;
  loading: boolean;
  error: string | null;
  copyToClipboard: () => void;
}

const SkillMatrixResult: React.FC<SkillMatrixResultProps> = ({
  result,
  loading,
  error,
  copyToClipboard,
}) => {
  return (
    <div className="relative bg-gradient-to-br from-green-100 to-teal-100 rounded-xl shadow-2xl p-8 transform hover:scale-105 transition-all duration-300 ease-in-out">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-wide">
          Skill Matrix Result
        </h2>
        {result && (
          <button
            onClick={copyToClipboard}
            className="bg-gradient-to-r from-green-500 to-teal-500 text-white py-2 px-4 rounded-lg shadow-md hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            Copy JSON
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border-2 border-red-400 text-red-700 px-5 py-4 rounded-xl mb-6 shadow-inner animate-pulse">
          {error}
        </div>
      )}

      {result ? (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl shadow-md border border-blue-200">
            <h3 className="font-bold text-xl text-blue-800 mb-3">Summary</h3>
            <p className="text-blue-700 leading-relaxed">{result.summary}</p>
          </div>

          {/* JSON Output */}
          <div className="bg-gray-800 p-5 rounded-xl shadow-md border border-gray-700">
            <h3 className="font-bold text-xl text-gray-100 mb-3">JSON Output</h3>
            <pre className="text-sm text-green-300 overflow-auto max-h-72 font-mono bg-gray-900 p-3 rounded-lg">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="text-gray-600 text-center py-12 text-lg font-medium animate-pulse">
          {loading
            ? "Processing job description... Please wait for the magic!"
            : "Results will appear here after analysis. Get ready to be amazed!"}
        </div>
      )}
    </div>
  );
};

export default SkillMatrixResult;