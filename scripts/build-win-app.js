const fs = require("fs");
const path = require("path");
const { packager } = require("@electron/packager");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "dist");

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  const appPaths = await packager({
    dir: root,
    out: outDir,
    name: "摸鱼指挥中心",
    platform: "win32",
    arch: "x64",
    overwrite: true,
    prune: true,
    ignore: [/^\/dist($|\/)/, /^\/\.git($|\/)/]
  });

  console.log(`Built ${appPaths[0]}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
