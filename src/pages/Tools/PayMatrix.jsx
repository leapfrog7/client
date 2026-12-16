import { pageFrame } from "../../components/layout/pageFrame";
import { useState } from "react";
import payMatrixData from "../../data/payMatrixData"; //Contains the pay matrix
import { Helmet } from "react-helmet-async";
import PageFeedback from "../../components/PageFeedback";

const PayMatrix = () => {
  const payLevels = Object.keys(payMatrixData).sort((a, b) => {
    const numA = parseInt(a);
    const numB = parseInt(b);

    if (numA === numB) {
      return a.length - b.length; // '13' before '13A'
    }
    return numA - numB;
  });

  const maxRows = Math.max(
    ...payLevels.map((level) => payMatrixData[level].length),
  );

  const [tooltip, setTooltip] = useState(null);

  const handleCellClick = (level, cellIndex, event) => {
    setTooltip({
      level,
      cell: cellIndex,
      x: event.clientX,
      y: event.clientY,
    });

    setTimeout(() => setTooltip(null), 4000); // Auto-dismiss after 2 seconds
  };

  const getHeaderColor = (level) => {
    const numericLevel = parseInt(level);

    if (numericLevel >= 1 && numericLevel <= 7) {
      return "bg-blue-900 text-white"; // light blue background, dark blue text
    } else if (numericLevel >= 8 && numericLevel <= 11) {
      return "bg-green-300 text-green-900"; // light green background, dark green text
    } else if (numericLevel >= 12 && numericLevel <= 13) {
      return "bg-amber-300 text-amber-900"; // amber for 12 and 13
    } else if (level === "13A") {
      return "bg-amber-200 text-amber-900"; // special case for 13A
    } else if (numericLevel >= 14) {
      return "bg-red-800 text-white"; // maroonish (rose color)
    } else {
      return "bg-gray-200"; // fallback
    }
  };

  return (
    <div className={pageFrame + " py-4 md:py-8 animate-fade-in"}>
      <Helmet>
        {/* Primary */}
        <title>
          7th CPC Pay Matrix (Levels 1–18) — Pay Progression & Increments |
          UnderSigned
        </title>
        <meta
          name="description"
          content="Interactive 7th CPC Pay Matrix for Central Government employees—view pay levels (1–18), cells and increment progression. Quickly check basic pay across levels and estimate next increment values."
        />
        <link
          rel="canonical"
          href="https://undersigned.in/pages/public/7thCPC-paymatrix"
        />

        {/* Indexing */}
        <meta
          name="robots"
          content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"
        />

        {/* Theme */}
        <meta name="theme-color" content="#1e40af" />

        {/* Open Graph (no images) */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="7th CPC Pay Matrix (Levels 1–18) — Pay Progression | UnderSigned"
        />
        <meta
          property="og:description"
          content="View the 7th CPC Pay Matrix: levels 1–18, cells and increment progression—built for Central Government employees."
        />
        <meta
          property="og:url"
          content="https://undersigned.in/pages/public/7thCPC-paymatrix"
        />

        {/* Twitter (no images) */}
        <meta name="twitter:card" content="summary" />
        <meta
          name="twitter:title"
          content="7th CPC Pay Matrix (Levels 1–18) | UnderSigned"
        />
        <meta
          name="twitter:description"
          content="Interactive 7th CPC Pay Matrix for Central Govt employees—levels 1–18, cells and increment progression."
        />

        {/* Structured Data */}
        <script type="application/ld+json">{`
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://undersigned.in/#website",
        "name": "UnderSigned",
        "url": "https://undersigned.in"
      },
      {
        "@type": "WebPage",
        "@id": "https://undersigned.in/pages/public/7thCPC-paymatrix#webpage",
        "url": "https://undersigned.in/pages/public/7thCPC-paymatrix",
        "name": "7th CPC Pay Matrix (Levels 1–18)",
        "description": "Interactive 7th CPC Pay Matrix for Central Government employees—view pay levels, cells and increment progression.",
        "isPartOf": { "@id": "https://undersigned.in/#website" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://undersigned.in/pages/public/7thCPC-paymatrix#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://undersigned.in/" },
          { "@type": "ListItem", "position": 2, "name": "7th CPC Pay Matrix", "item": "https://undersigned.in/pages/public/7thCPC-paymatrix" }
        ]
      }
    ]
  }
  `}</script>
      </Helmet>

      <div className="py-3">
        <h1 className="text-xl md:text-2xl font-extrabold text-center mb-4 text-blue-900">
          7th CPC Pay Matrix — Made Easy for Mobile and Desktop
        </h1>
        <p className="text-center text-gray-600 text-sm mb-2 md:text-base">
          Quickly scroll, tap, and find your Pay Level and Cell — designed for
          effortless navigation across devices.
        </p>
      </div>

      <div className="mb-6 flex justify-center">
        <a
          href="/pages/public/8th-CPC-reality-check"
          className="group w-full max-w-7xl rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-emerald-50 p-4 shadow-sm transition hover:border-teal-300 hover:shadow-md sm:p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
                Featured analysis
              </p>

              <h2 className="mt-1 text-base font-extrabold text-slate-950 sm:text-lg">
                What can the 7th CPC tell us about the 8th CPC?
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Understand fitment factor, DA neutralisation, revised pay and
                why viral salary projections can be misleading.
              </p>
            </div>

            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-lg font-bold text-white transition group-hover:translate-x-1"
            >
              →
            </span>
          </div>
        </a>
      </div>

      <div className="overflow-auto max-h-[80vh] rounded-lg shadow-lg mb-8">
        <table className="min-w-max border-collapse relative text-sm">
          <thead>
            <tr>
              {/* Empty Top Left Cell */}
              <th className="sticky top-0 left-0 bg-orange-300  z-30 px-2">
                Index
              </th>
              {/* Pay Levels */}
              {payLevels.map((level) => (
                <th
                  key={level}
                  className={`sticky top-0 text-center p-2 text-xs md:text-sm lg:text-base z-20 ${getHeaderColor(
                    level,
                  )}`}
                >
                  Level {level}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {[...Array(maxRows)].map((_, rowIndex) => (
              <tr key={rowIndex}>
                {/* Sticky Cell Index */}
                <th className="sticky left-0 border  bg-orange-100 text-gray-700 text-center px-2 py-3  font-medium z-10 text-xs md:text-sm lg:text-base">
                  {rowIndex + 1}
                </th>

                {/* Pay Matrix Values */}
                {payLevels.map((level) => (
                  <td
                    key={`${level}-${rowIndex}`}
                    className="text-center border bg-white cursor-pointer hover:bg-amber-100 text-xs md:text-sm lg:text-base"
                    onClick={(e) => handleCellClick(level, rowIndex + 1, e)} // <<< ADD THIS
                  >
                    {payMatrixData[level][rowIndex] || "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PageFeedback pageSlug="/pay-matrix" />
      {tooltip && (
        <div
          className="fixed bg-gray-600 text-white text-xs px-4 py-2 rounded-lg shadow-lg z-50 pointer-events-none"
          style={{
            top: tooltip.y - 30,
            left: tooltip.x - 40,
            transform: "translate(-50%, -50%)", // center it a bit
          }}
        >
          Level: {tooltip.level} <br />
          Cell: {tooltip.cell}
        </div>
      )}
    </div>
  );
};

export default PayMatrix;
