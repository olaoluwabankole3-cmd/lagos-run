import sharp from 'sharp';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, textureCompress, weld } from '@gltf-transform/functions';

const [input, output]=process.argv.slice(2);
if (!input || !output) throw new Error('Provide input and output GLB paths.');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const document=await io.read(input);
document.setLogger(new Logger(Logger.Verbosity.ERROR));
await document.transform(
  weld(),
  dedup(),
  prune(),
  textureCompress({encoder:sharp,slots:/^(baseColorTexture|emissiveTexture)$/,targetFormat:'jpeg',resize:[1536,1536],quality:93}),
  textureCompress({encoder:sharp,slots:/^(normalTexture|metallicRoughnessTexture|occlusionTexture)$/,targetFormat:'png',resize:[1536,1536]}),
);
await io.write(output,document);
