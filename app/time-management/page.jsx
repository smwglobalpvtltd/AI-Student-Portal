"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../lib/pythonUrl";
import { Clock, Calendar, Sparkles, Loader2, ArrowRight, BookOpen, ChevronRight, Layout } from "lucide-react";

const Page = () => {
  const [availableCourses, setAvailableCourses] = useState([]);
  const [activeCourses, setActiveCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [hours, setHours] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  const fetchDetail = async () => {
    try {
      const res = await api.get("/time-management");
      setAvailableCourses(res.data.available_courses || []);
      setActiveCourses(res.data.active_courses || []);
    } catch (error) {
      console.log(error);
    }
  };

  const startCourse = async () => {
    if (!selectedCourse) return;

    setLoading(true);
    setError(null);

    try {
      const dailyMinutes = hours * 60;

      await api.post("/time-management/course/start", {
        course_id: selectedCourse.id,
        daily_minutes: dailyMinutes,
        start_date: new Date().toISOString(),
      });

      setSelectedCourse(null);
      fetchDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, []);

  const CourseCard = ({ course, active }) => (
    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col h-full border border-gray-200">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            active ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {active ? 'In Progress' : 'Available'}
          </span>
        </div>

        <h2 className="text-xl font-semibold text-gray-900 mb-2">{course.title}</h2>
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
          Master this course with a personalized schedule.
        </p>
        
        <div className="space-y-2 mb-6">
          <div className="flex items-center text-sm text-gray-600 gap-2">
            <Layout size={16} />
            <span>{course.total_lectures} Total Lectures</span>
          </div>
          {active && (
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Completion</span>
                <span className="text-green-600 font-medium">{course.progress}%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto space-y-2">
        {!active && (
          <>
            <button
              onClick={() => setSelectedCourse(course)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              Start Learning
            </button>
            <button
              onClick={() => router.push(`/time-management/course_detail/${course.id}`)}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Course Details
              <ChevronRight size={16} />
            </button>
          </>
        )}
        {active && (
          <button
            onClick={() => router.push(`/time-management/study-plan/${course.id}`)}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Continue Learning
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Time Management
        </h1>
        <p className="text-gray-600 mt-1">
          Organize your learning path with AI-powered study plans.
        </p>
      </div>

      {/* Active Courses */}
      {activeCourses.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Active Progress</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCourses.map((course) => (
              <CourseCard key={course.id} course={course} active />
            ))}
          </div>
        </section>
      )}

      {/* Available Courses */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Available Courses</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
          {availableCourses.length === 0 && (
            <div className="col-span-full py-12 text-center bg-gray-50 rounded-lg border border-gray-200">
              <BookOpen className="text-gray-400 mx-auto mb-2" size={32} />
              <p className="text-gray-500">No new courses available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/50">
          <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="text-center space-y-4 mb-6">
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Clock className="text-blue-600" size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Plan Your Schedule</h2>
                <p className="text-gray-600 text-sm mt-1">How many hours can you dedicate daily?</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Study Duration</span>
                  <span className="text-lg font-semibold text-blue-600">{hours} {hours === 1 ? 'hour' : 'hours'}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  step="0.5"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <button
                  onClick={startCourse}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Generate AI Plan
                    </>
                  )}
                </button>
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;