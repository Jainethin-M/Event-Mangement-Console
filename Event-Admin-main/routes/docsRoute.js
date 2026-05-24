import express from "express";
import {
  getApiDocs,
  getOpenApiSpec,
  renderDocsPage,
  renderLandingPage,
  renderRoutesPage,
  renderSchemasPage,
} from "../docs/apiDocs.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.type("html").send(renderLandingPage());
});

router.get("/docs", (req, res) => {
  res.type("html").send(renderDocsPage());
});

router.get("/docs/routes", (req, res) => {
  res.type("html").send(renderRoutesPage());
});

router.get("/docs/schemas", (req, res) => {
  res.type("html").send(renderSchemasPage());
});

router.get("/docs/api.json", (req, res) => {
  res.json(getApiDocs());
});

router.get("/docs/openapi.json", (req, res) => {
  const origin = `${req.protocol}://${req.get("host")}`;
  res.json(getOpenApiSpec(origin));
});

export default router;
