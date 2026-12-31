"use strict";
(() => {
  const IDENTITY = Object.freeze({ product:"JARVIS CORE 8.0", descriptor:"ADVANCED INTELLIGENCE SYSTEM", creator:"Jafar Muhammad Lawal", creationDate:"31 December 2026", address:"Sir" });
  const output=document.getElementById("response-output");
  const commandInput=document.getElementById("command-input");
  const coreState=document.getElementById("core-state");
  const wakeToggle=document.getElementById("wake-toggle");
  const stopSpeakingButton=document.getElementById("stop-speaking");
  const voiceStatus=document.getElementById("voice-status");
  let wakeEnabled=false;
  let isSpeaking=false;

  function setVoiceState(state) { voiceStatus.textContent=state; }
  function speakResponse(text) {
    if (window.AndroidVoice && wakeEnabled) window.AndroidVoice.speak(text);
  }
  function respondToCommand(commandOverride) {
    const command=(commandOverride || commandInput.value).trim();
    if (!command) { output.textContent="Please enter a command, Sir."; return; }
    commandInput.value=command;
    const normalised=command.toLowerCase();
    let answer;
    if (/^(hello|hi|hey)( jarvis)?[!. ]*$/.test(normalised)) answer="Good day, Sir. JARVIS CORE 8.0 is standing by. The secure intelligence gateway is not connected yet.";
    else if (normalised.includes("who created you") || normalised.includes("your creator")) answer="I was created by Jafar Muhammad Lawal, Sir.";
    else if (normalised.includes("what are you") || normalised.includes("your name")) answer="I am JARVIS CORE 8.0, the Advanced Intelligence System, Sir.";
    else if (normalised.includes("stand by") || normalised.includes("standby")) answer="Certainly, Sir. Returning to standby.";
    else answer="Command received, Sir. The secure AI gateway is not connected yet, so I cannot execute or answer this command.";
    output.textContent=answer;
    coreState.textContent="RESPONDING TO SIR";
    speakResponse(answer);
    if (!wakeEnabled) coreState.textContent="COMMAND RECEIVED";
  }
  document.getElementById("send-command").addEventListener("click",()=>respondToCommand());
  commandInput.addEventListener("keydown",event=>{if(event.key==="Enter")respondToCommand();});
  wakeToggle.addEventListener("click",()=>{
    if (!window.AndroidVoice) { setVoiceState("NATIVE ANDROID VOICE REQUIRED"); output.textContent="Wake phrase listening is available in the installed Android app, Sir."; return; }
    if (wakeEnabled) {
      wakeEnabled=false; window.AndroidVoice.stopWakeListener();
      wakeToggle.textContent="ENABLE WAKE PHRASE"; wakeToggle.setAttribute("aria-pressed","false");
      setVoiceState("VOICE DISABLED"); coreState.textContent="STANDBY";
    } else {
      wakeEnabled=true; window.AndroidVoice.startWakeListener();
      wakeToggle.textContent="DISABLE WAKE PHRASE"; wakeToggle.setAttribute("aria-pressed","true");
      setVoiceState("STARTING MICROPHONE…"); coreState.textContent="VOICE SYSTEM STARTING";
    }
  });
  stopSpeakingButton.addEventListener("click",()=>{
    if(window.AndroidVoice) window.AndroidVoice.stopSpeaking();
    isSpeaking=false; stopSpeakingButton.disabled=true;
    setVoiceState(wakeEnabled?"INTERRUPTED — LISTENING, SIR":"VOICE DISABLED");
  });
  document.querySelectorAll(".nav-button").forEach(button=>{
    button.addEventListener("click",()=>{
      document.querySelectorAll(".nav-button").forEach(item=>item.classList.remove("active"));
      button.classList.add("active");
      const panel=button.dataset.panel;
      if(panel==="intelligence"){coreState.textContent="FOUNDATION INITIALISED";output.textContent="JARVIS CORE 8.0 interface is ready, Sir. The secure AI gateway is not connected yet.";}
      else {coreState.textContent=panel.toUpperCase()+" MODULE";output.textContent=panel.toUpperCase()+" is reserved for a later development stage, Sir. It is not active yet.";}
    });
  });
  window.JARVIS_NATIVE={
    onVoiceState(state){setVoiceState(state);},
    onListening(active){if(active && wakeEnabled && !isSpeaking) setVoiceState("LISTENING FOR WAKE PHRASE");},
    onWakePhrase(){coreState.textContent="AWAKE — LISTENING";output.textContent="Yes, Sir?";setVoiceState("AWAKE — SPEAK YOUR COMMAND");},
    onCommandRecognized(text){commandInput.value=text;respondToCommand(text);},
    onSpeaking(active){isSpeaking=active;stopSpeakingButton.disabled=!active;coreState.textContent=active?"SPEAKING":"LISTENING";},
    onVoiceError(message){output.textContent=message;setVoiceState("VOICE ERROR");}
  };
  window.JARVIS_IDENTITY=IDENTITY;
  output.textContent="Interface initialised, Sir. Secure AI gateway is not connected yet.";
})();