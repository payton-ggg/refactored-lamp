import React from 'react';

interface JobDescriptionInputProps {
  jobDescription: string;
  setJobDescription: (description: string) => void;
  useIo: boolean;
  setUseIo: (useIo: boolean) => void;
  handleAnalyze: () => void;
  loading: boolean;
}

const JobDescriptionInput: React.FC<JobDescriptionInputProps> = ({
  jobDescription,
  setJobDescription,
  useIo,
  setUseIo,
  handleAnalyze,
  loading,
}) => {
  return (
    <div className="relative bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl shadow-2xl p-8 transform hover:scale-105 transition-all duration-300 ease-in-out">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center tracking-wide">
        Job Description Input
      </h2>
      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste the job description here... Unleash the AI!"
        className="w-full h-72 p-5 border-2 border-purple-300 text-gray-800 rounded-xl resize-none focus:outline-none focus:ring-4 focus:ring-purple-400 focus:border-transparent transition-all duration-200 shadow-inner"
      />
      <div className="mt-5 flex items-center justify-center gap-3">
        <input
          id="useIo"
          type="checkbox"
          checked={useIo}
          onChange={(e) => setUseIo(e.target.checked)}
          className="hidden peer"
        />
        <label htmlFor="useIo" className="flex items-center cursor-pointer">
          <div className="relative w-12 h-6 bg-gray-300 rounded-full shadow-inner transition-colors duration-200 ease-in-out peer-checked:bg-purple-600">
            <div className="absolute left-0 top-0 mt-0.5 ml-0.5 w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out peer-checked:translate-x-6"></div>
          </div>
          <span className="ml-3 text-lg font-medium text-gray-800">
            Use io.net (free version)
          </span>
        </label>
      </div>
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="mt-8 w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1"
      >
        {loading ? "Analyzing..." : "Analyze Job Description"}
      </button>
    </div>
  );
};

export default JobDescriptionInput;