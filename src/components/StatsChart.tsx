interface StatsChartProps {
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
}

const MAX_STAT = 255;
const SEGMENTS = 15;

export default function StatsChart({ stats }: StatsChartProps) {
  const statLabels = [
    { key: "hp" as const, label: "HP" },
    { key: "attack" as const, label: "Attack" },
    { key: "defense" as const, label: "Defense" },
    { key: "specialAttack" as const, label: "Special Attack" },
    { key: "specialDefense" as const, label: "Special Defense" },
    { key: "speed" as const, label: "Speed" },
  ];

  const getFilledSegments = (value: number): number => {
    const percentage = value / MAX_STAT;
    return Math.round(percentage * SEGMENTS);
  };

  return (
    <div className="bg-[#A4A4A4] rounded-lg p-6">
      <h2 className="text-lg font-bold text-[#333333] mb-4">Stats</h2>
      <div className="flex items-end justify-between gap-2">
        {statLabels.map(({ key, label }) => {
          const value = stats[key];
          const filledSegments = getFilledSegments(value);

          return (
            <div key={key} className="flex flex-col items-center gap-2 flex-1">
              <div className="flex flex-col-reverse gap-1 w-full">
                {Array.from({ length: SEGMENTS }).map((_, index) => {
                  const isFilled = index < filledSegments;
                  return (
                    <div
                      key={index}
                      className={`w-full h-2 ${
                        isFilled ? "bg-[#30A7D7]" : "bg-white"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="text-[10px] font-bold text-[#333333] text-center leading-tight min-h-[2.5em] flex items-start justify-center">
                {label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
