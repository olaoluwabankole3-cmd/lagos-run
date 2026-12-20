export function createRideAudio() {
  let audio;
  let master;
  let tyres;
  let wind;
  let rumble;
  let previousImpact = 0;
  let muted = false;

  function start(context) {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!context && !AudioContext) return;
      audio = context ?? new AudioContext();
      master = audio.createGain();
      master.gain.value = muted ? 0 : .20;
      master.connect(audio.destination);
      const buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const texture = audio.createBufferSource();
      texture.buffer = buffer;
      texture.loop = true;
      function channel(frequency, resonance, type) {
        const filter = audio.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        filter.Q.value = resonance;
        const gain = audio.createGain();
        gain.gain.value = 0;
        texture.connect(filter).connect(gain).connect(master);
        return gain;
      }
      tyres = channel(340, .63, 'bandpass');
      wind = channel(870, .45, 'lowpass');
      rumble = channel(108, .65, 'lowpass');
      texture.start();
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function update(bike, active) {
    if (!tyres || !wind || !rumble) return;
    const now = audio.currentTime;
    const pace = active ? Math.min(1, bike.speed / 16.5) : 0;
    tyres.gain.setTargetAtTime(bike.grounded ? pace * .21 : 0, now, .07);
    wind.gain.setTargetAtTime(pace ** 1.65 * .14, now, .12);
    if (active && bike.impact > previousImpact + .12) {
      rumble.gain.cancelScheduledValues(now);
      rumble.gain.setTargetAtTime(bike.impact * .62, now, .008);
      rumble.gain.setTargetAtTime(0, now + .05, .045);
    }
    previousImpact = bike.impact;
  }

  function mute(value) {
    muted = value;
    if (master) master.gain.setTargetAtTime(value ? 0 : .20, audio.currentTime, .035);
  }

  return { start, update, mute };
}
