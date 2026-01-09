
import React from 'react';
import { GroundingLink } from '../types';

interface GroundingLinksProps {
  links: GroundingLink[];
}

export const GroundingLinks: React.FC<GroundingLinksProps> = ({ links }) => {
  if (!links || links.length === 0) return null;

  return (
    <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm">
      <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        参考来源:
      </h4>
      <ul className="space-y-1">
        {links.map((link, idx) => (
          <li key={idx}>
            <a 
              href={link.uri} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-600 hover:underline flex items-center"
            >
              <span className="truncate max-w-[280px] md:max-w-md">{link.title || link.uri}</span>
              <svg className="w-3 h-3 ml-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
