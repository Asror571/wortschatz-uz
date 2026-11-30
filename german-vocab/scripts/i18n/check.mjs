import { readFileSync } from "node:fs";
const root = new URL("../../", import.meta.url);
function flatten(value, prefix = "") {
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, v]) =>
      typeof v === "string"
        ? [[prefix + key, v]]
        : Object.entries(flatten(v, prefix + key + ".")),
    ),
  );
}
let count = 0;
for (const folder of ["messages", "mobile/src/data"]) {
  const source = flatten(
    JSON.parse(readFileSync(new URL(folder + "/uz.json", root), "utf8")),
  );
  for (const locale of ["en", "ru"]) {
    const target = flatten(
      JSON.parse(
        readFileSync(new URL(folder + "/" + locale + ".json", root), "utf8"),
      ),
    );
    if (
      JSON.stringify(Object.keys(source).sort()) !==
      JSON.stringify(Object.keys(target).sort())
    )
      throw new Error(`${folder}/${locale}: keys differ`);
    for (const [key, value] of Object.entries(source)) {
      if (!target[key].trim()) throw new Error(`${locale}:${key}: empty`);
      if (
        JSON.stringify(
          [...value.matchAll(/\{[^{}]+\}/g)].map((x) => x[0]).sort(),
        ) !==
        JSON.stringify(
          [...target[key].matchAll(/\{[^{}]+\}/g)].map((x) => x[0]).sort(),
        )
      )
        throw new Error(`${locale}:${key}: placeholders differ`);
      if (/ZXQ[PME]\d+QXZ/.test(target[key]))
        throw new Error(`${locale}:${key}: translation marker leaked`);
      count++;
    }
  }
}
process.stdout.write(
  `Locale parity and placeholders: ${count} checks passed\n`,
);
