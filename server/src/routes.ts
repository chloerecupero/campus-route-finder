import { Request, Response } from "express";
import { ParamsDictionary } from "express-serve-static-core";
import { BUILDINGS, EDGES } from './campus';
import { shortestPath } from "./dijkstra";

// Require type checking of request body.
type SafeRequest = Request<ParamsDictionary, {}, Record<string, unknown>>;
type SafeResponse = Response;  // only writing, so no need to check

/** Returns a list of all known buildings. */
export const getBuildings = (_req: SafeRequest, res: SafeResponse): void => {
  res.json({buildings: BUILDINGS});
};


/** Returns shortest path between start and end points */
export const getShortestPath = (req: SafeRequest, res: SafeResponse): void => {
  const start = req.query.start;
  const end = req.query.end;

  if(typeof start !== 'string' || typeof end !== 'string'){
    res.status(400).send("Missing or invalid 'start' or 'end' parameters");
    return;
  }


  const startBuilding = BUILDINGS.find(b => b.shortName === start);
  const endBuilding = BUILDINGS.find(b => b.shortName === end);

  if(!startBuilding || !endBuilding){
    res.status(400).send("Invalid building name");
    return;
  }
  const path = shortestPath(startBuilding.location, endBuilding.location, EDGES);

  if (!path){
    res.status(404).send("No path found");
    return;
  }

  const walkingSpeedFeetPerMinute = 264;
  const estimatedTimeMinutes = path.dist / walkingSpeedFeetPerMinute;

  res.json({
    steps: path.steps,
    distance: path.dist,
    estimatedTimeMinutes,
  });
}

// Helper to return the (first) value of the parameter if any was given.
// (This is mildly annoying because the client can also give multiple values,
// in which case, express puts them into an array.)
const first = (param: unknown): string|undefined => {
  if (Array.isArray(param)) {
    return first(param[0]);
  } else if (typeof param === 'string') {
    return param;
  } else {
    return undefined;
  }
};
