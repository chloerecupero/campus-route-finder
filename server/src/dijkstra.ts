import { Location, Edge } from './campus';
import { newHeap } from './heap';


/**
 * A path from one location on the map to another by following along the given
 * steps in the order they appear in the array. Each edge must start at the
 * place where the previous edge ended. We also cache the total distance of the
 * edges in the path for faster access.
 */
export type Path =
    {start: Location, end: Location, steps: Array<Edge>, dist: number};

/**
 * Returns the shortest path from the given start to the given ending location
 * that can be made by following along the given edges. If no path exists, then
 * this will return undefined. (Note that all distances must be positive or else
 * shortestPath may not work!)
 */
export const shortestPath = (
    _start: Location, _end: Location, _edges: Array<Edge>): Path | undefined => {

  // TODO (Task 1 - The Full-Short Press): implement this
  const locationToString = (loc: Location) : string => `${loc.x},${loc.y}`;
  const adjacent = new Map<string, Edge[]>();
  
  for (const edge of _edges){
    const key = locationToString(edge.start);
    if (!adjacent.has(key)){
      adjacent.set(key, []);
    }
    const edgeList = adjacent.get(key);
    if (edgeList !== undefined){
      edgeList.push(edge);
    }
  }

  const finished = new Set<string>();
  const active = newHeap<Path>((a: Path, b: Path) => a.dist - b.dist);
  
  const initialPath: Path = {
    start: _start,
    end: _start,
    steps: [],
    dist: 0,
  };
  active.add(initialPath);

  // Inv: all paths in 'active' start at _start and 'finished' contains visited nodes
  while(!active.isEmpty()){
    const minPath = active.removeMin();

    if (locationToString(minPath.end) === locationToString(_end)){
      return minPath;
    }
    if (finished.has(locationToString(minPath.end))){
      continue;
    }
    finished.add(locationToString(minPath.end));

    const neighbors = adjacent.get(locationToString(minPath.end)) || [];
    for (const edge of neighbors){
      const neighborKey = locationToString(edge.end);
      if(!finished.has(neighborKey)){
        const newPath: Path = { 
          start: minPath.start, 
          end: edge.end, 
          steps: minPath.steps.concat(edge), 
          dist: minPath.dist + edge.dist, 
        };
        active.add(newPath);
      }
    }
  }
  return undefined;
};