import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw new Error('Provide the exported scenery GLB and destination.');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder,
});
const scenery = await io.read(source);
scenery.setLogger(new Logger(Logger.Verbosity.ERROR));
await scenery.transform(dedup(), flatten(), join(), weld(), prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(destination, scenery);
