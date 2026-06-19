"use client";

import { useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import {
  Loader2,
  X,
  FileText,
  Table2,
  FileCode,
  CloudUpload,
  CheckCircle2,
  ArrowRight,
  Download,
  AlertCircle,
} from "lucide-react";
import api from "@/app/lib/pythonUrl";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function UploadScreen() {
  const params = useParams();

  const isPython = params.module === "python";
  const moduleName = isPython ? "Python" : "Power BI";

  const [files, setFiles] = useState({
    pdf: null,
    dataset: null,
    response: null,
  });

  const [errors, setErrors] = useState({
    pdf: "",
    dataset: "",
    response: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const [result, setResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const backendApi = api.defaults.baseURL?.split("/api").join("");
  const stepIntervalRef = useRef(null);

  const processingSteps = [
    { label: "Uploading files...", icon: CloudUpload },
    { label: "Analyzing PDF content...", icon: FileText },
    { label: "Processing dataset...", icon: Table2 },
    { label: "Generating insights...", icon: FileCode },
  ];

  const ALLOWED_DATASET_TYPES = new Set([
    "text/csv",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "application/x-ipynb+json",
    "application/octet-stream",
    "application/vnd.ms-powerbi",
    "text/x-python",
    "text/plain"
  ]);

  const ALLOWED_EXTENSIONS = {
    pdf: [".pdf"],
    dataset: [".csv", ".xlsx", ".xls"],
    response: isPython
      ? [".ipynb", ".py"]
      : [".pbix"],
  };

  const validateFile = (type, file) => {
    if (!file) return "No file selected";

    if (file.size > MAX_FILE_SIZE) {
      return "File too large (max 10MB)";
    }

    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.substring(fileName.lastIndexOf("."));

    if (type === "pdf") {
      if (file.type !== "application/pdf" && fileExtension !== ".pdf") {
        return "Only PDF allowed";
      }
      return "";
    }

    if (type === "dataset" || type === "response") {
      const allowedExts = ALLOWED_EXTENSIONS[type];
      const isAllowedType = ALLOWED_DATASET_TYPES.has(file.type);
      const isAllowedExt = allowedExts.includes(fileExtension);

      if (!isAllowedType && !isAllowedExt) {
        return `Only ${allowedExts
          .join(", ")
          .toUpperCase()
          .replace(/\./g, "")} files allowed`;
      }

      return "";
    }

    return "Invalid file type";
  };

  const handleFileChange = useCallback((type, file) => {
    if (!file) return;

    const error = validateFile(type, file);

    if (error) {
      setErrors((prev) => ({
        ...prev,
        [type]: error,
      }));
      return;
    }

    setErrors((prev) => ({
      ...prev,
      [type]: "",
    }));

    setFiles((prev) => ({
      ...prev,
      [type]: file,
    }));
  }, []);

  const removeFile = (type) => {
    setFiles((prev) => ({
      ...prev,
      [type]: null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!files.pdf || !files.dataset || !files.response) {
      setErrors({
        pdf: !files.pdf ? "PDF required" : "",
        dataset: !files.dataset ? "Dataset required" : "",
        response: !files.response ? "Response required" : "",
      });
      return;
    }

    setIsProcessing(true);
    setActiveStep(0);

    stepIntervalRef.current = setInterval(() => {
      setActiveStep((prev) =>
        prev < processingSteps.length - 1 ? prev + 1 : prev,
      );
    }, 1500);

    try {
      const formData = new FormData();

      formData.append("pdf", files.pdf);
      formData.append("dataset", files.dataset);
      formData.append("response_file", files.response);

      const endpoint = isPython
        ? "/solved-assignment/process-python"
        : "/solved-assignment/process-powerbi";

      const res = await api.post(endpoint, formData);
      console.log(res.data);
      if (res.data.success) {
        setResult(res.data);
        setShowModal(true);
      }
    } catch (err) {
      console.log(err.response?.data || err.message);

      setErrors({
        pdf: "",
        dataset: "",
        response:
          err.response?.data?.detail ||
          err.response?.data?.message ||
          "Processing failed",
      });
      setIsProcessing(false);
    } finally {
      clearInterval(stepIntervalRef.current);
      if (!result) setIsProcessing(false);
    }
  };

  const isFormValid = files.pdf && files.dataset && files.response;

  return (
    <div className="py-8">
      <div className="max-w-4xl mx-auto px-4">
        {!isProcessing ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <FileCode className="text-gray-700 w-7 h-7" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {moduleName} AI Analyst
              </h1>
              <p className="text-gray-600">
                Upload your files and let AI handle the heavy lifting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <FileBox
                label="Case Study / PDF"
                subLabel="Upload assignment details"
                icon={FileText}
                accept=".pdf"
                file={files.pdf}
                error={errors.pdf}
                onChange={(f) => handleFileChange("pdf", f)}
                onRemove={() => removeFile("pdf")}
              />

              <FileBox
                label="Dataset"
                subLabel="Upload CSV/XLSX file"
                icon={Table2}
                accept=".csv,.xlsx,.xls"
                file={files.dataset}
                error={errors.dataset}
                onChange={(f) => handleFileChange("dataset", f)}
                onRemove={() => removeFile("dataset")}
              />

              <FileBox
                label={isPython ? "Python Notebook / Script" : "Power BI File"}
                subLabel={isPython ? "Upload .ipynb or .py" : "Upload .pbix response"}
                icon={FileCode}
                accept={isPython ? ".ipynb,.py" : ".pbix"}
                file={files.response}
                error={errors.response}
                onChange={(f) => handleFileChange("response", f)}
                onRemove={() => removeFile("response")}
              />
            </div>

            <div className="flex justify-center pt-6">
              <button
                disabled={!isFormValid}
                className={`
                  px-10 py-3 rounded-lg font-medium text-lg transition-colors
                  ${isFormValid
                    ? "bg-gray-900 hover:bg-gray-800 text-white"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  Generate Response
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </form>
        ) : (
          <ProcessingState
            steps={processingSteps}
            activeStep={activeStep}
            onCancel={() => setIsProcessing(false)}
          />
        )}
      </div>

      {/* Result Modal */}
      {showModal && result && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="text-green-600 w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Analysis Complete!</h2>
              <p className="text-gray-600">
                {result.questions_processed !== undefined
                  ? `Processed ${result.questions_processed} questions successfully.`
                  : result.visuals_generated !== undefined
                    ? `Generated ${result.visuals_generated} visuals successfully.`
                    : "Processed successfully."}
              </p>
            </div>

            <div className="space-y-3 mt-6">
              {result?.download_urls && Object.entries(result.download_urls).map(([key, url]) => {
                if (!url) return null;

                let label = "Download File";
                let IconComponent = FileText;
                let colorClass = "bg-gray-100 text-gray-700";

                if (key === "notebook" || key === "python_response") {
                  label = "Download Python Notebook";
                  IconComponent = FileCode;
                  colorClass = "bg-blue-100 text-blue-700";
                } else if (key === "powerbi_response") {
                  label = "Download Power BI File";
                  IconComponent = Table2;
                  colorClass = "bg-yellow-100 text-yellow-700";
                } else if (key === "summary") {
                  label = "Download Summary";
                  IconComponent = FileText;
                  colorClass = "bg-gray-100 text-gray-700";
                }

                return (
                  <a
                    key={key}
                    href={`${backendApi}${url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 ${colorClass} rounded-lg`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-gray-700">{label}</span>
                    </div>
                    <Download className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                  </a>
                );
              })}
            </div>

            <button
              onClick={() => {
                setShowModal(false);
                setIsProcessing(false);
                setFiles({ pdf: null, dataset: null, response: null });
              }}
              className="w-full mt-6 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-colors"
            >
              Start New Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FileBox({
  label,
  subLabel,
  icon: Icon,
  accept,
  file,
  error,
  onChange,
  onRemove,
}) {
  const inputRef = useRef(null);

  return (
    <div className={`
      bg-white border rounded-xl p-5 transition-all relative
      ${file ? "border-green-300 bg-green-50" : "border-gray-200 hover:border-gray-300"}
      ${error ? "border-red-300 bg-red-50" : ""}
    `}>
      <div className="flex flex-col items-center text-center space-y-3">
        <div className={`p-3 rounded-xl ${file ? "bg-green-100" : "bg-gray-100"}`}>
          <Icon className={`w-6 h-6 ${file ? "text-green-600" : "text-gray-500"}`} />
        </div>

        <div>
          <h3 className="font-medium text-gray-900">{label}</h3>
          <p className="text-xs text-gray-500 mt-1">{subLabel}</p>
        </div>

        {!file ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors flex items-center gap-2 text-gray-700"
          >
            <CloudUpload className="w-4 h-4" />
            Choose File
          </button>
        ) : (
          <div className="flex items-center gap-2 w-full">
            <div className="flex-1 bg-gray-50 px-3 py-2 rounded-lg text-xs truncate text-gray-600 border border-gray-200">
              {file.name}
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <input
          type="file"
          accept={accept}
          ref={inputRef}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0])}
        />

        {error && (
          <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

function ProcessingState({ steps, activeStep, onCancel }) {
  return (
    <div className="max-w-md mx-auto space-y-6 py-8">
      <div className="text-center space-y-3 mb-8">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 border-4 border-gray-200 border-t-gray-700 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-gray-700 animate-spin" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Processing...</h2>
        <p className="text-gray-600">Please wait while we analyze your data.</p>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;

          return (
            <div
              key={index}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                isActive
                  ? "bg-blue-50 border-blue-200"
                  : "border-gray-200 opacity-60"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  isCompleted 
                    ? "bg-green-100 text-green-600" 
                    : isActive 
                      ? "bg-blue-100 text-blue-600" 
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span className={`font-medium ${isActive ? "text-gray-900" : "text-gray-500"}`}>
                {step.label}
              </span>
              {isActive && (
                <div className="ml-auto">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse delay-100" />
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse delay-200" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={onCancel}
        className="w-full text-gray-500 hover:text-red-600 transition-colors text-sm font-medium pt-4"
      >
        Cancel Process
      </button>
    </div>
  );
}