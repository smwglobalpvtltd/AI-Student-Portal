"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Terminal, 
  BarChart3, 
  ArrowRight, 
  Code2, 
  Database,
  TrendingUp,
  BrainCircuit
} from "lucide-react";

const Page = () => {
  const router = useRouter();

  const modules = [
    {
      id: "python",
      title: "Python Programming",
      description: "Master Python programming from basics to advanced. Perfect for data science, web development, and automation.",
      icon: Terminal,
      color: "teal",
      features: ["Data Analysis", "Automation Scripts", "Machine Learning"]
    },
    {
      id: "powerbi",
      title: "Power BI",
      description: "Learn business intelligence and data visualization. Create stunning dashboards and insightful reports.",
      icon: BarChart3,
      color: "yellow",
      features: ["Dashboard Design", "DAX Formulas", "Data Modeling"]
    }
  ];

  const handleModuleSelect = (moduleType) => {
    router.push(`/ai-data-analyst/${moduleType}`);
  };

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BrainCircuit className="text-gray-700 w-7 h-7" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            AI Data Analyst Hub
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto mt-1">
            Choose your specialized path and leverage AI to transform your data analysis workflow.
          </p>
        </div>

        {/* Module Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {modules.map((module) => (
            <div
              key={module.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleModuleSelect(module.id)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-gray-100 rounded-xl">
                  <module.icon className={`w-6 h-6 ${
                    module.id === 'python' ? 'text-teal-600' : 'text-yellow-600'
                  }`} />
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {module.title}
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  {module.description}
                </p>
              </div>

              {/* Feature Tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                {module.features.map(feature => (
                  <span key={feature} className="px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600 font-medium">
                    {feature}
                  </span>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white transition-colors">
                  Start Module
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Page;