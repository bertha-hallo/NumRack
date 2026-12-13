const { Router } = require("express");
const { registerAiRoutes } = require("./routes");

function createAiRouter() {
  const router = Router();
  registerAiRoutes(router);
  return router;
}

module.exports = { createAiRouter };