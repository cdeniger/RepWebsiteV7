
import React from 'react';
import { Testimonial } from '../types';
import { Quote } from 'lucide-react';

interface TestimonialCardProps {
  testimonial: Testimonial;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
  return (
    <div className="bg-white p-10 border border-oxford/5 flex flex-col hover:border-oxford/20 transition-all duration-700 group relative overflow-hidden dossier-shadow">
      <div className="mb-10">
        <Quote className="text-oxford/10 group-hover:text-signal/40 transition-colors" size={32} strokeWidth={1.5} />
      </div>
      
      <p className="font-serif text-xl md:text-2xl leading-[1.5] text-oxford mb-16 italic font-normal">
        "{testimonial.content}"
      </p>
      
      <div className="mt-auto pt-8 border-t border-oxford/5 flex items-end justify-between">
        <div>
          <h4 className="font-serif font-bold text-lg leading-tight text-oxford tracking-tight">
            {testimonial.name}
          </h4>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-oxford/40 mt-1">
            {testimonial.role}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-xs font-bold text-oxford/60 uppercase tracking-widest">
            {testimonial.category.split(' & ')[0]}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;
