let handler = null;
let loadError = null;

try {
  const mod = require("../dist/src/vercel");
  handler = mod.default || mod;
} catch (err) {
  loadError = err;
}

module.exports = async function vercelHandler(req, res) {
  if (loadError || typeof handler !== "function") {
    const message =
      loadError instanceof Error
        ? loadError.message
        : String(loadError || "Serverless handler failed to load");
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        success: false,
        error: {
          code: "API_MODULE_LOAD_FAILED",
          message,
        },
      })
    );
    return;
  }

  return handler(req, res);
};
