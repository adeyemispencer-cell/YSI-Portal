import React, { useState, useEffect } from 'react';
import { AppView } from '../types';
import { Button } from './ui/Button';

interface TourStep {
  view: AppView;
  title: string;
  description: string;
}

const STEPS: TourStep[] = [
  {
    view: AppView.HOME,
    title: "Welcome to YSI Portal! 👋",
    description: "Your digital gateway to the Yoruba Supreme Indigenes club. Let's take a quick tour of what you can do here."
  },
  {
    view: AppView.HERITAGE,
    title: "🌍 Heritage & Maps",
    description: "Discover history using Google Search grounding and find relevant places with Google Maps integration. Perfect for learning about our roots."
  },
  {
    view: AppView.LANGUAGE,
    title: "🗣️ Language Tutor",
    description: "Learn Yoruba with an AI tutor. Translate phrases or ask for cultural lessons to deepen your understanding."
  },
  {
    view: AppView.PROFILE,
    title: "👤 Member Services",
    description: "Manage your membership, pay dues, and update your profile to stay connected with other members."
  }
];

interface OnboardingTourProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ currentView, setCurrentView }) => {
  const [isActive, setIsActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const hasSeen = localStorage.getItem('ysi_has_seen_tour');
    if (!hasSeen) {
      setIsActive(true);
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      setCurrentView(STEPS[stepIndex].view);
    }
  }, [stepIndex, isActive, setCurrentView]);

  const handleNext = () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(prev => prev + 1);
    } else {
      finishTour();
    }
  };

  const finishTour = () => {
    setIsActive(false);
    localStorage.setItem('ysi_has_seen_tour', 'true');
    setCurrentView(AppView.HOME); // Return home after tour
  };

  if (!isActive) return null;

  const currentStep = STEPS[stepIndex];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full mx-auto relative border-t-4 border-yoruba-600">
        <button 
          onClick={finishTour}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2"
        >
          ✕
        </button>
        
        <div className="mb-8 text-center mt-2">
            <h3 className="text-3xl font-bold text-yoruba-900 mb-4">{currentStep.title}</h3>
            <p className="text-lg text-gray-600 leading-relaxed">{currentStep.description}</p>
        </div>

        <div className="flex justify-between items-center mt-8">
            <div className="flex gap-2">
                {STEPS.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`h-2 rounded-full transition-all duration-300 ${idx === stepIndex ? 'bg-yoruba-600 w-8' : 'bg-gray-200 w-2'}`} 
                    />
                ))}
            </div>
            <div className="flex gap-3">
                <Button variant="ghost" onClick={finishTour}>Skip Tour</Button>
                <Button onClick={handleNext}>
                    {stepIndex === STEPS.length - 1 ? "Get Started" : "Next Step →"}
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};