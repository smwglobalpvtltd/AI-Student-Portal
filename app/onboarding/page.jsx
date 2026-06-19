"use client";

import Link from "next/link";
import {
  BookOpen,
  MessageCircle,
  Clock,
  BarChart2,
} from "lucide-react";

export default function DashboardScreen() {
  const modules = [
    {
      id: "assignments-quiz-hub",
      name: "Assignments & Quiz Hub",
      description:
        "Access assignments, download PDFs, and take quizzes.",
      icon: BookOpen,
      path: "/assignments-quiz-hub",
    },
    {
      id: "student-query-portal",
      name: "Student Query Portal",
      description:
        "Ask questions and track your queries.",
      icon: MessageCircle,
      path: "/student-query-portal",
    },
    {
      id: "time-management",
      name: "Time Management",
      description:
        "Manage tasks and improve productivity.",
      icon: Clock,
      path: "/time-management",
    },
    {
      id: "ai-data-analyst",
      name: "AI Data Analyst",
      description:
        "Upload files and generate insights using AI.",
      icon: BarChart2,
      path: "/ai-data-analyst",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Select a module to continue
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => {
          const Icon = mod.icon;

          return (
            <Link
              key={mod.id}
              href={mod.path}
              target={mod._blank ? "_blank" : "_self"}
            >
              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow hover:border-gray-300">
                <Icon size={28} className="mb-3 text-gray-700" />

                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {mod.name}
                </h2>

                <p className="text-gray-600 text-sm">
                  {mod.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}