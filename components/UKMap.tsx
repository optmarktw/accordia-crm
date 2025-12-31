
import React from 'react';

interface UKMapProps {
  onRegionSelect: (region: string) => void;
  selectedRegion: string | null;
  regionWeights: Record<string, number>; // Used for heatmap colors
}

export const UKMap: React.FC<UKMapProps> = ({ onRegionSelect, selectedRegion, regionWeights }) => {
  // Simplified UK Regions SVG Paths
  const regions = [
    { id: 'scotland', name: 'Scotland', d: 'M100,20 L130,20 L140,80 L120,120 L80,100 Z' },
    { id: 'north-east', name: 'North East', d: 'M140,80 L160,100 L150,140 L130,130 Z' },
    { id: 'north-west', name: 'North West', d: 'M120,120 L130,130 L120,160 L100,150 Z' },
    { id: 'wales', name: 'Wales', d: 'M100,180 L120,190 L110,230 L90,220 Z' },
    { id: 'midlands', name: 'Midlands', d: 'M120,160 L140,160 L140,200 L120,200 Z' },
    { id: 'south-east', name: 'South East', d: 'M140,200 L180,210 L170,250 L140,240 Z' },
    { id: 'south-west', name: 'South West', d: 'M90,220 L140,240 L120,280 L80,260 Z' },
    { id: 'ni', name: 'Northern Ireland', d: 'M40,140 L70,140 L70,170 L40,170 Z' },
    { id: 'london', name: 'London', d: 'M150,215 A5,5 0 1,0 160,215 A5,5 0 1,0 150,215' },
  ];

  const getColor = (weight: number) => {
    if (weight > 80) return '#991b1b'; // Red-800
    if (weight > 50) return '#1e3a8a'; // Blue-900
    if (weight > 20) return '#3b82f6'; // Blue-500
    return '#d1d5db'; // Gray-300
  };

  return (
    <svg viewBox="0 0 250 350" className="w-full h-full drop-shadow-2xl">
      {regions.map((r) => (
        <path
          key={r.id}
          d={r.d}
          fill={selectedRegion === r.name ? '#1e3a8a' : getColor(regionWeights[r.name] || 0)}
          className="transition-all duration-300 cursor-pointer hover:opacity-80"
          stroke="white"
          strokeWidth="1"
          onClick={() => onRegionSelect(r.name)}
        >
          <title>{r.name}</title>
        </path>
      ))}
    </svg>
  );
};
