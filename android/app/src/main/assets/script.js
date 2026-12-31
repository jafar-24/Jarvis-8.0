"use strict";

(() => {
  const IDENTITY = Object.freeze({
    product: "JARVIS CORE 8.0",
    descriptor: "ADVANCED INTELLIGENCE SYSTEM",
    creator: "Jafar Muhammad Lawal",
    creationDate: "31 December 2026",
    address: "Sir"
  });

  const output = document.getElementById("response-output");
  const commandInput = document.getElementById("command-input");
  const coreState = document.getElementById("core-state");

  function respondToCommand() {
    const command = commandInput.value.trim();
    if (!command) {
      output.textContent = "Please enter a command, Sir.";
      return;
    }
    const normalised = command.toLowerCase();
    if (/^(hello|hi|hey)( jarvis)?[!. ]*$/.test(normalised)) {
      output.textContent = "Good day, Sir. JARVIS CORE 8.0 is standing by. The secure intelligence gateway is not connected yet.";
    } else if (normalised.includes("who created you") || normalised.includes("your creator")) {
      output.textContent = "I was created by Jafar Muhammad Lawal, Sir.";
    } else if (normalised.includes("what are you") || normalised.includes("your name")) {
      output.textContent = "I am JARVIS CORE 8.0, the Advanced Intelligence System, Sir.";
    } else {
      output.textContent = "Command received, Sir. The secure AI gateway is not connected yet, so I cannot execute or answer this command.";
    }
    coreState.textContent = "COMMAND RECEIVED";
  }

  document.getElementById("send-command").addEventListener("click", respondToCommand);
  commandInput.addEventListener("keydown", event => {
    if (event.key === "Enter") respondToCommand();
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

  window.JARVIS_IDENTITY = IDENTITY;
  output.textContent = "Interface initialised, Sir. Secure AI gateway is not connected yet.";
})();
