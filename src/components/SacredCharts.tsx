import React, { useState } from 'react';
import { AncientPatternChart, PlanetName } from '../lib/ancientEngine';

const PLANET_SHORT: Record<PlanetName, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
};

/**
 * Interactive North Indian Diamond Kundli (Lal Kitab 12-House Chart)
 */
export const LalKitabDiamondChart: React.FC<{
  chart: AncientPatternChart;
}> = ({ chart }) => {
  const [selectedHouse, setSelectedHouse] = useState<number>(chart.lalKitab.focusHouse);

  // Center coordinates for each of the 12 North Indian houses in a 400x400 viewBox
  const housePositions: Record<number, { x: number; y: number; numX: number; numY: number }> = {
    1: { x: 200, y: 100, numX: 200, numY: 64 },
    2: { x: 100, y: 48, numX: 100, numY: 26 },
    3: { x: 46, y: 100, numX: 26, numY: 100 },
    4: { x: 100, y: 200, numX: 136, numY: 200 },
    5: { x: 46, y: 300, numX: 26, numY: 300 },
    6: { x: 100, y: 352, numX: 100, numY: 376 },
    7: { x: 200, y: 300, numX: 200, numY: 338 },
    8: { x: 300, y: 352, numX: 300, numY: 376 },
    9: { x: 354, y: 300, numX: 374, numY: 300 },
    10: { x: 300, y: 200, numX: 264, numY: 200 },
    11: { x: 354, y: 100, numX: 374, numY: 100 },
    12: { x: 300, y: 48, numX: 300, numY: 26 },
  };

  // Clickable polygon regions for North Indian chart
  const housePolygons: Record<number, string> = {
    1: '200,0 100,100 200,200 300,100',
    2: '0,0 200,0 100,100',
    3: '0,0 100,100 0,200',
    4: '100,100 0,200 100,300 200,200',
    5: '0,200 100,300 0,400',
    6: '0,400 100,300 200,400',
    7: '200,200 100,300 200,400 300,300',
    8: '200,400 300,300 400,400',
    9: '400,200 300,300 400,400',
    10: '200,200 300,100 400,200 300,300',
    11: '400,0 300,100 400,200',
    12: '200,0 400,0 300,100',
  };

  const activeHouseData =
    chart.lalKitab.houses.find((h) => h.house === selectedHouse) || chart.lalKitab.houses[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <div className="aspect-square max-w-[380px] mx-auto bg-[#0A0A14] border border-white/10 rounded-xl p-4">
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full select-none"
            role="img"
            aria-label="Lal Kitab 12-House North Indian Chart"
          >
            {/* Interactive house polygons */}
            {chart.lalKitab.houses.map((h) => {
              const isSelected = h.house === selectedHouse;
              const isFocus = h.house === chart.lalKitab.focusHouse;
              return (
                <polygon
                  key={h.house}
                  points={housePolygons[h.house]}
                  onClick={() => setSelectedHouse(h.house)}
                  className="cursor-pointer transition-colors duration-200"
                  fill={
                    isSelected
                      ? 'rgba(212, 175, 55, 0.16)'
                      : isFocus
                        ? 'rgba(109, 74, 255, 0.11)'
                        : 'rgba(255, 255, 255, 0.01)'
                  }
                  stroke="rgba(212, 175, 55, 0.32)"
                  strokeWidth={isSelected ? '1.5' : '0.9'}
                />
              );
            })}

            {/* Outer sacred frame */}
            <rect
              x="1"
              y="1"
              width="398"
              height="398"
              fill="none"
              stroke="rgba(212, 175, 55, 0.55)"
              strokeWidth="1.2"
            />

            {/* House numbers and planets */}
            {chart.lalKitab.houses.map((h) => {
              const pos = housePositions[h.house];
              const isSelected = h.house === selectedHouse;
              const planetStr = h.planets.map((p) => PLANET_SHORT[p]).join(' ');
              return (
                <g
                  key={`lbl-${h.house}`}
                  onClick={() => setSelectedHouse(h.house)}
                  className="cursor-pointer"
                >
                  <text
                    x={pos.numX}
                    y={pos.numY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isSelected ? '#E5C158' : 'rgba(244, 241, 234, 0.45)'}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {h.house}
                  </text>
                  {planetStr && (
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={isSelected ? '#FFFFFF' : '#E5C158'}
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {planetStr}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <p className="text-xs text-[#9E9AA8] text-center mt-3">
          Select any house (1–12) to inspect its Lal Kitab psychological focus and balance habit.
        </p>
      </div>

      <div className="lg:col-span-6 space-y-5">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-xs text-[#D4AF37] font-mono-tabular">
            <span>House {activeHouseData.house}</span>
            <span aria-hidden="true">·</span>
            <span>{activeHouseData.state}</span>
            {activeHouseData.house === chart.lalKitab.varshaphalHouse && (
              <>
                <span aria-hidden="true">·</span>
                <span>Active Varshaphal Year</span>
              </>
            )}
          </div>
          <h4 className="text-2xl font-display text-[#F4F1EA] mt-1">
            {activeHouseData.domain}
          </h4>
          <p className="text-sm text-[#B8B4C4] mt-2 leading-relaxed">
            {activeHouseData.tendency}
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-[#9E9AA8]">Planetary Occupants</div>
          <div className="text-sm text-[#F4F1EA]">
            {activeHouseData.planets.length > 0
              ? activeHouseData.planets.join(' · ')
              : 'Unoccupied (Responds to conscious habit & annual transit)'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0F0F1C] border border-white/10">
          <div className="text-xs text-[#D4AF37] mb-1">Grounded Symbolic Balance Action</div>
          <p className="text-sm text-[#E4E0EC] leading-relaxed">
            {activeHouseData.balanceAction}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs">
          <div>
            <span className="text-[#9E9AA8] block">Ascendant Anchor</span>
            <span className="text-[#F4F1EA] font-medium mt-0.5 block">
              {chart.lalKitab.ascendantSign}
              {!chart.lalKitab.hasExactTime && ' (Solar Anchor)'}
            </span>
          </div>
          <div>
            <span className="text-[#9E9AA8] block">Varshaphal Focus (Age {chart.age})</span>
            <span className="text-[#F4F1EA] font-medium mt-0.5 block font-mono-tabular">
              House {chart.lalKitab.varshaphalHouse}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive 3x3 Lo Shu Grid Visualization
 */
export const LoShuGridChart: React.FC<{
  chart: AncientPatternChart;
}> = ({ chart }) => {
  const layout = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6],
  ];

  const numberMeanings: Record<number, { element: string; trait: string }> = {
    4: { element: 'Wood', trait: 'Order & Stability' },
    9: { element: 'Fire', trait: 'Vision & Empathy' },
    2: { element: 'Earth', trait: 'Intuition & Bond' },
    3: { element: 'Wood', trait: 'Growth & Wisdom' },
    5: { element: 'Earth', trait: 'Center & Balance' },
    7: { element: 'Metal', trait: 'Depth & Inquiry' },
    8: { element: 'Earth', trait: 'Craft & Discipline' },
    1: { element: 'Water', trait: 'Voice & Initiative' },
    6: { element: 'Metal', trait: 'Mentors & Harmony' },
  };

  const [activeNum, setActiveNum] = useState<number>(chart.numerology.driverNumber);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <div className="grid grid-cols-3 gap-2.5 max-w-[340px] mx-auto">
          {layout.flat().map((num) => {
            const count = chart.numerology.loShuCounts[num] || 0;
            const isSelected = activeNum === num;
            const displayVal = count > 0 ? String(num).repeat(Math.min(count, 4)) : '—';
            return (
              <button
                key={num}
                type="button"
                onClick={() => setActiveNum(num)}
                className={`aspect-square rounded-xl p-3 flex flex-col items-center justify-between border transition-colors text-center ${
                  isSelected
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60'
                    : count > 0
                      ? 'bg-[#0F0F1C] border-white/12 hover:border-white/25'
                      : 'bg-[#080811] border-white/6 hover:border-white/15'
                }`}
              >
                <span className="text-[11px] text-[#8F8B9C] font-mono-tabular">
                  {numberMeanings[num].element}
                </span>
                <span
                  className={`text-xl font-mono-tabular font-semibold tracking-wider ${
                    count > 0 ? 'text-[#F4F1EA]' : 'text-[#555266]'
                  }`}
                >
                  {displayVal}
                </span>
                <span className="text-[11px] text-[#A8A4B6] truncate w-full">
                  {numberMeanings[num].trait.split(' & ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-xs text-[#D4AF37] font-mono-tabular">
            <span>Number {activeNum}</span>
            <span aria-hidden="true">·</span>
            <span>{numberMeanings[activeNum].element} Element</span>
            <span aria-hidden="true">·</span>
            <span>
              {chart.numerology.loShuCounts[activeNum] > 0
                ? `Present ×${chart.numerology.loShuCounts[activeNum]}`
                : 'Open Energy (Consciously Cultivated)'}
            </span>
          </div>
          <h4 className="text-2xl font-display text-[#F4F1EA] mt-1">
            {numberMeanings[activeNum].trait}
          </h4>
          <p className="text-sm text-[#B8B4C4] mt-2 leading-relaxed">
            {chart.numerology.loShuCounts[activeNum] === 0
              ? `Number ${activeNum} is absent from your natal grid, indicating an invitation to build ${numberMeanings[activeNum].trait.toLowerCase()} through deliberate routines rather than relying on impulse.`
              : chart.numerology.loShuCounts[activeNum] >= 2
                ? `Repeated energy (×${chart.numerology.loShuCounts[activeNum]}) amplifies ${numberMeanings[activeNum].trait.toLowerCase()}—a core strength when channeled with steady boundaries.`
                : `Balanced single presence brings natural, calm access to ${numberMeanings[activeNum].trait.toLowerCase()}.`}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-xs text-[#9E9AA8] block">Driver (Mulank)</span>
            <span className="text-xl font-mono-tabular text-[#D4AF37] font-semibold">
              {chart.numerology.driverNumber}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#9E9AA8] block">Conductor</span>
            <span className="text-xl font-mono-tabular text-[#F4F1EA] font-semibold">
              {chart.numerology.conductorNumber}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#9E9AA8] block">Chaldean Name</span>
            <span className="text-xl font-mono-tabular text-[#F4F1EA] font-semibold">
              {chart.numerology.chaldeanCompound}/{chart.numerology.chaldeanSingle}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#9E9AA8] block">Pythagorean</span>
            <span className="text-xl font-mono-tabular text-[#F4F1EA] font-semibold">
              {chart.numerology.pythagoreanExpression} · {chart.numerology.pythagoreanSoulUrge}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="text-xs text-[#9E9AA8]">Active Lo Shu Planes</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chart.numerology.planes.map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-[#0D0D18] border border-white/8"
              >
                <span className="text-[#E4E0EC]">{p.name}</span>
                <span
                  className={
                    p.status === 'complete'
                      ? 'text-[#D4AF37] font-medium'
                      : p.status === 'partial'
                        ? 'text-[#A690FF]'
                        : 'text-[#7A768A]'
                  }
                >
                  {p.status === 'complete'
                    ? 'Complete'
                    : p.status === 'partial'
                      ? 'Developing'
                      : 'Open'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Bhrigu Nandi Nadi Directional Trine Wheel (East, South, West, North)
 */
export const BhriguNandiTrineWheel: React.FC<{
  chart: AncientPatternChart;
}> = ({ chart }) => {
  const [selectedDir, setSelectedDir] = useState<'East' | 'South' | 'West' | 'North'>(
    chart.bnn.dominantTrine.direction
  );

  const activeChain =
    chart.bnn.chains.find((c) => c.direction === selectedDir) || chart.bnn.dominantTrine;

  const nodes: { dir: 'East' | 'South' | 'West' | 'North'; x: number; y: number; label: string }[] = [
    { dir: 'East', x: 200, y: 58, label: 'East · Dharma (1-5-9)' },
    { dir: 'South', x: 332, y: 200, label: 'South · Artha (2-6-10)' },
    { dir: 'West', x: 200, y: 342, label: 'West · Kama (3-7-11)' },
    { dir: 'North', x: 68, y: 200, label: 'North · Moksha (4-8-12)' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <div className="aspect-square max-w-[360px] mx-auto bg-[#0A0A14] border border-white/10 rounded-xl p-4">
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full select-none"
            role="img"
            aria-label="Bhrigu Nandi Nadi Directional Trine Compass"
          >
            {/* Concentric cosmic rings */}
            <circle cx="200" cy="200" r="142" fill="none" stroke="rgba(212, 175, 55, 0.22)" strokeWidth="1" />
            <circle cx="200" cy="200" r="96" fill="none" stroke="rgba(139, 110, 255, 0.22)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="200" cy="200" r="46" fill="rgba(109, 74, 255, 0.08)" stroke="rgba(212, 175, 55, 0.38)" strokeWidth="1" />

            {/* Cardinal axis lines */}
            <line x1="200" y1="58" x2="200" y2="342" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1="68" y1="200" x2="332" y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

            {/* Center label */}
            <text
              x="200"
              y="194"
              textAnchor="middle"
              fill="#D4AF37"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              JEEVA
            </text>
            <text
              x="200"
              y="212"
              textAnchor="middle"
              fill="#F4F1EA"
              fontSize="11"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {chart.bnn.jupiterProgressionSign}
            </text>

            {/* Directional nodes */}
            {nodes.map((node) => {
              const chain = chart.bnn.chains.find((c) => c.direction === node.dir)!;
              const isSelected = selectedDir === node.dir;
              return (
                <g
                  key={node.dir}
                  onClick={() => setSelectedDir(node.dir)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 34 : 28}
                    fill={isSelected ? 'rgba(212, 175, 55, 0.2)' : '#0E0E1C'}
                    stroke={isSelected ? '#E5C158' : 'rgba(212, 175, 55, 0.35)'}
                    strokeWidth={isSelected ? '1.6' : '1'}
                  />
                  <text
                    x={node.x}
                    y={node.y - 5}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#D4AF37'}
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.dir}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 11}
                    textAnchor="middle"
                    fill="#B8B4C4"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {chain.planets.length > 0
                      ? chain.planets.map((p) => PLANET_SHORT[p.planet]).join('·')
                      : 'Open'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-xs text-[#D4AF37] font-mono-tabular">
            <span>{activeChain.direction} Directional Axis</span>
            <span aria-hidden="true">·</span>
            <span>{activeChain.trineName}</span>
          </div>
          <h4 className="text-2xl font-display text-[#F4F1EA] mt-1">
            {activeChain.chainSignature}
          </h4>
          <p className="text-sm text-[#B8B4C4] mt-2 leading-relaxed">{activeChain.theme}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0F0F1C] border border-white/10">
            <div className="text-xs text-[#D4AF37]">Jeeva (Jupiter) Chain</div>
            <div className="text-sm text-[#F4F1EA] font-medium mt-1">{chart.bnn.jeevaChain}</div>
            <p className="text-xs text-[#9E9AA8] mt-1.5">
              Active age-{chart.age} progression in {chart.bnn.jupiterProgressionSign}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#0F0F1C] border border-white/10">
            <div className="text-xs text-[#A690FF]">Karma (Saturn) Chain</div>
            <div className="text-sm text-[#F4F1EA] font-medium mt-1">{chart.bnn.karmaChain}</div>
            <p className="text-xs text-[#9E9AA8] mt-1.5">{chart.bnn.saturnCyclePhase}</p>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="text-xs text-[#9E9AA8]">Planetary Positions in {activeChain.direction} Axis</div>
          {activeChain.planets.length === 0 ? (
            <p className="text-sm text-[#9E9AA8]">
              No natal planets occupy this directional trine; it activates cleanly through yearly Jupiter and Saturn transits.
            </p>
          ) : (
            <div className="space-y-2">
              {activeChain.planets.map((p) => (
                <div
                  key={p.planet}
                  className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-[#0D0D18] border border-white/8"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[#D4AF37]">{p.symbol}</span>
                    <span className="text-[#F4F1EA] font-medium">{p.planet}</span>
                    <span className="text-[#9E9AA8]">· {p.archetype}</span>
                  </div>
                  <span className="font-mono-tabular text-[#C8C4D4]">
                    {p.signName} {p.degree}°
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
