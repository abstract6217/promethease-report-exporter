# promethease-report-exporter

Small Node.js scripts for exporting entries from a Promethease HTML report into plain text files.

The repo currently includes three separate exporters:

- `bad_repute_scrape.js`
- `good_repute_scrape.js`
- `no_repute_scrape.js`

Each script reads a local `promethease.html` report, extracts the embedded genotype data, filters by repute category, and writes a readable `.txt` file.

## Requirements

- Node.js
- A local Promethease report HTML file, such as `promethease.html`

No external npm packages are required.

## Files

- `bad_repute_scrape.js`: exports entries where `repute === "Bad"`
- `good_repute_scrape.js`: exports entries where `repute === "Good"`
- `no_repute_scrape.js`: exports entries where repute is not set

## Usage

Run the scripts from the repo directory:

```bash
node bad_repute_scrape.js promethease.html bad_repute.txt
node good_repute_scrape.js promethease.html good_repute.txt
node no_repute_scrape.js promethease.html no_repute.txt
```

You can also let each script use its default output name:

```bash
node bad_repute_scrape.js promethease.html
node good_repute_scrape.js promethease.html
node no_repute_scrape.js promethease.html
```

## Output

Each generated text file includes:

- a short header with source path and entry counts
- one formatted section per matching entry
- summary text, genes, conditions, ClinVar diseases, chromosome/position, genotype, and details when available

## Example

```bash
node good_repute_scrape.js promethease.html good_repute.txt
```

## Notes

- These scripts are built around the structure of Promethease HTML reports that embed compressed genotype data in JavaScript.
- They do not scrape the rendered browser view; they extract the report data directly from the HTML source.
