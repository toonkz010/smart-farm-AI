"use strict";

const ee = require("@google/earthengine");
const { cert, getApps, initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

let earthEngineReady;

function jsonEnvironment(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return JSON.parse(value);
}

function firebaseAdmin() {
  if (!getApps().length) {
    initializeApp({ credential: cert(jsonEnvironment("FIREBASE_ADMIN_SERVICE_ACCOUNT")) });
  }
  return getAuth();
}

function initializeEarthEngine() {
  if (earthEngineReady) return earthEngineReady;
  earthEngineReady = new Promise((resolve, reject) => {
    ee.data.authenticateViaPrivateKey(
      jsonEnvironment("EARTH_ENGINE_SERVICE_ACCOUNT"),
      () => ee.initialize(null, null, resolve, reject, null, process.env.EARTH_ENGINE_PROJECT),
      reject,
    );
  }).catch((error) => {
    earthEngineReady = null;
    throw error;
  });
  return earthEngineReady;
}

function evaluate(object) {
  return new Promise((resolve, reject) => object.evaluate((value, error) => {
    if (error) reject(new Error(error.message || String(error)));
    else resolve(value);
  }));
}

function getMapId(image, visParams) {
  return new Promise((resolve, reject) => image.getMap(visParams, (mapObj, error) => {
    if (error) reject(new Error(error.message || String(error)));
    else resolve(mapObj);
  }));
}

function coordinate(value, min, max) {
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : null;
}

function maskSentinel2(image) {
  const scl = image.select("SCL");
  return image.updateMask(
    scl.neq(3).and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10)).and(scl.neq(11))
  );
}

async function surfaceSummary(latitude, longitude) {
  const point = ee.Geometry.Point([longitude, latitude]);
  const start = ee.Date(Date.now()).advance(-120, "day");
  const sentinelCollection = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
    .filterBounds(point).filterDate(start, ee.Date(Date.now()))
    .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 45)).map(maskSentinel2)
    .sort("system:time_start", false);
  if (!(await evaluate(sentinelCollection.size()))) throw new Error("NO_SENTINEL_IMAGE");

  const sentinel = ee.Image(sentinelCollection.first());
  const ndvi = sentinel.normalizedDifference(["B8", "B4"]).rename("ndvi");
  const ndviMean = ndvi.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: point.buffer(40),
    scale: 10,
    maxPixels: 1e7,
    bestEffort: true,
  }).get("ndvi");

  const landsatCollection = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
    .merge(ee.ImageCollection("LANDSAT/LC09/C02/T1_L2"))
    .filterBounds(point).filterDate(start, ee.Date(Date.now()))
    .filter(ee.Filter.lt("CLOUD_COVER", 45)).sort("system:time_start", false);
  const landsatAvailable = await evaluate(landsatCollection.size());
  let landSurfaceTemperature = null;
  if (landsatAvailable) {
    landSurfaceTemperature = ee.Image(landsatCollection.first()).select("ST_B10")
      .multiply(0.00341802).add(149.0).subtract(273.15).rename("lst")
      .reduceRegion({
        reducer: ee.Reducer.mean(),
        geometry: point.buffer(60),
        scale: 30,
        maxPixels: 1e7,
        bestEffort: true,
      }).get("lst");
  }
  const result = await evaluate(ee.Dictionary({
    ndvi: ndviMean,
    landSurfaceTemperature,
    observedAt: ee.Date(sentinel.get("system:time_start")).format("YYYY-MM-dd"),
  }));
  return {
    ndvi: result.ndvi ?? null,
    landSurfaceTemperature: result.landSurfaceTemperature ?? null,
    soilMoisture: null,
    observedAt: result.observedAt,
    source: "Sentinel-2 SR Harmonized / Landsat 8-9 L2",
  };
}

function validateDateRange(startDate, endDate, maxDays = 90) {
  const isoRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoRe.test(String(startDate || "")) || !isoRe.test(String(endDate || ""))) {
    throw new Error("INVALID_DATE_RANGE");
  }
  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
    throw new Error("INVALID_DATE_RANGE");
  }
  const diffDays = (endMs - startMs) / 86400000;
  if (diffDays > maxDays) throw new Error("INVALID_DATE_RANGE");
  return { startDate, endDate };
}

function validateBoundary(boundaryPoints) {
  if (!Array.isArray(boundaryPoints) || boundaryPoints.length < 3 || boundaryPoints.length > 200) {
    throw new Error("INVALID_BOUNDARY");
  }
  const ring = [];
  for (const pt of boundaryPoints) {
    const lat = coordinate(pt?.lat, -90, 90);
    const lng = coordinate(pt?.lng, -180, 180);
    if (lat === null || lng === null) throw new Error("INVALID_BOUNDARY_COORDINATE");
    ring.push([lng, lat]);
  }
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push([first[0], first[1]]);
  return ring;
}

