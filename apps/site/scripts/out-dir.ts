// Where the static export is: out/ normally, out-test/ in a test build (which also has the pseudo-locale).
import { resolve } from "node:path";

export const outDir = (): string =>
  resolve(
    import.meta.dirname,
    process.env.NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD === "1" ? "../out-test" : "../out",
  );
