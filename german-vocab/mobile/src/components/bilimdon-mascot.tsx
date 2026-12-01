import React from "react";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";

export function BilimdonMascot({
  width = 128,
  height = 114,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 260 230"
      accessibilityLabel="Bilimdon — do‘stona bilim yo‘ldoshi"
    >
      <Ellipse cx="134" cy="211" rx="85" ry="12" fill="#d9d5fb" />
      <Path
        d="m51 100-18 31c-10 18 5 28 20 18l24-20m126-27 25 25c15 15 4 31-12 22l-25-15"
        fill="#7165e9"
        stroke="#5143c5"
        strokeWidth={3}
      />
      <Path
        d="m79 181-3 21q15 11 29-1l3-18m55 1 3 18q16 10 29-1l-4-24"
        fill="#f3ae3c"
        stroke="#d18a21"
        strokeWidth={3}
      />
      <Path
        d="M56 96q-2-43 12-63l35 19q30-9 60 0l34-20q17 29 12 66v56q-1 46-77 48-76-2-76-48Z"
        fill="#8174f3"
        stroke="#6254d7"
        strokeWidth={3}
      />
      <Path
        d="M66 101q3-37 34-30l32 13 33-13q32-7 34 30v34q-4 42-67 44-63-2-66-44Z"
        fill="#f5f2ff"
      />
      <Ellipse cx="102" cy="110" rx="17" ry="21" fill="white" />
      <Ellipse cx="165" cy="110" rx="17" ry="21" fill="white" />
      <Ellipse cx="108" cy="113" rx="7" ry="10" fill="#2e2850" />
      <Ellipse cx="159" cy="113" rx="7" ry="10" fill="#2e2850" />
      <Circle cx="110" cy="109" r="2.5" fill="white" />
      <Circle cx="161" cy="109" r="2.5" fill="white" />
      <Path d="m124 128 9 13 10-13q-10-8-19 0" fill="#f5ae36" />
      <Ellipse cx="86" cy="133" rx="10" ry="5" fill="#f6c3ce" />
      <Ellipse cx="180" cy="133" rx="10" ry="5" fill="#f6c3ce" />
      <Path
        d="m97 155 36 9 35-9v32l-35 10-36-10Z"
        fill="#f7bc43"
        stroke="#dc991e"
        strokeWidth={2}
      />
      <Path d="M133 164v32" stroke="#dc991e" strokeWidth={2} />
      <Path
        d="m32 60 4-10 4 10 10 4-10 4-4 10-4-10-10-4Zm187-28 3-8 3 8 8 3-8 3-3 8-3-8-8-3Z"
        fill="#f3b43f"
      />
      <Path
        d="m219 79 9-4 5 10-10 5Z"
        fill="#b2a6fa"
        transform="rotate(15 224 83)"
      />
    </Svg>
  );
}
