// X AUDIO TECH — Interactive Web Audio Bass Tone Tester & Custom Enclosure Estimator
(function () {
  // 1. Web Audio API Bass Frequency Previewer (Home Page)
  let audioCtx = null;
  let osc = null;
  let gainNode = null;
  let isPlaying = false;

  window.initBassTester = function () {
    const toggleBtn = document.getElementById("bass-test-toggle");
    const freqSlider = document.getElementById("bass-freq-slider");
    const freqDisplay = document.getElementById("bass-freq-value");
    const zoneBadge = document.getElementById("bass-zone-label");
    const presetBtns = document.querySelectorAll("[data-freq-preset]");
    const bars = document.querySelectorAll(".live-spec-bar");

    if (!toggleBtn || !freqSlider) return;

    function updateZoneLabel(hz) {
      if (freqDisplay) freqDisplay.textContent = `${hz} Hz`;
      if (!zoneBadge) return;
      if (hz <= 32) {
        zoneBadge.textContent = "Sub-Sonic Chest Pressure Zone";
      } else if (hz <= 50) {
        zoneBadge.textContent = "Deep Ported SPL Sweet Spot";
      } else if (hz <= 80) {
        zoneBadge.textContent = "Punchy Mid-Bass Kick Zone";
      } else {
        zoneBadge.textContent = "Upper Bass Transition";
      }

      // Animate visual bars smoothly to reflect frequency
      bars.forEach((bar, i) => {
        const peakCenter = ((hz - 20) / 100) * bars.length;
        const dist = Math.abs(i - peakCenter);
        const h = Math.max(18, Math.round(100 - dist * 16));
        bar.style.height = `${h}%`;
      });
    }

    function stopTone() {
      if (gainNode && audioCtx) {
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
      }
      setTimeout(() => {
        if (osc) {
          try { osc.stop(); } catch (e) {}
          osc.disconnect();
          osc = null;
        }
      }, 90);
      isPlaying = false;
      toggleBtn.innerHTML = `
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        Test Bass Tone
      `;
      toggleBtn.classList.remove("bg-red-500", "text-white");
      toggleBtn.classList.add("bg-amber-500", "text-zinc-950");
    }

    function startTone() {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();

      osc = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(Number(freqSlider.value), audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.28, audioCtx.currentTime + 0.12);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();

      isPlaying = true;
      toggleBtn.innerHTML = `
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h12v12H6z"/></svg>
        Stop Tone
      `;
      toggleBtn.classList.remove("bg-amber-500", "text-zinc-950");
      toggleBtn.classList.add("bg-red-500", "text-white");
    }

    toggleBtn.addEventListener("click", () => {
      if (isPlaying) stopTone();
      else startTone();
    });

    freqSlider.addEventListener("input", () => {
      const hz = Number(freqSlider.value);
      updateZoneLabel(hz);
      if (osc && audioCtx) {
        osc.frequency.setTargetAtTime(hz, audioCtx.currentTime, 0.03);
      }
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const hz = Number(btn.getAttribute("data-freq-preset"));
        freqSlider.value = hz;
        updateZoneLabel(hz);
        if (osc && audioCtx) {
          osc.frequency.setTargetAtTime(hz, audioCtx.currentTime, 0.03);
        }
      });
    });

    updateZoneLabel(Number(freqSlider.value));
  };
})();
