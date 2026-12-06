"use strict";

/* Re-export of the gated view model so the CLI path stays next to the data.
   The implementation lives in the hub file the tests and the page both load. */
module.exports = require("../../hosted/server/private/devops-model.js");
