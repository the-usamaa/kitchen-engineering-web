/**
 * Runs once when the server starts (not during `next build`). Node-only checks live in
 * instrumentation-node.ts so the Edge build of this file never sees Node modules.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { checkMediaDir } = await import("./instrumentation-node");
    await checkMediaDir();
  }
}
