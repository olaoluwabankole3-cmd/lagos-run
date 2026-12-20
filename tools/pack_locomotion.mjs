import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

const [actorFile,bakedFile,output]=process.argv.slice(2);
if(!actorFile||!bakedFile||!output) throw new Error('Provide the actor, baked rig and destination GLB.');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder,
});
const actor=await io.read(actorFile), baked=await io.read(bakedFile);
const root=actor.getRoot();
const joints=new Map(root.listNodes().map(node=>[node.getName(),node]));
const names=process.argv.includes('--all')
  ? baked.getRoot().listAnimations().map(clip=>clip.getName())
  : process.argv.includes('--movement')?['Run','Sprint','Crouch','Sneak','Takeoff','Jump','Leap','Land','Roll','Prone','Crawl','GoProne']
  : process.argv.includes('--walk')?['Idle','Walk']
  : process.argv.includes('--low')?['Crouch','Sneak','Pivot']:['Walk','Run','Sprint','Jump','Land','Roll'];
const original=root.listAnimations().filter(clip=>names.includes(clip.getName()));
for(const clip of original) {
  const samplers=clip.listSamplers(), channels=clip.listChannels();
  clip.dispose();
  for(const channel of channels) channel.dispose();
  for(const sampler of samplers) {
    const input=sampler.getInput(),values=sampler.getOutput();
    sampler.dispose();
    if(input.listParents().length===1) input.dispose();
    if(values.listParents().length===1) values.dispose();
  }
}
const buffer=root.listBuffers()[0];
const copied=new Map();
function accessor(value) {
  if(!copied.has(value)) {
    copied.set(value,actor.createAccessor(value.getName())
      .setType(value.getType()).setArray(value.getArray().slice())
      .setNormalized(value.getNormalized()).setBuffer(buffer));
  }
  return copied.get(value);
}
for(const name of names) {
  const from=baked.getRoot().listAnimations().find(clip=>clip.getName()===name);
  if(!from) throw new Error('Missing baked clip '+name);
  // Blender exports the first sample at 1/fps. Start the loop at t=0
  // to keep the support foot moving at the same speed as the controller.
  if(process.argv.includes('--walk')||process.argv.includes('--movement')) {
    const inputs=new Set(from.listSamplers().map(s=>s.getInput()));
    const start=Math.min(...Array.from(inputs,a=>a.getArray()[0]));
    for(const input of inputs) {
      const times=input.getArray();
      for(let i=0;i<times.length;i++) times[i]-=start;
    }
  }
  const to=actor.createAnimation(name);
  for(const channel of from.listChannels()) {
    const jointName=channel.getTargetNode().getName();
    const joint=joints.get(jointName);
    if(!joint) throw new Error('Missing actor joint '+jointName);
    const original=channel.getSampler();
    const sampler=actor.createAnimationSampler()
      .setInput(accessor(original.getInput())).setOutput(accessor(original.getOutput()))
      .setInterpolation(original.getInterpolation());
    to.addSampler(sampler);
    to.addChannel(actor.createAnimationChannel()
      .setTargetNode(joint).setTargetPath(channel.getTargetPath()).setSampler(sampler));
  }
}
await io.write(output,actor);
console.log('Preserved the existing character mesh and vehicle clips in',output);
