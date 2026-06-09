const BASEMAP_WIDTH = 471;
const BASEMAP_HEIGHT = 887;

export const createSwedenBasemapSvg = (): string => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BASEMAP_WIDTH} ${BASEMAP_HEIGHT}" width="${BASEMAP_WIDTH}" height="${BASEMAP_HEIGHT}">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#091a33" />
      <stop offset="100%" stop-color="#06111f" />
    </linearGradient>
    <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#274967" />
      <stop offset="100%" stop-color="#1a3248" />
    </linearGradient>
    <filter id="glow">
      <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#102038" flood-opacity="0.45" />
    </filter>
  </defs>

  <rect width="${BASEMAP_WIDTH}" height="${BASEMAP_HEIGHT}" fill="url(#sea)" />

  <g stroke="rgba(214,228,255,0.08)" stroke-width="1">
    <path d="M0 160 H${BASEMAP_WIDTH}" />
    <path d="M0 320 H${BASEMAP_WIDTH}" />
    <path d="M0 480 H${BASEMAP_WIDTH}" />
    <path d="M0 640 H${BASEMAP_WIDTH}" />
    <path d="M90 0 V${BASEMAP_HEIGHT}" />
    <path d="M190 0 V${BASEMAP_HEIGHT}" />
    <path d="M290 0 V${BASEMAP_HEIGHT}" />
    <path d="M390 0 V${BASEMAP_HEIGHT}" />
  </g>

  <g filter="url(#glow)">
    <path
      d="M162 34
         L179 28 198 34 220 42 242 58 258 83 271 112 285 145 300 183 314 228
         326 270 338 312 346 350 351 389 349 426 343 462 333 495 320 531 306 567
         291 607 277 648 261 692 242 734 223 777 205 821 186 862 170 878 156 866
         149 840 145 806 139 767 131 726 119 681 104 641 88 604 75 562 73 527 79 498
         93 470 103 439 112 406 113 372 105 345 94 318 94 289 102 260 112 233 119 207
         118 180 126 150 137 123 145 94 150 67 Z"
      fill="url(#land)"
      stroke="#dbe7ff"
      stroke-opacity="0.52"
      stroke-width="4"
      stroke-linejoin="round"
    />

    <path
      d="M276 736
         L283 753 287 772 285 796 278 816 272 832 261 842 253 830 253 807 257 788
         262 769 268 749 Z"
      fill="url(#land)"
      stroke="#dbe7ff"
      stroke-opacity="0.44"
      stroke-width="3"
      stroke-linejoin="round"
    />

    <path
      d="M295 557
         C310 567 320 583 320 600
         C320 624 302 642 279 642
         C258 642 243 628 243 609
         C243 592 256 575 274 566 Z"
      fill="#143654"
      opacity="0.92"
    />

    <path
      d="M162 476
         C173 486 179 500 177 513
         C175 526 164 536 151 538
         C137 540 124 531 120 517
         C116 503 124 487 137 479 Z"
      fill="#143654"
      opacity="0.92"
    />
  </g>

  <g fill="#dff3ff" font-family="system-ui, sans-serif" font-size="16" font-weight="600" opacity="0.88">
    <text x="26" y="97">Norska havet</text>
    <text x="311" y="227">Bottenviken</text>
    <text x="313" y="445">Bottenhavet</text>
    <text x="307" y="690">Östersjön</text>
    <text x="118" y="521">Vänern</text>
    <text x="246" y="611">Vättern</text>
  </g>

  <g fill="#eaf4ff" stroke="#83cfff" stroke-width="2">
    <circle cx="195" cy="72" r="4" />
    <circle cx="304" cy="142" r="4" />
    <circle cx="259" cy="298" r="4" />
    <circle cx="242" cy="382" r="4" />
    <circle cx="152" cy="366" r="4" />
    <circle cx="176" cy="447" r="4" />
    <circle cx="252" cy="505" r="4" />
    <circle cx="241" cy="584" r="4" />
    <circle cx="300" cy="593" r="4" />
    <circle cx="141" cy="615" r="4" />
    <circle cx="132" cy="708" r="4" />
    <circle cx="224" cy="753" r="4" />
  </g>

  <g fill="#f7fbff" font-family="system-ui, sans-serif" font-size="15">
    <text x="206" y="68">Kiruna</text>
    <text x="314" y="138">Luleå</text>
    <text x="269" y="293">Örnsköldsvik</text>
    <text x="252" y="378">Hudiksvall</text>
    <text x="162" y="361">Östersund</text>
    <text x="187" y="442">Leksand</text>
    <text x="263" y="500">Bålsta</text>
    <text x="251" y="579">Åtvidaberg</text>
    <text x="310" y="589">Hemse</text>
    <text x="152" y="611">Vara</text>
    <text x="143" y="703">Ängelholm</text>
    <text x="235" y="748">Karlskrona</text>
  </g>
</svg>
`;

export const createSwedenBasemapDataUrl = (): string =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(createSwedenBasemapSvg())}`;
