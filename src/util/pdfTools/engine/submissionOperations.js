import {
  PDF_LIMITS,
  inputError,
  baseName,
  parseSizeBytes,
  validateFiles,
  validatePageCount,
} from "../pdfRuntime.js";
import { readPdfFile } from "../pdfFiles.js";
import {
  processPdf,
  startCompression,
  finishCompression,
} from "./pdfOperations.js";
import { identityPlan } from "../pdfSubmission.js";
import { validatePagePlan } from "../pdfPhase3.js";
const asFile = (entry) =>
  new File([entry.bytes], entry.name, { type: "application/pdf" });
export async function verifySubmission(
  files,
  inputs,
  expectedPages,
  limitBytes = null,
  progress = () => {},
) {
  if (!files.length || files.length > 1000)
    throw inputError("Preparation did not produce a valid set of files.");
  const parts = [];
  let actualPages = 0,
    totalBytes = 0;
  for (let i = 0; i < files.length; i++) {
    const entry = files[i],
      file =
        entry.useInputIndex !== undefined
          ? inputs[entry.useInputIndex]
          : asFile(entry),
      checked = await readPdfFile(file);
    if (checked.count !== entry.count)
      throw inputError(
        "A file's page count could not be verified. No download set was accepted; please retry.",
      );
    actualPages += checked.count;
    totalBytes += file.size;
    parts.push({
      name: file.name,
      pages: checked.count,
      bytes: file.size,
      withinLimit: limitBytes === null ? null : file.size <= limitBytes,
    });
    progress({
      stage: "Checking output file " + (i + 1) + " of " + files.length,
      percent: 90 + Math.round(((i + 1) / files.length) * 10),
    });
  }
  if (actualPages !== expectedPages)
    throw inputError(
      "The prepared files do not contain the expected page total. Please retry from your originals.",
    );
  if (totalBytes > PDF_LIMITS.resultBytes)
    throw inputError(
      "The combined result exceeds 50 MB. Prepare fewer pages or smaller files.",
    );
  return {
    expectedPages,
    actualPages,
    totalBytes,
    parts,
    limitBytes,
    pageCountsMatch: true,
    targetMet: limitBytes === null ? null : parts.every((p) => p.withinLimit),
    oversizedFiles: parts.filter((p) => p.withinLimit === false).length,
  };
}
export async function prepareSubmission(
  { files, options: c },
  progress = () => {},
) {
  validateFiles(files);
  progress({ stage: "Reading submission sources", percent: 1 });
  const sourceFileCount = Number(c.sourceFileCount || files.length);
  if (
    !Number.isInteger(sourceFileCount) ||
    sourceFileCount < 1 ||
    sourceFileCount > PDF_LIMITS.files
  )
    throw inputError("Choose up to 30 source PDFs.");
  const phase = (name, start, end) => (value) =>
    progress({
      stage: name + " · " + value.stage,
      percent: start + Math.round(((value.percent || 0) * (end - start)) / 100),
    });
  let current = files[0];
  if (files.length > 1) {
    const merged = await processPdf(
      "merge",
      { files, options: {} },
      phase("Combine", 2, 15),
    );
    current = asFile(merged.files[0]);
  }
  const source = await readPdfFile(current);
  validatePageCount(source.count);
  const plan =
      c.pages === null || c.pages === undefined
        ? null
        : validatePagePlan(c.pages, source.count),
    expectedPages = plan ? plan.length : source.count;
  const limitBytes = c.useLimit ? parseSizeBytes(c.size, c.unit) : null,
    actions = [];
  if (plan && !identityPlan(plan, source.count)) {
    const out = await processPdf(
      "organize",
      { files: [current], options: { pages: plan, blankPaper: c.blankPaper } },
      phase("Arrange", 15, 35),
    );
    current = asFile(out.files[0]);
    actions.push({ label: "Page arrangement", status: "Applied" });
  } else
    actions.push({
      label: "Page arrangement",
      status: "Source order retained",
    });
  if (c.numbering) {
    const out = await processPdf(
      "number",
      { files: [current], options: c.number },
      phase("Number", 35, 50),
    );
    current = asFile(out.files[0]);
    actions.push({ label: "Page numbering", status: "Applied" });
  } else actions.push({ label: "Page numbering", status: "Skipped" });
  if (c.optimize) {
    try {
      const session = await startCompression(
        {
          files: [current],
          options: {
            mode: "preserve",
            ack: false,
            useTarget: c.useLimit,
            size: c.size,
            unit: c.unit,
          },
        },
        phase("Optimize", 50, 70),
      );
      const result = await finishCompression(session);
      if (result.files[0].useInputIndex === undefined)
        current = asFile(result.files[0]);
      actions.push({
        label: "Text-preserving optimization",
        status:
          result.mode === "original"
            ? result.reason === "already-within-target"
              ? "Already within limit"
              : "Original retained; no smaller copy"
            : "Applied",
      });
    } catch {
      throw inputError(
        "Optimization could not finish. Retry, or turn off Optimize to prepare without compression. Your originals are unchanged.",
      );
    }
  } else
    actions.push({ label: "Text-preserving optimization", status: "Skipped" });
  let output;
  if (limitBytes !== null && current.size > limitBytes) {
    const split = await processPdf(
      "split",
      {
        files: [current],
        options: { mode: "size", size: c.size, unit: c.unit },
      },
      phase("Split", 70, 90),
    );
    output = split.files;
    actions.push({
      label: "Split to size limit",
      status: output.length + " file" + (output.length === 1 ? "" : "s"),
    });
  } else {
    const checked = await readPdfFile(current);
    output = [
      current === files[0] && files.length === 1
        ? {
            useInputIndex: 0,
            name: current.name,
            size: current.size,
            count: checked.count,
          }
        : {
            bytes: new Uint8Array(await current.arrayBuffer()),
            name: c.outputName || baseName(files[0].name) + "-submission.pdf",
            count: checked.count,
          },
    ];
    actions.push({
      label: "Split to size limit",
      status:
        limitBytes === null ? "No limit requested" : "Already within limit",
    });
  }
  const checks = await verifySubmission(
    output,
    files,
    expectedPages,
    limitBytes,
    progress,
  );
  return {
    files: output,
    ...(limitBytes === null ? {} : { targetMet: checks.targetMet }),
    submission: {
      ...checks,
      sourceFileCount,
      sourcePages: source.count,
      actions,
    },
  };
}
