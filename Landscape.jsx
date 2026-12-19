import React from "react";
export default React.memo(function Landscape() {
  let seed = 22;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return (
    <svg
      aria-hidden="true"
      className="land"
      viewBox="0 0 440 210"
      fill="none"
      stroke="#f3cfac"
      strokeWidth=".8"
    >
      <defs>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".50" stopColor="white" />
        </linearGradient>
        <mask id="mask">
          <rect stroke="none" width="440" height="210" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#mask)">
        <circle cx="295" cy="74" r="31" fill="#f4ceaa" />
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            opacity=".36"
            d={
              "M" +
              (125 + rand() * 290) +
              " " +
              (40 + rand() * 80) +
              "h" +
              (8 + rand() * 68)
            }
          />
        ))}
        {[
          [210, 56],
          [235, 39],
          [247, 62],
        ].map(([x, y]) => (
          <path key={x} strokeWidth="1.45" d={`M${x} ${y}q6 0 9 5q2-6 9-7`} />
        ))}
        {[0, 1, 2, 3].map((k) => {
          let y = (x) =>
            [
              107 +
                12 * Math.sin(x * 0.041) +
                6 * Math.sin(x * 0.079) -
                35 * Math.exp(-((x - 388) ** 2) / 900),
              122 + 18 * Math.sin(x * 0.021 + 1),
              157 + 24 * Math.sin(x * 0.016 - 3) - x * 0.042,
              195 + 19 * Math.cos(x * 0.021) - x * 0.072,
            ][k];
          let ridge = Array.from(
            { length: 221 },
            (_, i) => y(i * 2) + rand() * (k === 0 ? 5 : 2),
          );
          let path = (j) =>
            "M" +
            ridge
              .map(
                (v, i) =>
                  2 * i +
                  "," +
                  (
                    v +
                    j * (2.9 + Math.sin(i * 0.046 + k) * 0.85) +
                    Math.sin(i * 0.09 + j * 0.23) * 1.5
                  ).toFixed(1),
              )
              .join(" ");
          return (
            <g key={k}>
              <path fill="#722839" d={path(0) + " V220 H0Z"} />
              {Array.from({ length: 39 }, (_, j) => (
                <path key={j} d={path(j)} opacity={0.42 + k * 0.08} />
              ))}
              {k >= 2 &&
                Array.from({ length: 86 }, (_, i) => {
                  let x = rand() * 440,
                    h = rand() ** 3 * (x > 320 ? 64 : 22) + 4;
                  return (
                    <g
                      key={i}
                      transform={`translate(${x} ${y(x) + 2}) scale(${h / 40})`}
                      strokeWidth="1.2"
                    >
                      <path d="M0 0V-40" />
                      {Array.from({ length: 15 }, (_, j) => (
                        <path
                          key={j}
                          d={`M0 ${-39 + j * 2.3}l${j * 0.45 + rand()} ${2 + j * 0.24}m${-j * 0.45} -3l${-j * 0.48 - 1} 4`}
                        />
                      ))}
                    </g>
                  );
                })}
            </g>
          );
        })}
      </g>
    </svg>
  );
});
