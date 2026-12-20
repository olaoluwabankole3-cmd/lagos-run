import {PollyClient,SynthesizeSpeechCommand} from '@aws-sdk/client-polly';
import {GetSecretValueCommand,SecretsManagerClient} from '@aws-sdk/client-secrets-manager';
import {generateDialogue,invalidMessage,validMessage} from './dialogue.mjs';

const polly=new PollyClient({maxAttempts:1});
const secrets=new SecretsManagerClient({maxAttempts:1});
let cachedSecret;
async function openAIKey() {
  if(cachedSecret?.expires>Date.now()) return cachedSecret.key;
  const secret=await secrets.send(new GetSecretValueCommand({SecretId:process.env.OPENAI_SECRET_ID}),{abortSignal:AbortSignal.timeout(4000)});
  const key=secret.SecretString?.trim();
  if(!key) throw new Error('OpenAI secret is empty');
  cachedSecret={key,expires:Date.now()+300000};
  return key;
}
export async function handler(event) {
  if(event?.npc!=='kemi'||!validMessage(event.message)) throw new TypeError(invalidMessage);
  const {OPENAI_SECRET_ID,OPENAI_MODEL,POLLY_VOICE_ID,POLLY_ENGINE='neural'}=process.env;
  if(!OPENAI_SECRET_ID||!OPENAI_MODEL||!POLLY_VOICE_ID) throw new Error('Dialogue providers are unconfigured');
  return generateDialogue(event.message,{
    apiKey:await openAIKey(),
    model:OPENAI_MODEL,
    synthesize:async text=>{
      const result=await polly.send(new SynthesizeSpeechCommand({
        OutputFormat:'mp3',Text:text,Engine:POLLY_ENGINE,VoiceId:POLLY_VOICE_ID,
      }),{abortSignal:AbortSignal.timeout(5000)});
      return result.AudioStream?.transformToByteArray();
    },
  });
}
