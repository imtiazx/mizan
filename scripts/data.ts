// Writes the datasets to public/data. Run it after changing a case: npm run data
import { mkdirSync, writeFileSync } from "node:fs";
import { files } from "./files.ts";

mkdirSync("public/data", { recursive: true });
for (const [name, text] of Object.entries(files())) {
  writeFileSync(`public/data/${name}`, text);
  console.log(`${name}: ${text.split("\n").length - 2} rows`);
}
