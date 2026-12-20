const element=id=>document.getElementById(id);
const streamStatus=element('stream-status');
const openStream=element('open-stream');
const browserFallback=element('browser-fallback');
const dialogueMode=element('dialogue-mode');
const message=element('message');
const voice=element('voice');
const send=element('send');
const chatStatus=element('chat-status');
const ledger=element('transcript');

function appendLine(speaker,text){
  const row=document.createElement('li');
  const label=document.createElement('strong');
  const line=document.createElement('p');
  label.textContent=speaker;
  line.textContent=text;
  row.append(label,line);
  ledger.append(row);
  while(ledger.children.length>24) ledger.firstElementChild.remove();
  ledger.scrollTop=ledger.scrollHeight;
}

try {
  const configResponse=await fetch('/unreal/api/config',{signal:AbortSignal.timeout(8000)});
  if(!configResponse.ok) throw new Error('Configuration unavailable');
  const {playerUrl,mode}=await configResponse.json();
  dialogueMode.textContent=mode==='preview'?'Preview replies · voice offline':'Live dialogue';
  send.disabled=false;
  if(playerUrl) {
    streamStatus.textContent='Unreal player available';
    openStream.hidden=false;
    openStream.addEventListener('click',()=>{
      const frame=document.createElement('iframe');
      frame.title='Unreal Pixel Streaming player';
      frame.allow='autoplay; fullscreen; gamepad';
      frame.allowFullscreen=true;
      frame.src=playerUrl;
      frame.referrerPolicy='no-referrer';
      element('stage').replaceChildren(frame);
    },{once:true});
  } else {
    streamStatus.textContent='Unreal stream offline';
    browserFallback.hidden=false;
  }
} catch {
  streamStatus.textContent='Couldn’t load the streaming preview';
  dialogueMode.textContent='Dialogue unavailable';
  browserFallback.hidden=false;
}

element('chat-form').addEventListener('submit',async event=>{
  event.preventDefault();
  const text=message.value.trim();
  if(!text||send.disabled) return;
  send.disabled=true;
  message.readOnly=true;
  voice.pause();
  voice.removeAttribute('src');
  voice.load();
  voice.hidden=true;
  chatStatus.textContent='Waiting for Kemi…';
  try {
    const reply=await fetch('/unreal/api/dialogue',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text}),
      signal:AbortSignal.timeout(25000),
    });
    const line=await reply.json();
    if(!reply.ok) throw new Error(line.error||'Dialogue unavailable');
    appendLine('Tare',text);
    appendLine('Kemi',line.text);
    message.value='';
    chatStatus.textContent=line.mode==='live'&&!line.audio?'Voice is unavailable for this reply.':'';
    if(line.audio) {
      voice.src='data:audio/mpeg;base64,'+line.audio;
      voice.hidden=false;
      voice.play().catch(()=>{});
    }
  } catch(error) {
    chatStatus.textContent=error.name==='TimeoutError'?'Kemi took too long to reply. Try sending again.':
      error instanceof TypeError||error instanceof SyntaxError?'Couldn’t reach Kemi. Try sending again.':error.message;
  } finally {
    message.readOnly=false;
    send.disabled=false;
  }
});
