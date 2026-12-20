import {InvokeCommand,LambdaClient} from '@aws-sdk/client-lambda';
import {invalidMessage,previewReply,validMessage} from './dialogue.mjs';

const configuredStream=process.env.PIXEL_STREAM_URL;
const streamUrl=configuredStream ? new URL(configuredStream) : null;
if(streamUrl&&(streamUrl.protocol!=='https:'||streamUrl.username||streamUrl.password)) {
  throw new Error('PIXEL_STREAM_URL must be an HTTPS player URL without embedded credentials');
}
const functionName=process.env.NPC_LAMBDA_NAME?.trim();
const lambda=functionName?new LambdaClient({maxAttempts:1}):null;
let activeDialogue=0;
const recent=[];
const baseHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(res,status,data)=>res.writeHead(status,{...baseHeaders,'Content-Type':'application/json'}).end(JSON.stringify(data));

export const unrealPageHeaders={
  ...baseHeaders,
  'Content-Security-Policy':[
    "default-src 'self'","object-src 'none'","base-uri 'none'","form-action 'self'",
    "img-src 'self'","media-src 'self' data:","frame-src "+(streamUrl?.origin??"'none'"),
  ].join('; '),
};

async function readMessage(req) {
  const chunks=[];
  let length=0;
  for await(const chunk of req.iterator({destroyOnReturn:false})) {
    length+=chunk.length;
    if(length<=4096) chunks.push(chunk);
    else {
      req.resume();
      return null;
    }
  }
  try { return JSON.parse(Buffer.concat(chunks).toString())?.message; }
  catch { return null; }
}

export async function serveUnrealApi(req,res,path) {
  if(path==='/unreal/api/config') {
    if(req.method!=='GET') return json(res,405,{error:'Use GET for the player configuration.'});
    return json(res,200,{playerUrl:streamUrl?.href??null,mode:lambda?'live':'preview'});
  }
  if(path!=='/unreal/api/dialogue') return json(res,404,{error:'Unknown preview endpoint.'});
  if(req.method!=='POST') return json(res,405,{error:'Use POST to talk to Kemi.'});
  if(['cross-site','same-site'].includes(req.headers['sec-fetch-site'])) return json(res,403,{error:'Open the Lagos Run preview to talk to Kemi.'});
  if(req.headers['content-type']?.split(';')[0]!=='application/json') return json(res,415,{error:'Send the dialogue as JSON.'});
  if(Number(req.headers['content-length'])>4096) return json(res,413,{error:invalidMessage});
  const message=await readMessage(req);
  if(!validMessage(message)) return json(res,400,{error:invalidMessage});
  if(!lambda) return json(res,200,{mode:'preview',text:previewReply(message),audio:null});

  const now=Date.now();
  while(recent.length&&now-recent[0]>=60000) recent.shift();
  if(activeDialogue>=2||recent.length>=20) return json(res,429,{error:'Kemi is busy. Give her a moment and try again.'});
  recent.push(now);
  activeDialogue++;
  try {
    const result=await lambda.send(new InvokeCommand({
      FunctionName:functionName,
      Payload:Buffer.from(JSON.stringify({npc:'kemi',message:message.trim()})),
    }),{abortSignal:AbortSignal.timeout(22000)});
    if(result.FunctionError||!result.Payload) throw new Error('Lambda failed');
    const line=JSON.parse(Buffer.from(result.Payload).toString());
    if(line.mode!=='live'||typeof line.text!=='string'||!line.text||line.text.length>480||
      (line.audio!==null&&(typeof line.audio!=='string'||line.audio.length>512000))) throw new Error('Unexpected Lambda response');
    return json(res,200,{mode:'live',text:line.text,audio:line.audio});
  } catch {
    return json(res,502,{error:'Kemi’s dialogue service is unavailable. Try again shortly.'});
  } finally {
    activeDialogue--;
  }
}
