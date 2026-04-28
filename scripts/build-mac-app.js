const fs = require("fs");
const path = require("path");
const { packager } = require("@electron/packager");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "dist");

async function main() {
  fs.rmSync(outDir, { recursive: true, force: true });

  const appPaths = await packager({
    dir: root,
    out: outDir,
    name: "摸鱼指挥中心",
    platform: "darwin",
    arch: process.arch === "arm64" ? "arm64" : "x64",
    overwrite: true,
    appBundleId: "com.vitordai.moyu-pet",
    appCategoryType: "public.app-category.productivity",
    prune: true,
    ignore: [
      /^\/dist($|\/)/,
      /^\/\.git($|\/)/
    ]
  });

  console.log(`Built ${appPaths[0]}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
