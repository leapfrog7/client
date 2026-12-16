import { pageFrame } from "../../components/layout/pageFrame";
import PdfToolChooser from "../../components/pdfTools/workspace/PdfToolChooser";
import PdfLoadBoundary from "../../components/common/PdfLoadBoundary";
import PdfWorkspaceSupport from "../../components/pdfTools/workspace/PdfWorkspaceSupport";
import { lazy, Suspense, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ShieldCheck } from "lucide-react";
import { PdfWorkspaceProvider } from "../../components/pdfTools/workspace/PdfWorkspaceContext";
import {
  PdfResults,
  PdfWorkspaceFiles,
  PdfOtherJob,
} from "../../components/pdfTools/workspace/PdfWorkspaceExtras";
import { normalizeTool } from "../../components/pdfTools/workspace/pdfWorkspaceState";
const tools = {
  submit: lazy(() => import("../../components/pdfTools/PDFSubmission")),
  organize: lazy(() => import("../../components/pdfTools/PDFOrganizer")),
  export: lazy(() => import("../../components/pdfTools/PDFToImages")),
  watermark: lazy(() => import("../../components/pdfTools/PDFWatermark")),
  merge: lazy(() => import("../../components/pdfTools/PDFMerger")),
  split: lazy(() => import("../../components/pdfTools/PDFSplitter")),
  rotate: lazy(() => import("../../components/pdfTools/PDFRotator")),
  number: lazy(() => import("../../components/pdfTools/AddPageNo")),
  images: lazy(() => import("../../components/pdfTools/ImageToPDF")),
  compress: lazy(() => import("../../components/pdfTools/PDFCompressor")),
};
export default function PDFUtility() {
  const [params, setParams] = useSearchParams(),
    active = normalizeTool(params.get("tool"));
  const selectTool = useCallback(
    (id, replace = false) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set("tool", id);
          return next;
        },
        { replace },
      ),
    [setParams],
  );
  const Tool = tools[active];
  return (
    <main className={pageFrame + " py-4 sm:py-6"}>
      <Helmet>
        {/* Primary */}
        <title>
          Private PDF Tools — Split, Merge, Compress, Rotate, Image to PDF |
          UnderSigned
        </title>
        <meta
          name="description"
          content="Free privacy-first PDF tools for government work: split PDFs by page range or auto-split to a chosen file-size limit, merge and organize pages, compress PDFs, add numbering and text watermarks, export JPG/PNG or ZIP, and convert images to PDF. Documents are processed locally; website analytics and submitted feedback are separate."
        />
        <link
          rel="canonical"
          href="https://undersigned.in/pages/public/pdf-utility"
        />

        {/* Indexing */}
        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        {/* Theme */}
        <meta name="theme-color" content="#1e40af" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UnderSigned" />
        <meta
          property="og:title"
          content="Private PDF Tools — Split, Merge, Compress, Rotate | UnderSigned"
        />
        <meta
          property="og:description"
          content="Split to a chosen file-size limit, merge PDFs, compress large files, rotate pages, and convert images to PDF — all in your browser. Nothing is uploaded."
        />
        <meta
          property="og:url"
          content="https://undersigned.in/pages/public/pdf-utility"
        />
        {/* Replace with a real absolute URL image (1200×630 recommended) */}
        {/* <meta
          property="og:image"
          content="https://undersigned.in/og/pdf-tools.png"
        /> */}

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Private PDF Tools — Split, Merge, Compress, Rotate"
        />
        <meta
          name="twitter:description"
          content="Split to a chosen file-size limit, merge PDFs, compress, rotate, and convert images to PDF — 100% client-side."
        />
        <meta
          name="twitter:image"
          content="https://undersigned.in/og/pdf-tools.png"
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
        "@id": "https://undersigned.in/pages/public/pdf-utility#webpage",
        "url": "https://undersigned.in/pages/public/pdf-utility",
        "name": "Private PDF Tools",
        "description": "Client-side PDF tools to split to a chosen file-size limit, merge, compress, rotate, and convert images to PDF. Nothing is uploaded; processing happens in your browser.",
        "isPartOf": { "@id": "https://undersigned.in/#website" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://undersigned.in/pages/public/pdf-utility#breadcrumb",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://undersigned.in/" },
          { "@type": "ListItem", "position": 2, "name": "PDF Tools", "item": "https://undersigned.in/pages/public/pdf-utility" }
        ]
      }
    ]
  }
  `}</script>
      </Helmet>

      <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="!font-sans !text-2xl font-bold tracking-tight text-slate-900 lg:!text-3xl">
            PDF tools
          </h1>
          <p className="mt-1 text-sm md:text-base leading-5 text-slate-500">
            Choose files, adjust settings and download. Your documents stay on
            this device.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs md:text-sm font-medium text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          No document uploads
        </span>
      </header>
      <PdfWorkspaceProvider activeTool={active} onSelectTool={selectTool}>
        <PdfToolChooser />
        <PdfOtherJob />
        <div
          role="region"
          id={"pdf-panel-" + active}
          aria-label="Selected PDF tool"
          className="min-w-0"
        >
          <PdfLoadBoundary resetKey={active}>
            <Suspense
              fallback={
                <p
                  role="status"
                  className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500"
                >
                  Loading tool…
                </p>
              }
            >
              <Tool />
            </Suspense>
          </PdfLoadBoundary>
        </div>
        <PdfResults />
        <PdfWorkspaceFiles />
      </PdfWorkspaceProvider>
      <PdfWorkspaceSupport />
    </main>
  );
}
