import assert from 'node:assert/strict';
import test from 'node:test';
import { repository } from '../src/db/repository.js';
import { calculateShortestRoute, RoutingError } from '../src/routing/dijkstra.js';

async function getCtx() {
  const [nodes, edges, floors, buildings] = await Promise.all([
    repository.getNavigationNodes(),
    repository.getNavigationEdges(),
    repository.getAllFloors(),
    repository.getBuildings(),
  ]);
  return { nodes, edges, floors, buildings };
}

test('Block A Main Access to Vice Chairman Office routes through Accounts Section', async () => {
  const ctx = await getCtx();
  const start = await repository.resolveLocation('ba-main-entrance');
  const dest = await repository.resolveLocation('room-ba-vc');
  assert.ok(start && dest);

  const route = calculateShortestRoute(start, dest, false, ctx);
  assert.ok(route.distance > 0);
  assert.ok(
    route.path.includes('ba-d-accounts'),
    'Must enter Accounts Section to reach Vice Chairman Office'
  );
  assert.equal(route.path[route.path.length - 1], 'ba-d-vc');
});

test('Silver Gate to AO Office routes via Placement & Exam corridor', async () => {
  const ctx = await getCtx();
  const start = await repository.resolveLocation('node-silver-gate');
  const dest = await repository.resolveLocation('room-ba-ao');
  assert.ok(start && dest);

  const route = calculateShortestRoute(start, dest, false, ctx);
  assert.ok(route.segments.some((s) => s.floor_id === null));
  assert.ok(route.segments.some((s) => s.floor_id === 'floor-a-0'));
});

test('Block B Waiting Hall to Block A First Floor uses Block B Stairs and respects accessibleOnly', async () => {
  const ctx = await getCtx();
  const start = await repository.resolveLocation('room-bb-waiting');
  const dest = await repository.resolveLocation('room-ba1-hall');
  assert.ok(start && dest);

  const route = calculateShortestRoute(start, dest, false, ctx);
  assert.ok(
    route.steps.some((s) => s.transitionType === 'stairs'),
    'Route to Block A First Floor should use Block B Stairs'
  );
  assert.ok(route.segments.some((s) => s.floor_id === 'floor-a-1'));

  assert.throws(
    () => calculateShortestRoute(start, dest, true, ctx),
    (err: unknown) => err instanceof RoutingError && err.code === 'NO_ROUTE_FOUND'
  );
});

test('Block B Stationary Shop to Block A Principal Office uses Right-Side Connector', async () => {
  const ctx = await getCtx();
  const start = await repository.resolveLocation('room-bb-stationary');
  const dest = await repository.resolveLocation('room-ba-principal');
  assert.ok(start && dest);

  const route = calculateShortestRoute(start, dest, false, ctx);
  assert.ok(route.segments.some((s) => s.floor_id === 'floor-b-0'));
  assert.ok(route.segments.some((s) => s.floor_id === 'floor-a-0'));
  assert.ok(route.estimatedTime >= 1);
});

test('searchLocations finds Labs 1 to 4 and Water Plant', async () => {
  const labs = await repository.searchLocations('Lab', 'lab');
  assert.equal(labs.length, 4);

  const water = await repository.searchLocations('Water Plant');
  assert.equal(water.length, 1);
  assert.equal(water[0].building_id, 'bldg-a');
});
