import React from 'react';
import { Star, Clock, BookOpen, ChevronRight } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  key?: string;
  course: Course;
  theme: 'dark' | 'light';
  onNavigate: (view: string, params?: any) => void;
}

export default function CourseCard({ course, theme, onNavigate }: CourseCardProps) {
  return (
    <div
      onClick={() => onNavigate('course-details', { id: course.id })}
      className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-300 hover:scale-[1.01] flex flex-col h-full ${
        theme === 'dark'
          ? 'bg-gray-900/60 border-gray-800/80 hover:bg-gray-900 hover:border-gray-700/80 hover:shadow-xl hover:shadow-blue-500/5'
          : 'bg-white border-gray-100 hover:shadow-xl hover:shadow-blue-500/5'
      }`}
    >
      {/* Course Cover Image */}
      <div className="relative aspect-video overflow-hidden bg-gray-800">
        <img
          src={course.image}
          alt={course.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-semibold rounded-md bg-blue-600 text-white shadow-md shadow-blue-600/10">
            {course.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs text-blue-500 font-medium mb-2">
          <span>{course.instructor}</span>
        </div>

        <h3 className={`font-display font-bold text-base sm:text-lg mb-2 line-clamp-1 group-hover:text-blue-500 transition-colors ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          {course.title}
        </h3>

        <p className={`text-xs leading-relaxed line-clamp-2 mb-4 ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          {course.description}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 border-b border-gray-800/10 dark:border-gray-800/60 pb-4 mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-blue-500" />
            <span>{course.curriculum?.length || 0} Lessons</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
              {course.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-display font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              ₹{course.price}
            </span>
            {course.originalPrice && (
              <span className="text-xs text-gray-500 line-through">
                ₹{course.originalPrice}
              </span>
            )}
          </div>
          
          <button className={`p-2.5 rounded-xl border flex items-center justify-center transition-all group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 ${
            theme === 'dark'
              ? 'border-gray-800 text-gray-400 bg-gray-900'
              : 'border-gray-200 text-gray-600 bg-gray-50'
          }`}>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