async function ndviMapSummary(boundaryPoints, startDate, endDate) {
  const ring = validateBoundary(boundaryPoints);
  validateDateRange(startDate, endDate);

  const polygon = ee.Geometry.Polygon([ring]);
  const endExclusive = ee.Date(endDate).advance(1, "day");
  const collection = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
    .filterBounds(polygon)
    .filterDate(ee.Date(startDate), endExclusive)
    .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 45))
    .map(maskSentinel2)
    .sort("system:time_start", false);

  const imageCandidates = await evaluate(collection.size());
  if (!imageCandidates) throw new Error("NO_CLEAR_SENTINEL_IMAGE");

  const latest = ee.Image(collection.first());
  const ndvi = latest.normalizedDifference(["B8", "B4"]).rename("ndvi").clip(polygon);

  const visParams = {
    min: 0.2,
    max: 0.95,
    palette: ["d73027", "fc8d59", "fee08b", "a6d96a", "1a9850", "006837"],
  };
  const mapObj = await getMapId(ndvi, visParams);
  const tileUrl = mapObj && (mapObj.urlFormat || (mapObj.mapid ? `https://earthengine.googleapis.com/v1/${mapObj.mapid}/tiles/{z}/{x}/{y}` : null));
  if (!tileUrl) throw new Error("EE_MAP_CREATE_FAILED");

  const validMask = ndvi.mask().rename("valid");
  const totalPixelsImg = ee.Image.constant(1).clip(polygon).rename("total");
  const lowImg = ndvi.lt(0.4).selfMask().rename("low");
  const medImg = ndvi.gte(0.4).and(ndvi.lt(0.6)).selfMask().rename("medium");
  const highImg = ndvi.gte(0.6).and(ndvi.lt(0.75)).selfMask().rename("high");
  const veryHighImg = ndvi.gte(0.75).selfMask().rename("veryHigh");

  const statsStack = ee.Image.cat([
    ndvi,
    validMask.selfMask(),
    totalPixelsImg,
    lowImg,
    medImg,
    highImg,
    veryHighImg,
  ]);

  const reduced = statsStack.reduceRegion({
    reducer: ee.Reducer.mean().combine({ reducer2: ee.Reducer.count(), sharedInputs: true }),
    geometry: polygon,
    scale: 10,
    maxPixels: 1e7,
    bestEffort: true,
  });

  const payload = await evaluate(ee.Dictionary({
    observedAt: ee.Date(latest.get("system:time_start")).format("YYYY-MM-dd"),
    reduced,
  }));

  const r = payload.reduced || {};
  const validCount = Number(r.valid_count) || 0;
  const totalCount = Number(r.total_count) || 0;
  const pct = (count) => (validCount > 0 ? Math.round((Number(count || 0) / validCount) * 1000) / 10 : null);

  return {
    tileUrl,
    observedAt: payload.observedAt || null,
    imageCandidates: Number(imageCandidates) || 0,
    stats: {
      meanNdvi: r.ndvi_mean ?? null,
      validPercent: totalCount > 0 ? Math.round((validCount / totalCount) * 1000) / 10 : null,
      classPercent: validCount > 0 ? {
        low: pct(r.low_count),
        medium: pct(r.medium_count),
        high: pct(r.high_count),
        veryHigh: pct(r.veryHigh_count),
      } : null,
    },
    source: "Sentinel-2 SR Harmonized",
  };
}

