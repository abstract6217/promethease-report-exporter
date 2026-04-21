#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

function usage() {
  console.error("Usage: node good_repute_scrape.js <input.html> [output.txt]");
  process.exit(1);
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtml(text) {
  return decodeHtmlEntities(String(text))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\r/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function safeList(value) {
  return Array.isArray(value) && value.length ? value.join(", ") : "N/A";
}

function parsePrometheaseHtml(html) {
  const pattern =
    /mygenos\.push\.apply\(mygenos,decompressString\('([^']+)'\)\);/g;
  const entries = [];
  let match;

  while ((match = pattern.exec(html)) !== null) {
    const compressed = Buffer.from(match[1], "base64");
    const json = zlib.inflateSync(compressed).toString("utf8");
    const chunk = JSON.parse(json);

    if (Array.isArray(chunk)) {
      entries.push(...chunk);
    }
  }

  return entries;
}

function formatEntry(entry, index) {
  const id = entry.title || `${entry.rsnum || "unknown"} ${entry.geno || ""}`.trim();
  const bodyParts = [entry.genosummary, entry.genobody, entry.rstext]
    .filter(Boolean)
    .map(stripHtml)
    .filter(Boolean);

  const lines = [
    `Entry ${index}`,
    `ID: ${id}`,
    `Repute: ${entry.repute || "N/A"}`,
    `Magnitude: ${entry.magnitude ?? "N/A"}`,
    `Summary: ${stripHtml(entry.genosummary || "N/A")}`,
    `Genes: ${safeList(entry.genes)}`,
    `Conditions: ${safeList(entry.cond)}`,
    `ClinVar diseases: ${safeList(entry.clinvar_diseases)}`,
    `Chromosome: ${entry.chrom || "N/A"}`,
    `Position: ${entry.pos ?? "N/A"}`,
    `Genotype: ${entry.geno || entry.was || "N/A"}`,
    `Publications: ${entry.numrefs ?? "N/A"}`,
    `Frequency: ${entry.freq ?? "N/A"}`,
    `GMAF: ${entry.gmaf ?? "N/A"}`,
    ""
  ];

  if (bodyParts.length) {
    lines.push("Details:");
    lines.push(bodyParts.join("\n\n"));
    lines.push("");
  }

  lines.push("-".repeat(80));
  return lines.join("\n");
}

function main() {
  const inputPath = process.argv[2];
  const outputPath =
    process.argv[3] || path.join(process.cwd(), "good_repute.txt");

  if (!inputPath) {
    usage();
  }

  const html = fs.readFileSync(inputPath, "utf8");
  const allEntries = parsePrometheaseHtml(html);
  const filteredEntries = allEntries
    .filter((entry) => entry && entry.repute === "Good")
    .sort((a, b) => (b.magnitude ?? -Infinity) - (a.magnitude ?? -Infinity));

  const header = [
    `Source: ${path.resolve(inputPath)}`,
    `Total entries: ${allEntries.length}`,
    `Good repute entries: ${filteredEntries.length}`,
    ""
  ].join("\n");

  const body = filteredEntries.map((entry, index) => formatEntry(entry, index + 1)).join("\n");
  fs.writeFileSync(outputPath, `${header}${body}\n`, "utf8");

  console.log(`Wrote ${filteredEntries.length} good repute entries to ${outputPath}`);
}

main();
