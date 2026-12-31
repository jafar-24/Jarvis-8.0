"use strict";
(() => {
  const IDENTITY = Object.freeze({
    product: "JARVIS CORE 8.0",
    descriptor: "ADVANCED INTELLIGENCE SYSTEM",
    creator: "Jafar Muhammad Lawal",
    creationDate: "31 December 2026",
    address: "Sir"
  });

  // Phrase library: aliases are intentionally original and mapped to clear actions.
  const PHRASES = Object.freeze({
    wake: ["Hey, JARVIS", "Wake up, JARVIS", "Look alive, JARVIS", "JARVIS, are you there?", "JARVIS, online", "Rise and shine, JARVIS", "Good morning, JARVIS", "Are you awake, JARVIS?", "Come online, JARVIS", "JARVIS, I need you"],
    standby: ["Stand by, JARVIS", "Go to standby", "Return to standby", "Enter sleep mode", "Go quiet, JARVIS", "Wait for my command", "Hold position", "Remain on standby"],
    acknowledge: ["Yes, Sir?", "At your service, Sir", "Right away, Sir", "Certainly, Sir", "I'm listening, Sir", "What can I do for you, Sir?", "At once, Sir", "As you wish, Sir"],
    interrupt: ["Enough, JARVIS", "Stop talking", "Silence, JARVIS", "That's enough", "Cut it out", "JARVIS, stop", "Be quiet", "Hold your response"],
    conversation: ["Continue, JARVIS", "Go ahead", "Explain further", "Repeat that", "Speak up", "Cancel that", "Never mind", "What's next, JARVIS?"],
    shutdown: ["Goodnight, JARVIS", "Power down", "Shut down voice mode", "That's all for now", "Until next time", "Disconnect voice mode"],
    special: ["JARVIS, status report", "Give me an update", "What's the situation?", "Report, JARVIS", "Are we operational?", "Systems check", "JARVIS, take over"]
  });

  const output = document.getElementById("response-output");
  const commandInput = document.getElementById("command-input");
  const coreState = document.getElementById("core-state");
  const wakeToggle = document.getElementById("wake-toggle");
  const stopSpeakingButton = document.getElementById("stop-speaking");
  const voiceStatus = document.getElementById("voice-status");
  const micControl = document.getElementById("mic-control");
  const voiceHeadline = document.getElementById("voice-headline");
  const standbyLabel = document.getElementById("standby-label");
  const voiceMiniCheck = document.getElementById("voice-mini-check");
  const voiceMiniLabels = document.querySelectorAll("#voice-mini");
  let wakeEnabled = false;
  let isSpeaking = false;
  let lastAnswer = "";
  let pendingVoiceAction = "";

  const normalise = value => String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  function setVoiceState(state) { voiceStatus.textContent = state; }

  function speakResponse(text) {
    if (window.AndroidVoice && wakeEnabled) window.AndroidVoice.speak(text);
  }

  function returnToStandby() {
    if (window.AndroidVoice && wakeEnabled) window.AndroidVoice.returnToStandby();
    coreState.textContent = "STANDBY — AWAITING WAKE PHRASE";
    setVoiceState(wakeEnabled ? "STANDBY — SAY LOOK ALIVE, JARVIS" : "VOICE DISABLED");
    if (voiceHeadline) voiceHeadline.textContent = "CORE STANDBY";
    if (standbyLabel) standbyLabel.textContent = "STANDBY";
    if (micControl) micControl.setAttribute("aria-pressed", "false");
    if (voiceMiniCheck) voiceMiniCheck.textContent = "● VOICE DISABLED";
    voiceMiniLabels.forEach(node => node.textContent = "VOICE: STANDBY");
  }

  function disableVoice() {
    if (window.AndroidVoice) window.AndroidVoice.stopWakeListener();
    wakeEnabled = false;
    wakeToggle.textContent = "ENABLE WAKE PHRASE";
    wakeToggle.setAttribute("aria-pressed", "false");
    coreState.textContent = "VOICE SYSTEM OFFLINE";
    setVoiceState("VOICE DISABLED");
  }

  function respondToCommand(commandOverride) {
    const command = (commandOverride || commandInput.value).trim();
    if (!command) {
      output.textContent = "Please give me a command, Sir.";
      return;
    }

    commandInput.value = command;
    const c = normalise(command);
    let answer = "";
    let action = "speak";

    if (/^(enough|stop talking|silence jarvis|thats enough|cut it out|jarvis stop|be quiet|hold your response)$/.test(c)) {
      answer = "Understood, Sir. I will stop speaking.";
      action = "interrupt";
    } else if (/^(stand by jarvis|go to standby|return to standby|enter sleep mode|go quiet jarvis|wait for my command|hold position|remain on standby|standby)$/.test(c)) {
      answer = "Certainly, Sir. Returning to standby. Say 'Look alive, JARVIS' when you need me.";
      action = "standby";
    } else if (/^(goodnight jarvis|power down|shut down voice mode|thats all for now|until next time|disconnect voice mode)$/.test(c)) {
      answer = "Goodnight, Sir. Voice systems are shutting down.";
      action = "shutdown";
    } else if (/^(continue jarvis|go ahead)$/.test(c)) {
      answer = lastAnswer || "Certainly, Sir. I am ready to continue.";
    } else if (c === "explain further") {
      answer = "Certainly, Sir. Please specify which part you would like me to explain.";
    } else if (c === "repeat that") {
      answer = lastAnswer || "There is nothing to repeat yet, Sir.";
    } else if (c === "speak up") {
      answer = "Understood, Sir. I will use a clearer speaking level where the voice engine permits.";
    } else if (c === "cancel that" || c === "never mind") {
      answer = "Cancelled, Sir. Awaiting your next instruction.";
    } else if (c === "whats next jarvis") {
      answer = "I am ready for your next instruction, Sir.";
    } else if (c === "jarvis status report" || c === "report jarvis" || c === "give me an update" || c === "whats the situation") {
      answer = "Status report, Sir. JARVIS CORE 8.0 interface is online. Voice phrase recognition is enabled when you activate it. The secure Groq and Tavily gateway is not connected in this build.";
    } else if (c === "are we operational" || c === "systems check") {
      answer = "Core interface operational, Sir. Voice control is available. AI reasoning, web search and ElevenLabs integration still require the secure backend connection.";
    } else if (c === "jarvis take over") {
      answer = "Standing by, Sir. I can assist with supported commands, but I will not take actions without your instruction and confirmation.";
    } else if (/^(hello|hi|hey)( jarvis)?$/.test(c)) {
      answer = "Good day, Sir. JARVIS CORE 8.0 is at your service.";
    } else if (c.includes("who created you") || c.includes("your creator")) {
      answer = "I was created by Jafar Muhammad Lawal, Sir.";
    } else if (c.includes("what are you") || c.includes("your name")) {
      answer = "I am JARVIS CORE 8.0, the Advanced Intelligence System, Sir.";
    } else if (c === "look alive jarvis" || c === "wake up jarvis" || c === "hey jarvis" || c === "jarvis online") {
      answer = "Online and ready, Sir. What do you require?";
    } else {
      answer = "Command received, Sir. The secure AI gateway is not connected yet, so I cannot process that request intelligently.";
    }

    output.textContent = answer;
    lastAnswer = answer;
    coreState.textContent = action === "standby" ? "RETURNING TO STANDBY" : action === "shutdown" ? "POWERING DOWN VOICE" : "RESPONDING TO SIR";

    if (action === "interrupt") {
      if (window.AndroidVoice) window.AndroidVoice.stopSpeaking();
      return;
    }
    if (action === "standby") {
      pendingVoiceAction = "standby";
      speakResponse(answer);
      if (!wakeEnabled) returnToStandby();
      return;
    }
    if (action === "shutdown") {
      pendingVoiceAction = "shutdown";
      speakResponse(answer);
      if (!wakeEnabled) disableVoice();
      return;
    }

    speakResponse(answer);
    if (!wakeEnabled) coreState.textContent = "COMMAND RECEIVED";
  }

  document.getElementById("send-command").addEventListener("click", () => respondToCommand());
  commandInput.addEventListener("keydown", event => {
    if (event.key === "Enter") respondToCommand();
  });

  wakeToggle.addEventListener("click", () => {
    if (!window.AndroidVoice) {
      setVoiceState("NATIVE ANDROID VOICE REQUIRED");
      output.textContent = "Wake phrase listening is available in the installed Android app, Sir.";
      return;
    }
    if (wakeEnabled) {
      disableVoice();
    } else {
      wakeEnabled = true;
      window.AndroidVoice.startWakeListener();
      wakeToggle.textContent = "DISABLE WAKE PHRASE";
      wakeToggle.setAttribute("aria-pressed", "true");
      setVoiceState("STARTING MICROPHONE…");
      coreState.textContent = "VOICE SYSTEM STARTING";
    }
  });

  if (micControl) micControl.addEventListener("click", () => wakeToggle.click());\n\n  stopSpeakingButton.addEventListener("click", () => {
    if (window.AndroidVoice) window.AndroidVoice.stopSpeaking();
    isSpeaking = false;
    stopSpeakingButton.disabled = true;
    setVoiceState(wakeEnabled ? "INTERRUPTED — LISTENING, SIR" : "VOICE DISABLED");
  });

  document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-button").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      const panel = button.dataset.panel;
      if (panel === "intelligence") {
        coreState.textContent = "FOUNDATION INITIALISED";
        output.textContent = "JARVIS CORE 8.0 interface is ready, Sir. The secure AI gateway is not connected yet.";
      } else {
        coreState.textContent = panel.toUpperCase() + " MODULE";
        output.textContent = panel.toUpperCase() + " is reserved for a later development stage, Sir. It is not active yet.";
      }
    });
  });

  window.JARVIS_NATIVE = {
    onVoiceState(state) {\n      setVoiceState(state);\n      if (voiceHeadline) voiceHeadline.textContent = String(state).includes("STANDBY") ? "CORE STANDBY" : String(state).includes("LISTENING") ? "LISTENING" : String(state).toUpperCase();\n      if (standbyLabel) standbyLabel.textContent = String(state).includes("STANDBY") ? "STANDBY" : "ACTIVE";\n      if (voiceMiniCheck) voiceMiniCheck.textContent = "● " + String(state).toUpperCase();\n    },
    onListening(active) {
      if (active && wakeEnabled && !isSpeaking) {
        setVoiceState("LISTENING — WAKE PHRASE OR COMMAND");
      }
    },
    onWakePhrase() {
      coreState.textContent = "AWAKE — LISTENING";\n      if (voiceHeadline) voiceHeadline.textContent = "LISTENING";\n      if (standbyLabel) standbyLabel.textContent = "ACTIVE";
      output.textContent = "Yes, Sir?";
      setVoiceState("AWAKE — SPEAK YOUR COMMAND");
    },
    onCommandRecognized(text) {
      commandInput.value = text;
      respondToCommand(text);
    },
    onSpeaking(active) {
      isSpeaking = active;
      stopSpeakingButton.disabled = !active;
      coreState.textContent = active ? "SPEAKING" : "LISTENING";\n      if (voiceHeadline) voiceHeadline.textContent = active ? "JARVIS SPEAKING" : "LISTENING";\n      if (standbyLabel) standbyLabel.textContent = active ? "SPEAKING" : "ACTIVE";
      if (!active && pendingVoiceAction === "standby") {
        pendingVoiceAction = "";
        returnToStandby();
      } else if (!active && pendingVoiceAction === "shutdown") {
        pendingVoiceAction = "";
        disableVoice();
      }
    },
    onVoiceError(message) {
      output.textContent = message;
      setVoiceState("VOICE ERROR");
    }
  };

  window.JARVIS_IDENTITY = IDENTITY;
  window.JARVIS_PHRASES = PHRASES;
  output.textContent = "Interface initialised, Sir. Secure AI gateway is not connected yet.";
})();