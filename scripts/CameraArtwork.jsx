// Flat layers keep this second illustration independent of WebGL and the hero.
export default function CameraArtwork({ layer }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" width="1200" height="820" viewBox="0 0 600 410" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="metal" x1="0" x2="1" y1="0" y2=".12">
          <stop stopColor="#899592" />
          <stop offset=".07" stopColor="#f3f6f4" />
          <stop offset=".38" stopColor="#c0ccc6" />
          <stop offset=".78" stopColor="#ecf2ee" />
          <stop offset=".95" stopColor="#adb7b4" />
          <stop offset="1" stopColor="#697371" />
        </linearGradient>
        <linearGradient id="barrel" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#65716e" />
          <stop offset=".5" stopColor="#1f2726" />
          <stop offset="1" stopColor="#0b0e0d" />
        </linearGradient>
        <radialGradient id="glass" cx=".46" cy=".37" r=".64">
          <stop stopColor="#070e10" />
          <stop offset=".56" stopColor="#122326" />
          <stop offset=".8" stopColor="#233a40" />
          <stop offset=".92" stopColor="#0c171b" />
          <stop offset="1" stopColor="#40645e" />
        </radialGradient>
        <pattern id="leather" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#222827" />
          <path d="m0 3 3-3 3 3-3 3Z" stroke="#343a38" />
        </pattern>
        <pattern id="knurl" width="4" height="20" patternUnits="userSpaceOnUse">
          <path d="M1 0v20" stroke="#191e1c" strokeWidth="1.5" />
        </pattern>
        <path id="lens-type" d="M205 225a118 118 0 1 1 236 0a118 118 0 1 1-236 0" />
      </defs>
      {layer === "body" && <g>
        <rect x="52" y="104" width="496" height="31" rx="9" fill="url(#metal)" />
        <rect x="84" y="44" width="81" height="30" rx="5" fill="url(#metal)" />
        <rect x="84" y="48" width="81" height="17" fill="url(#knurl)" />
        <rect x="182" y="49" width="36" height="24" rx="6" fill="#7de3bb" />
        <rect x="175" y="59" width="50" height="20" rx="4" fill="url(#metal)" />
        <rect x="257" y="59" width="80" height="20" rx="5" fill="#828e8a" />
        <rect x="422" y="50" width="79" height="32" rx="5" fill="url(#metal)" />
        <rect x="422" y="53" width="79" height="16" fill="url(#knurl)" />
        <rect x="65" y="69" width="470" height="292" rx="19" fill="#697573" />
        <rect x="65" y="72" width="470" height="284" rx="18" fill="url(#metal)" />
        <rect x="64" y="147" width="472" height="186" rx="5" fill="#0d1211" />
        <rect x="65" y="151" width="470" height="177" rx="5" fill="url(#leather)" />
        <rect x="79" y="154" width="65" height="170" rx="19" fill="#0b100f" opacity=".55" />
        <rect x="74" y="152" width="62" height="170" rx="17" fill="url(#barrel)" />
        <rect x="80" y="158" width="48" height="158" rx="12" fill="url(#leather)" />
        <rect x="427" y="86" width="86" height="46" rx="10" fill="url(#barrel)" />
        <rect x="434" y="92" width="72" height="34" rx="6" fill="url(#glass)" />
        <path d="m437 117 20-23h24l-24 23Z" fill="#cee8e2" opacity=".27" />
        <text x="89" y="119" fontFamily="Arial" fontSize="24" fontWeight="700" fill="#1a2725">RT–35</text>
        <circle cx="179" cy="179" r="11" fill="url(#metal)" />
        <circle cx="179" cy="179" r="7" fill="#142422" />
        <circle cx="177" cy="176" r="2.5" fill="#abeee1" />
        <circle cx="479" cy="178" r="4" fill="#76e0b3" />
        <circle cx="327" cy="234" r="147" fill="#0b0e0d" opacity=".5" />
        <circle cx="323" cy="225" r="146" fill="url(#metal)" />
        <circle cx="323" cy="225" r="140" fill="url(#barrel)" stroke="#121716" strokeWidth="5" />
      </g>}
      {layer === "lens" && <g>
        <circle cx="323" cy="225" r="134" stroke="#111615" strokeWidth="9" strokeDasharray="1.8 2.2" />
        <circle cx="323" cy="225" r="130" fill="#151a19" stroke="#65716e" strokeWidth="2" />
        {['35 MM   1:2.0   RT OPTICS', 'RISHABH TRIPATHI'].map((label, row) =>
          [...label].map((letter, i) => (
            <text key={i} x="323" y="111" fontFamily="monospace" textAnchor="middle" fill="#dfebe6" fontSize="12"
              transform={'rotate(' + (180 * row + (i - (label.length - 1) / 2) * 5) + ' 323 225)'}>
              {letter}
            </text>
          )))}

        <circle cx="323" cy="225" r="108" fill="#0d1110" stroke="#475351" />
        <circle cx="323" cy="225" r="103" stroke="#303936" strokeWidth="3" />
        <circle cx="323" cy="225" r="97" stroke="#303936" strokeWidth="3" />
        <circle cx="323" cy="225" r="91" stroke="#303936" strokeWidth="3" />
        <circle cx="323" cy="225" r="85" fill="url(#glass)" />
      </g>}
      {layer === "iris" && <g>
        <circle cx="323" cy="225" r="58" fill="#101e20" stroke="#355653" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} transform={'rotate(' + i * 45 + ' 323 225)'} d="M323 167Q289 185 295 213L317 198" stroke="#314347" strokeWidth="2" />
        ))}
        <path d="m310 196 26 0 16 17v24l-16 17h-26l-16-17v-24Z" fill="#06090a" />
      </g>}
      {layer === "reflection" && <g>
        <ellipse cx="301" cy="181" rx="33" ry="12" fill="#c5f2eb" opacity=".27" transform="rotate(-21 301 181)" />
        <circle cx="284" cy="197" r="6" fill="#ddf5ed" opacity=".67" />
        <circle cx="356" cy="251" r="14" fill="#67d5bf" opacity=".18" />
        <circle cx="340" cy="238" r="4" fill="#ddf5ed" opacity=".8" />
      </g>}
    </svg>
  )
}
