import sharp from 'sharp';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw new Error('Provide the source Blender GLB and destination paths.');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder':MeshoptDecoder,
  'meshopt.encoder':MeshoptEncoder,
});
const model=await io.read(source);
model.setLogger(new Logger(Logger.Verbosity.ERROR));
await model.transform(
  dedup(),
  weld(),
  prune(),
  textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:89,effort:5}),
  meshopt({encoder:MeshoptEncoder,level:'medium'}),
);
await io.write(destination,model);
