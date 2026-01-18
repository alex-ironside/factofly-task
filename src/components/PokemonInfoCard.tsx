interface PokemonInfoCardProps {
  height: number;
  weight: number;
  category?: string;
  abilities?: Array<{ name: string; isHidden: boolean }>;
  genderRate?: number;
}

function convertHeight(decimeters: number): string {
  const totalInches = decimeters * 3.937;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return `${feet}' ${inches.toString().padStart(2, "0")}"`;
}

function convertWeight(hectograms: number): string {
  const pounds = hectograms * 0.220462;
  return `${pounds.toFixed(1)} lbs`;
}

export default function PokemonInfoCard({
  height,
  weight,
  category,
  abilities,
  genderRate,
}: PokemonInfoCardProps) {
  const displayHeight = convertHeight(height);
  const displayWeight = convertWeight(weight);

  const showGender = genderRate !== undefined && genderRate >= 0;
  const femaleRatio = genderRate !== undefined ? genderRate / 8 : 0;
  const maleRatio = 1 - femaleRatio;

  return (
    <div className="bg-[#30A7D7] rounded-lg p-5 mb-6">
      <div className="grid grid-cols-2 gap-4 text-white">
        <div>
          <div className="text-xs uppercase mb-1">Height</div>
          <div className="text-base font-bold">{displayHeight}</div>
        </div>
        <div>
          <div className="text-xs uppercase mb-1">Category</div>
          <div className="text-base font-bold">{category || "Unknown"}</div>
        </div>
        <div>
          <div className="text-xs uppercase mb-1">Weight</div>
          <div className="text-base font-bold">{displayWeight}</div>
        </div>
        <div>
          <div className="text-xs uppercase mb-1">Abilities</div>
          <div className="text-base font-bold">
            {abilities && abilities.length > 0 ? (
              <div className="flex flex-col gap-1">
                {abilities.map((ability, idx) => (
                  <span key={idx}>
                    {ability.name}
                    {ability.isHidden && " (Hidden)"}
                  </span>
                ))}
              </div>
            ) : (
              "Unknown"
            )}
          </div>
        </div>
        {showGender && (
          <div className="col-span-2">
            <div className="text-xs uppercase mb-1">Gender</div>
            <div className="text-base font-bold flex gap-2">
              <span>♂ {(maleRatio * 100).toFixed(0)}%</span>
              <span>♀ {(femaleRatio * 100).toFixed(0)}%</span>
            </div>
          </div>
        )}
        {genderRate === -1 && (
          <div className="col-span-2">
            <div className="text-xs uppercase mb-1">Gender</div>
            <div className="text-base font-bold">Genderless</div>
          </div>
        )}
      </div>
    </div>
  );
}
