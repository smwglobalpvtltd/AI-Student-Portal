"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  FileCode,
  FileText,
  Calendar,
  ArrowRight,
  Loader2,
} from "lucide-react";

import api from "@/app/lib/pythonUrl";
import { useAssignment } from "../context/Assignment";
import { useQuiz } from "../context/Quiz";

const HubPage = () => {
  const { assignment, loading: assignmentLoading } = useAssignment();
  const { quiz, loading: quizLoading } = useQuiz();

  const downloadAssignment = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await api.get(`/assignments/${id}/file`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `assignment_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download file");
    }
  };

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Assignments & Quizzes
          </h1>
          <p className="text-gray-600">
            Access assignments, download resources and attempt quizzes.
          </p>
        </div>

        {/* Assignments */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Assignments
          </h2>

          {assignmentLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
            </div>
          ) : !assignment || assignment.length === 0 ? (
            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-500 bg-white">
              No assignments available.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {assignment.map((a) => (
                <div
                  key={a.id}
                  className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    {a.assignment_type === "coding" ? (
                      <FileCode className="w-5 h-5 text-gray-700" />
                    ) : (
                      <FileText className="w-5 h-5 text-gray-700" />
                    )}
                    <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
                      {a.assignment_type}
                    </span>
                  </div>

                  <h3 className="font-semibold text-lg text-gray-900 mb-3">
                    {a.title}
                  </h3>

                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
                    <Calendar className="w-4 h-4" />
                    {new Date(a.created_at).toLocaleDateString()}
                  </div>

                  <div className="flex gap-2">
                    {a.assignment_type === "coding" ? (
                      <Link
                        href={`/assignments-quiz-hub/assignment/coding/${a.id}`}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white transition-colors text-sm"
                      >
                        Open
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <>
                        <button
                          onClick={(e) => downloadAssignment(a.id, e)}
                          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm text-gray-700"
                        >
                          Download
                        </button>
                        <Link
                          href={`/assignments-quiz-hub/assignment/pdf/${a.id}`}
                          className="px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white transition-colors text-sm"
                        >
                          View
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quizzes */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Quizzes
          </h2>

          {quizLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
            </div>
          ) : !quiz || quiz.length === 0 ? (
            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-500 bg-white">
              No quizzes available.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {quiz.map((q) => (
                <Link
                  key={q.id}
                  href={`/assignments-quiz-hub/quiz/${q.id}`}
                >
                  <div className="bg-white border border-gray-200 rounded-lg p-5 h-full hover:shadow-md transition-shadow">
                    <div className="mb-4">
                      <BookOpen className="w-5 h-5 text-gray-700" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-4">
                      {q.title}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>
                        {q.questions?.length || 0} Questions
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HubPage;