async function ndviSeriesSummary(body) {
  const { startDate, endDate } = validateDateRange(body.startDate, body.endDate, 180);
  let geometry = null;
  if (Array.isArray(body.boundaryPoints) && body.boundaryPoints.length >= 3) {
    geometry = ee.Geometry.Polygon([validateBoundary(body.boundaryPoints)]);
  } else {
    const lat = coordinate(body.latitude, -90, 90);
    const lng = coordinate(body.longitude, -180, 180);
    if (lat === null || lng === null) throw new Error("INVALID_COORDINATES");
    geometry = ee.Geometry.Point([lng, lat]).buffer(40);
  }

  const endExclusive = ee.Date(endDate).advance(1, "day");
  const collection = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
    .filterBounds(geometry)
    .filterDate(ee.Date(startDate), endExclusive)
    .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 55))
    .map(maskSentinel2)
    .sort("system:time_start", true)
    .limit(45);

  const count = await evaluate(collection.size());
  if (!count) throw new Error("NO_CLEAR_SENTINEL_IMAGE");

  const features = collection.map((img) => {
    const ndvi = img.normalizedDifference(["B8", "B4"]).rename("ndvi");
    const reduced = ndvi.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry,
      scale: 10,
      maxPixels: 1e7,
      bestEffort: true,
    });
    return ee.Feature(null, {
      date: ee.Date(img.get("system:time_start")).format("YYYY-MM-dd"),
      ndvi: reduced.get("ndvi"),
    });
  });

  const fc = await evaluate(features);
  const byDate = new Map();
  for (const feat of fc?.features || []) {
    const d = feat?.properties?.date;
    const val = feat?.properties?.ndvi;
    if (!d || val === null || val === undefined || !Number.isFinite(Number(val))) continue;
    const num = Number(val);
    if (num < -0.2 || num > 1.0) continue;
    const prev = byDate.get(d) || [];
    prev.push(num);
    byDate.set(d, prev);
  }

  const series = Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, vals]) => ({
      date,
      ndvi: Math.round((vals.reduce((s, x) => s + x, 0) / vals.length) * 1000) / 1000,
    }));

  if (!series.length) throw new Error("NO_CLEAR_SENTINEL_IMAGE");

  return {
    series,
    source: "Sentinel-2 SR Harmonized",
  };
}

function parseBody(request) {
  if (!request.body) return {};
  if (typeof request.body === "object") return request.body;
  try {
    return JSON.parse(String(request.body));
  } catch {
    return {};
  }
}

function setCors(request, response) {
  const origin = request.headers.origin;
  const allowed = String(process.env.ALLOWED_ORIGIN || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (origin && (allowed.includes("*") || allowed.includes(origin))) {
    response.setHeader("Access-Control-Allow-Origin", origin);
  }
  response.setHeader("Vary", "Origin");
  response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

const CLIENT_ERROR_STATUS = {
  UNAUTHENTICATED: 401,
  INVALID_COORDINATES: 400,
  INVALID_DATE_RANGE: 400,
  INVALID_BOUNDARY: 400,
  INVALID_BOUNDARY_COORDINATE: 400,
  NO_SENTINEL_IMAGE: 404,
  NO_CLEAR_SENTINEL_IMAGE: 404,
  EE_MAP_CREATE_FAILED: 502,
};

module.exports = async (request, response) => {
  setCors(request, response);
  if (request.method === "OPTIONS") return response.status(204).end();
  if (request.method !== "GET" && request.method !== "POST") {
    return response.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  try {
    const body = request.method === "POST" ? parseBody(request) : {};
    const authorization = request.headers.authorization || "";
    const bearerToken = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    const idToken = bearerToken || (typeof body.idToken === "string" ? body.idToken.trim() : "");
    if (!idToken) return response.status(401).json({ error: "UNAUTHENTICATED" });

    try {
      await firebaseAdmin().verifyIdToken(idToken);
    } catch {
      return response.status(401).json({ error: "UNAUTHENTICATED" });
    }

    await initializeEarthEngine();

    if (request.method === "POST" && body.action === "ndviMap") {
      response.setHeader("Cache-Control", "no-store");
      return response.status(200).json(await ndviMapSummary(body.boundaryPoints, body.startDate, body.endDate));
    }

    if (request.method === "POST" && body.action === "ndviSeries") {
      response.setHeader("Cache-Control", "private, max-age=10800");
      return response.status(200).json(await ndviSeriesSummary(body));
    }

    const latRaw = request.method === "POST" ? body.latitude : request.query.latitude;
    const lngRaw = request.method === "POST" ? body.longitude : request.query.longitude;
    const latitude = coordinate(latRaw, -90, 90);
    const longitude = coordinate(lngRaw, -180, 180);
    if (latitude === null || longitude === null) {
      return response.status(400).json({ error: "INVALID_COORDINATES" });
    }

    response.setHeader("Cache-Control", "private, max-age=21600");
    return response.status(200).json(await surfaceSummary(latitude, longitude));
  } catch (error) {
    const message = error?.message || String(error);
    console.error("satellite-surface failed", message);
    const code = message === "NO_SENTINEL_IMAGE" ? "NO_CLEAR_SENTINEL_IMAGE" : message;
    if (CLIENT_ERROR_STATUS[code]) {
      return response.status(CLIENT_ERROR_STATUS[code]).json({ error: code });
    }
    return response.status(500).json({ error: "SATELLITE_LOOKUP_FAILED" });
  }
};
