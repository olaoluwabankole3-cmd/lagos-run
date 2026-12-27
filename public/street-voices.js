import {streetLine} from './neighbours.mjs';
// Start and duration in seconds within the shared mono speech bank.
const clips={
  "Iya Bola": {
    "Cold water dey here!": [0.0, 1.7583],
    "Ten naira. Here you go.": [1.8833, 1.985],
    "Straight from the ice. Ten naira.": [3.9933, 2.553],
    "Ten naira. Safe journey, o.": [6.6713, 2.3251],
    "Ice cold water! ₦10!": [9.1214, 2.6294],
    "For you, ten naira.": [11.8758, 1.7143]
  },
  "Nneka": {
    "Aunty, one cold water please.": [13.7152, 2.6081],
    "Aunty, how much for this one?": [16.4483, 2.2563],
    "Ah, I left my umbrella at home!": [18.8295, 2.7782],
    "Driver! Take am easy!": [21.7327, 2.3313]
  },
  "Taiwo": {
    "Is this one cold?": [24.189, 1.2863]
  },
  "Ebi": {
    "One bottle, abeg.": [25.6003, 1.9736]
  },
  "Obi": {
    "Since morning! Let’s take the ferry.": [27.6989, 2.8293],
    "Then why are we still here?": [30.6532, 1.8933],
    "That yellow bus is going to CMS.": [32.6716, 2.2445],
    "Everybody okay?": [35.0411, 1.1112],
    "Driver! Take am easy!": [36.2773, 1.9129],
    "This rain is getting heavy.": [38.3152, 1.7969],
    "Kemi, I rang you twice. You didn’t pick up.": [40.2371, 3.1216],
    "Kemi, I should’ve waited. I’m sorry.": [43.4838, 2.7528],
    "I will. We’ll go together today.": [46.3616, 2.0003],
    "All three. Nobody’s getting left behind!": [48.4869, 2.645]
  },
  "Kemi": {
    "Obi, you left me at the jetty yesterday.": [51.2569, 2.6986],
    "You could have waited five minutes.": [54.0805, 2.2736],
    "I was stranded, Obi. Just wait next time.": [56.4791, 3.3889],
    "Obi, have you got the tickets?": [59.993, 1.7343],
    "Have you seen the traffic on Broad Street?": [61.8523, 2.6143],
    "She said come before the lunch rush.": [64.5916, 2.5448],
    "Ask the conductor before you enter.": [67.2614, 2.3162]
  },
  "Funmi": {
    "Easy, both of you. Her phone was dead.": [69.7026, 3.2079],
    "Wait for me, I need to call my sister.": [73.0355, 2.4295],
    "Did Sade save us any plantain?": [75.59, 2.0974],
    "Good. We can still catch the next ferry.": [77.8124, 2.3646],
    "Now that’s more like it.": [80.302, 1.8724],
    "How much is it today?": [82.2994, 1.2605]
  }
};
export const voiceCue=(p,text=streetLine(p))=>clips[p.name]?.[text];
