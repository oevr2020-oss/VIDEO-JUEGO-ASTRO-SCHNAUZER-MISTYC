(function (global) {
  "use strict";

  const GROUND_Y = 312;

  function makeStarRow(startX, y, count, spacing = 34) {
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push({ x: startX + i * spacing, y });
    }
    return out;
  }

  function makeStarArc(centerX, peakY, count, spread = 140, drop = 45) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      out.push({
        x: Math.round(centerX + t * (spread / 2)),
        y: Math.round(peakY + t * t * drop)
      });
    }
    return out;
  }

  const LEVELS = [
    {
      id: 1,
      code: "1-1 RUNAS",
      name: "Planeta Veridia: Runas del Alba",
      subtitle: "Ruinas ancestrales, leones guardianes y hadas del bosque estelar",
      width: 3100,
      skyTop: "#09132e",
      skyBottom: "#1d4b59",
      planetColor: "#44e396",
      planetRing: "#ffe259",
      groundTopColor: "#2bb573",
      groundBodyColor: "#4f3a36",
      brickColor: "#6e5248",
      ruinColor: "#142e3d",
      meteorInterval: 3.1,
      cometInterval: 4.5,
      portalX: 2940,
      portalY: GROUND_Y - 64,
      // Tramos de suelo sólido (huecos estilo Mario)
      groundSegments: [
        { x: 0, w: 860 },
        { x: 950, w: 620 },
        { x: 1670, w: 580 },
        { x: 2340, w: 760 }
      ],
      // Plataformas y ladrillos elevados
      platforms: [
        { x: 260, y: 224, w: 96, h: 24, type: "brick" },
        { x: 460, y: 176, w: 128, h: 20, type: "mystic" },
        { x: 740, y: 232, w: 96, h: 24, type: "brick" },
        { x: 870, y: 240, w: 70, h: 16, type: "mystic" }, // puente sobre primer abismo
        { x: 1090, y: 214, w: 128, h: 24, type: "brick" },
        { x: 1290, y: 156, w: 112, h: 20, type: "mystic" },
        { x: 1580, y: 232, w: 80, h: 16, type: "mystic" },
        { x: 1790, y: 218, w: 128, h: 24, type: "brick" },
        { x: 1990, y: 154, w: 128, h: 20, type: "mystic" },
        { x: 2235, y: 235, w: 92, h: 16, type: "mystic" },
        { x: 2460, y: 224, w: 128, h: 24, type: "brick" },
        { x: 2660, y: 172, w: 110, h: 20, type: "mystic" }
      ],
      // Bloques "?" con runas místicas
      runeBlocks: [
        { x: 220, y: 224, reward: "stars" },
        { x: 510, y: 112, reward: "fairy" },
        { x: 1140, y: 140, reward: "stars" },
        { x: 1840, y: 142, reward: "stars" },
        { x: 2510, y: 144, reward: "fairy" }
      ],
      // Pilares ancestrales decorativos/obstáculo bajo (como tuberías en Mario)
      pillars: [
        { x: 640, y: GROUND_Y - 48, w: 36, h: 48 },
        { x: 1450, y: GROUND_Y - 64, w: 36, h: 64 },
        { x: 2150, y: GROUND_Y - 56, w: 36, h: 56 }
      ],
      stars: [
        ...makeStarRow(150, 276, 3),
        ...makeStarRow(472, 146, 3),
        ...makeStarArc(905, 175, 4, 130, 38),
        ...makeStarRow(1306, 126, 3),
        ...makeStarArc(1620, 175, 3, 100, 30),
        ...makeStarRow(2008, 124, 3),
        ...makeStarRow(2675, 142, 3),
        ...makeStarRow(2820, 276, 3)
      ],
      fairies: [
        { x: 525, y: 138 },
        { x: 2045, y: 116 }
      ],
      enemies: [
        { type: "lion", x: 430, y: GROUND_Y - 30, minX: 340, maxX: 600 },
        { type: "eagle", x: 820, y: 132, minX: 700, maxX: 1020 },
        { type: "lion", x: 1180, y: GROUND_Y - 30, minX: 980, maxX: 1410 },
        { type: "eagle", x: 1620, y: 118, minX: 1460, maxX: 1840 },
        { type: "lion", x: 1920, y: GROUND_Y - 30, minX: 1700, maxX: 2110 },
        { type: "dragon", x: 2630, y: 136, minX: 2450, maxX: 2820, isBoss: false }
      ]
    },
    {
      id: 2,
      code: "2-1 AURUM",
      name: "Planeta Aurum: Ciudadela Solar",
      subtitle: "Templos dorados, águilas astrales y lluvia de cometas",
      width: 3350,
      skyTop: "#1a0a2e",
      skyBottom: "#5c214b",
      planetColor: "#ffb84d",
      planetRing: "#4deeea",
      groundTopColor: "#e5a93c",
      groundBodyColor: "#572f3c",
      brickColor: "#8a5343",
      ruinColor: "#33163b",
      meteorInterval: 2.3,
      cometInterval: 3.1,
      portalX: 3180,
      portalY: GROUND_Y - 64,
      groundSegments: [
        { x: 0, w: 720 },
        { x: 830, w: 540 },
        { x: 1480, w: 620 },
        { x: 2220, w: 460 },
        { x: 2780, w: 570 }
      ],
      platforms: [
        { x: 240, y: 226, w: 112, h: 24, type: "brick" },
        { x: 450, y: 172, w: 120, h: 20, type: "mystic" },
        { x: 745, y: 236, w: 74, h: 16, type: "mystic" },
        { x: 960, y: 210, w: 128, h: 24, type: "brick" },
        { x: 1170, y: 152, w: 112, h: 20, type: "mystic" },
        { x: 1390, y: 228, w: 76, h: 16, type: "mystic" },
        { x: 1630, y: 220, w: 128, h: 24, type: "brick" },
        { x: 1820, y: 156, w: 120, h: 20, type: "mystic" },
        { x: 2120, y: 232, w: 84, h: 16, type: "mystic" },
        { x: 2340, y: 208, w: 128, h: 24, type: "brick" },
        { x: 2530, y: 148, w: 110, h: 20, type: "mystic" },
        { x: 2690, y: 234, w: 74, h: 16, type: "mystic" },
        { x: 2900, y: 196, w: 128, h: 20, type: "mystic" }
      ],
      runeBlocks: [
        { x: 280, y: 148, reward: "stars" },
        { x: 1010, y: 132, reward: "fairy" },
        { x: 1680, y: 140, reward: "stars" },
        { x: 2390, y: 128, reward: "fairy" },
        { x: 2945, y: 120, reward: "stars" }
      ],
      pillars: [
        { x: 580, y: GROUND_Y - 56, w: 36, h: 56 },
        { x: 1290, y: GROUND_Y - 64, w: 36, h: 64 },
        { x: 2010, y: GROUND_Y - 56, w: 36, h: 56 }
      ],
      stars: [
        ...makeStarRow(150, 276, 3),
        ...makeStarRow(468, 140, 3),
        ...makeStarArc(775, 175, 3, 110, 32),
        ...makeStarRow(1188, 122, 3),
        ...makeStarArc(1425, 168, 3, 110, 32),
        ...makeStarRow(1836, 126, 3),
        ...makeStarRow(2545, 118, 3),
        ...makeStarRow(2920, 164, 3),
        ...makeStarRow(3060, 276, 3)
      ],
      fairies: [
        { x: 495, y: 134 },
        { x: 1865, y: 118 }
      ],
      enemies: [
        { type: "lion", x: 390, y: GROUND_Y - 30, minX: 290, maxX: 540 },
        { type: "eagle", x: 780, y: 125, minX: 640, maxX: 980 },
        { type: "lion", x: 1030, y: GROUND_Y - 30, minX: 860, maxX: 1250 },
        { type: "dragon", x: 1460, y: 118, minX: 1280, maxX: 1680, isBoss: false },
        { type: "lion", x: 1750, y: GROUND_Y - 30, minX: 1520, maxX: 1970 },
        { type: "eagle", x: 2150, y: 122, minX: 1960, maxX: 2380 },
        { type: "lion", x: 2420, y: GROUND_Y - 30, minX: 2250, maxX: 2640 },
        { type: "dragon", x: 2890, y: 132, minX: 2760, maxX: 3100, isBoss: false }
      ]
    },
    {
      id: 3,
      code: "3-1 DRACONIS",
      name: "Planeta Draconis: Cumbre del Dragón",
      subtitle: "Santuario ancestral final · Derrota al Rey Dragón Estelar",
      width: 3500,
      skyTop: "#130517",
      skyBottom: "#42112c",
      planetColor: "#ff5c77",
      planetRing: "#ffd447",
      groundTopColor: "#a8365b",
      groundBodyColor: "#331a29",
      brickColor: "#633248",
      ruinColor: "#260b1f",
      meteorInterval: 1.85,
      cometInterval: 2.35,
      portalX: 3340,
      portalY: GROUND_Y - 64,
      groundSegments: [
        { x: 0, w: 690 },
        { x: 800, w: 540 },
        { x: 1450, w: 580 },
        { x: 2140, w: 500 },
        { x: 2740, w: 760 } // Arena final del Rey Dragón
      ],
      platforms: [
        { x: 230, y: 222, w: 112, h: 24, type: "brick" },
        { x: 430, y: 166, w: 128, h: 20, type: "mystic" },
        { x: 715, y: 236, w: 72, h: 16, type: "mystic" },
        { x: 920, y: 210, w: 128, h: 24, type: "brick" },
        { x: 1140, y: 152, w: 112, h: 20, type: "mystic" },
        { x: 1365, y: 232, w: 74, h: 16, type: "mystic" },
        { x: 1580, y: 218, w: 128, h: 24, type: "brick" },
        { x: 1790, y: 154, w: 112, h: 20, type: "mystic" },
        { x: 2055, y: 230, w: 74, h: 16, type: "mystic" },
        { x: 2280, y: 208, w: 128, h: 24, type: "brick" },
        { x: 2480, y: 152, w: 110, h: 20, type: "mystic" },
        { x: 2660, y: 236, w: 68, h: 16, type: "mystic" },
        // Plataformas tácticas en la arena del Jefe Dragón
        { x: 2840, y: 226, w: 96, h: 18, type: "mystic" },
        { x: 3070, y: 192, w: 96, h: 18, type: "mystic" }
      ],
      runeBlocks: [
        { x: 270, y: 146, reward: "stars" },
        { x: 970, y: 130, reward: "fairy" },
        { x: 1630, y: 140, reward: "stars" },
        { x: 2330, y: 126, reward: "fairy" },
        { x: 2872, y: 148, reward: "fairy" }
      ],
      pillars: [
        { x: 590, y: GROUND_Y - 56, w: 36, h: 56 },
        { x: 1260, y: GROUND_Y - 64, w: 36, h: 64 },
        { x: 1960, y: GROUND_Y - 56, w: 36, h: 56 }
      ],
      stars: [
        ...makeStarRow(150, 276, 3),
        ...makeStarRow(448, 134, 3),
        ...makeStarArc(745, 175, 3, 110, 32),
        ...makeStarRow(1158, 120, 3),
        ...makeStarArc(1400, 170, 3, 110, 32),
        ...makeStarRow(1805, 122, 3),
        ...makeStarRow(2495, 120, 3),
        ...makeStarRow(2852, 194, 3),
        ...makeStarRow(3082, 160, 3)
      ],
      fairies: [
        { x: 470, y: 126 },
        { x: 1830, y: 116 }
      ],
      enemies: [
        { type: "lion", x: 380, y: GROUND_Y - 30, minX: 260, maxX: 550 },
        { type: "eagle", x: 760, y: 120, minX: 620, maxX: 980 },
        { type: "lion", x: 1020, y: GROUND_Y - 30, minX: 830, maxX: 1220 },
        { type: "dragon", x: 1420, y: 118, minX: 1250, maxX: 1650, isBoss: false },
        { type: "eagle", x: 1880, y: 118, minX: 1680, maxX: 2050 },
        { type: "lion", x: 2360, y: GROUND_Y - 30, minX: 2170, maxX: 2590 },
        { type: "dragon", x: 3120, y: 120, minX: 2820, maxX: 3280, isBoss: true }
      ]
    }
  ];

  global.AstroLevels = {
    GROUND_Y,
    LEVELS
  };
})(window);
