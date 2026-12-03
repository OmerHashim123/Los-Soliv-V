import { RADIO_STATIONS, RadioStation, WeaponKind } from './types';

export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private screechNoise: AudioBufferSourceNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechGain: GainNode | null = null;
  private rotorNoise: AudioBufferSourceNode | null = null;
  private rotorGain: GainNode | null = null;
  private ambientCityNoise: AudioBufferSourceNode | null = null;
  private ambientCityGain: GainNode | null = null;
  private ambientSurfNoise: AudioBufferSourceNode | null = null;
  private ambientSurfGain: GainNode | null = null;
  private sharedNoiseBuffer: AudioBuffer | null = null;

  private radioStep = 0;
  private radioAccum = 0;
  private currentStation: RadioStation = RADIO_STATIONS[1];
  public radioEnabled = true;
  public muted = false;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.38;
      this.masterGain.connect(this.ctx.destination);

      this.setupContinuousNodes();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.38, this.ctx.currentTime, 0.04);
    }
  }

  public setStation(station: RadioStation): void {
    this.currentStation = station;
    this.radioStep = 0;
    this.radioAccum = 0;
    if (station.bpm > 0) {
      this.radioEnabled = true;
    }
  }

  public setRadioEnabled(enabled: boolean): void {
    this.radioEnabled = enabled;
    this.radioAccum = 0;
  }

  private setupContinuousNodes(): void {
    if (!this.ctx || !this.masterGain) return;

    // Engine hum
    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 340;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'triangle';
    this.engineSubOsc.frequency.value = 27.5;

    this.engineOsc.connect(engineFilter);
    this.engineSubOsc.connect(engineFilter);
    engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc.start();
    this.engineSubOsc.start();

    // Police siren
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;

    const sirenFilter = this.ctx.createBiquadFilter();
    sirenFilter.type = 'bandpass';
    sirenFilter.frequency.value = 920;
    sirenFilter.Q.value = 1.5;

    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'sawtooth';
    this.sirenOsc.frequency.value = 680;
    this.sirenOsc.connect(sirenFilter);
    sirenFilter.connect(this.sirenGain);
    this.sirenGain.connect(this.masterGain);
    this.sirenOsc.start();

    // Shared noise buffer
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.sharedNoiseBuffer = buffer;

    // Tire screech noise loop
    this.screechFilter = this.ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1850;
    this.screechFilter.Q.value = 6.2;

    this.screechGain = this.ctx.createGain();
    this.screechGain.gain.value = 0;

    this.screechNoise = this.ctx.createBufferSource();
    this.screechNoise.buffer = buffer;
    this.screechNoise.loop = true;
    this.screechNoise.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.masterGain);
    this.screechNoise.start();

    // Helicopter rotor chop
    const rotorFilter = this.ctx.createBiquadFilter();
    rotorFilter.type = 'lowpass';
    rotorFilter.frequency.value = 180;

    this.rotorGain = this.ctx.createGain();
    this.rotorGain.gain.value = 0;

    this.rotorNoise = this.ctx.createBufferSource();
    this.rotorNoise.buffer = buffer;
    this.rotorNoise.loop = true;
    this.rotorNoise.connect(rotorFilter);
    rotorFilter.connect(this.rotorGain);
    this.rotorGain.connect(this.masterGain);
    this.rotorNoise.start();

    // Ambient Los Santos distant traffic / urban air bed
    const cityFilter = this.ctx.createBiquadFilter();
    cityFilter.type = 'lowpass';
    cityFilter.frequency.value = 260;

    this.ambientCityGain = this.ctx.createGain();
    this.ambientCityGain.gain.value = 0.035;

    this.ambientCityNoise = this.ctx.createBufferSource();
    this.ambientCityNoise.buffer = buffer;
    this.ambientCityNoise.loop = true;
    this.ambientCityNoise.connect(cityFilter);
    cityFilter.connect(this.ambientCityGain);
    this.ambientCityGain.connect(this.masterGain);
    this.ambientCityNoise.start();

    // Ambient Pacific ocean surf wash near Vespucci Beach
    const surfFilter = this.ctx.createBiquadFilter();
    surfFilter.type = 'bandpass';
    surfFilter.frequency.value = 420;
    surfFilter.Q.value = 0.7;

    this.ambientSurfGain = this.ctx.createGain();
    this.ambientSurfGain.gain.value = 0;

    this.ambientSurfNoise = this.ctx.createBufferSource();
    this.ambientSurfNoise.buffer = buffer;
    this.ambientSurfNoise.loop = true;
    this.ambientSurfNoise.connect(surfFilter);
    surfFilter.connect(this.ambientSurfGain);
    this.ambientSurfGain.connect(this.masterGain);
    this.ambientSurfNoise.start();
  }

  public update(
    dt: number,
    timeElapsed: number,
    inVehicle: boolean,
    isHeli: boolean,
    speedNorm: number,
    screechIntensity: number,
    policeProximity: number,
    throttleActive = false,
    coastalMix = 0,
  ): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    if (this.engineOsc && this.engineSubOsc && this.engineGain) {
      if (inVehicle && !isHeli) {
        const gearCycle = (speedNorm * 4.6) % 1;
        const revBoost = throttleActive ? 14 : 0;
        const rpmFreq = 46 + speedNorm * 92 + gearCycle * 28 + revBoost;
        this.engineOsc.frequency.setTargetAtTime(rpmFreq, now, 0.055);
        this.engineSubOsc.frequency.setTargetAtTime(rpmFreq * 0.5, now, 0.055);
        this.engineGain.gain.setTargetAtTime(
          0.095 + speedNorm * 0.13 + (throttleActive ? 0.035 : 0),
          now,
          0.07,
        );
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    if (this.rotorGain) {
      if (inVehicle && isHeli) {
        const chop = 0.14 + Math.abs(Math.sin(timeElapsed * 28)) * 0.14;
        this.rotorGain.gain.setTargetAtTime(chop, now, 0.02);
      } else {
        this.rotorGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    if (this.screechGain && this.screechFilter) {
      const clamped = Math.max(0, Math.min(1, screechIntensity));
      const targetScreech = inVehicle && !isHeli && clamped > 0.02 ? 0.025 + clamped * 0.105 : 0;
      this.screechGain.gain.setTargetAtTime(targetScreech, now, 0.045);
      this.screechFilter.frequency.setTargetAtTime(1620 + speedNorm * 560, now, 0.06);
    }

    if (this.sirenOsc && this.sirenGain) {
      if (policeProximity > 0.05) {
        const wail = Math.sin(timeElapsed * 5.4);
        const freq = 690 + wail * 240;
        this.sirenOsc.frequency.setTargetAtTime(freq, now, 0.03);
        this.sirenGain.gain.setTargetAtTime(Math.min(0.12, policeProximity * 0.12), now, 0.08);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }

    // Ambient urban soundscape + coastal surf waves
    if (this.ambientCityGain) {
      const windSwirl = 0.014 * Math.sin(timeElapsed * 0.45);
      const cityBase = inVehicle ? 0.024 : 0.048;
      this.ambientCityGain.gain.setTargetAtTime(Math.max(0.012, cityBase + windSwirl), now, 0.2);
    }
    if (this.ambientSurfGain) {
      const waveCycle = 0.55 + 0.45 * Math.sin(timeElapsed * 0.85);
      const surfVol = Math.max(0, Math.min(1, coastalMix)) * (inVehicle ? 0.03 : 0.075) * waveCycle;
      this.ambientSurfGain.gain.setTargetAtTime(surfVol, now, 0.18);
    }

    if (inVehicle && this.radioEnabled && this.currentStation.bpm > 0 && !this.muted) {
      const stepDur = 60 / this.currentStation.bpm / 2;
      const patternLen = Math.max(8, this.currentStation.bassNotes.length);
      this.radioAccum += dt;
      if (this.radioAccum >= stepDur) {
        this.radioAccum -= stepDur;
        this.triggerRadioNote(this.radioStep % patternLen);
        this.radioStep = (this.radioStep + 1) % patternLen;
      }
    }
  }

  private triggerRadioNote(step: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bassNotes = this.currentStation.bassNotes;
    const leadNotes = this.currentStation.leadNotes;
    const padNotes = this.currentStation.padNotes;
    const chordNotes = this.currentStation.chordNotes;
    const bassFreq = bassNotes[step % bassNotes.length] ?? 0;
    const leadFreq = leadNotes[step % leadNotes.length] ?? 0;
    const isFlower = this.currentStation.id === 'flower_hurricane';
    const isSynthwave = this.currentStation.id === 'synthwave';
    const isHipHop =
      this.currentStation.id === 'radiols' || this.currentStation.id === 'westcoast';
    const isRock =
      this.currentStation.id === 'losrock' || this.currentStation.id === 'channelx';
    const localStep = step % 8;

    // 1. Driving Bassline
    if (bassFreq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (isFlower) {
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(680, now);
        lpf.frequency.exponentialRampToValueAtTime(240, now + 0.24);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bassFreq, now);
        gain.gain.setValueAtTime(0.095, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(lpf);
        lpf.connect(gain);
      } else if (isSynthwave) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.18);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bassFreq, now);
        gain.gain.setValueAtTime(0.085, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.connect(filter);
        filter.connect(gain);
      } else if (isHipHop) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(bassFreq * 1.12, now);
        osc.frequency.exponentialRampToValueAtTime(bassFreq, now + 0.06);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
      } else {
        osc.type = isRock ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(bassFreq, now);
        gain.gain.setValueAtTime(isRock ? 0.085 : 0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
      }
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.29);
    }

    // 2. Expressive Vocal-Style / Synth Lead Melody
    if (leadFreq > 0 && (isFlower || isSynthwave || isRock || localStep % 2 === 0)) {
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = isFlower ? 2450 : isSynthwave ? 1850 : 2100;

      oscA.type = isFlower ? 'triangle' : isSynthwave || isRock ? 'sawtooth' : 'triangle';
      oscB.type = isFlower ? 'sine' : oscA.type;
      oscA.frequency.setValueAtTime(leadFreq, now);
      oscB.frequency.setValueAtTime(leadFreq * (isFlower ? 1.0045 : 1.003), now);

      const dur = isFlower ? 0.38 : isSynthwave ? 0.22 : 0.28;
      const amp = isFlower ? 0.055 : isSynthwave ? 0.042 : 0.05;
      gain.gain.setValueAtTime(0.002, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      oscA.connect(lpf);
      oscB.connect(lpf);
      lpf.connect(gain);
      gain.connect(this.masterGain);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + dur + 0.02);
      oscB.stop(now + dur + 0.02);
    }

    // 3. Arpeggiated Shimmer & Sustained Chord Pads ("Flower in the Hurricane" & Synthwave)
    if (padNotes && padNotes.length > 0) {
      const arpFreq = padNotes[step % padNotes.length];
      if (arpFreq > 0) {
        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();
        arpOsc.type = 'sine';
        arpOsc.frequency.setValueAtTime(arpFreq, now);
        arpGain.gain.setValueAtTime(0.024, now);
        arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        arpOsc.connect(arpGain);
        arpGain.connect(this.masterGain);
        arpOsc.start(now);
        arpOsc.stop(now + 0.24);
      }
    }

    if (chordNotes && chordNotes.length > 0 && localStep === 0) {
      const chordIdx = Math.floor(step / 8) % chordNotes.length;
      const chord = chordNotes[chordIdx];
      const padLpf = this.ctx.createBiquadFilter();
      padLpf.type = 'lowpass';
      padLpf.frequency.setValueAtTime(950, now);
      padLpf.frequency.linearRampToValueAtTime(1450, now + 0.8);
      const padGain = this.ctx.createGain();
      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(0.026, now + 0.16);
      padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
      padLpf.connect(padGain);
      padGain.connect(this.masterGain);

      chord.forEach((freq) => {
        const pOsc = this.ctx!.createOscillator();
        pOsc.type = 'triangle';
        pOsc.frequency.setValueAtTime(freq, now);
        pOsc.connect(padLpf);
        pOsc.start(now);
        pOsc.stop(now + 1.7);
      });

      // Signature sweeping hurricane wind shimmer at phrase transitions
      if (isFlower && this.sharedNoiseBuffer && (step === 0 || step === 16)) {
        const sweepSrc = this.ctx.createBufferSource();
        sweepSrc.buffer = this.sharedNoiseBuffer;
        const sweepFilter = this.ctx.createBiquadFilter();
        sweepFilter.type = 'bandpass';
        sweepFilter.Q.value = 2.4;
        sweepFilter.frequency.setValueAtTime(420, now);
        sweepFilter.frequency.exponentialRampToValueAtTime(1950, now + 0.65);
        sweepFilter.frequency.exponentialRampToValueAtTime(520, now + 1.35);
        const sweepGain = this.ctx.createGain();
        sweepGain.gain.setValueAtTime(0.001, now);
        sweepGain.gain.linearRampToValueAtTime(0.028, now + 0.45);
        sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 1.38);
        sweepSrc.connect(sweepFilter);
        sweepFilter.connect(sweepGain);
        sweepGain.connect(this.masterGain);
        sweepSrc.start(now, 0, 1.4);
      }
    }

    // 4. Kick Drum on strong beats
    if (
      localStep % 2 === 0 &&
      (!isHipHop || localStep === 0 || localStep === 3 || localStep === 4 || localStep === 6)
    ) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(localStep % 4 === 0 ? 138 : 102, now);
      kick.frequency.exponentialRampToValueAtTime(32, now + 0.1);
      kGain.gain.setValueAtTime(localStep % 4 === 0 ? 0.165 : 0.095, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      kick.connect(kGain);
      kGain.connect(this.masterGain);
      kick.start(now);
      kick.stop(now + 0.13);
    }

    // 5. Crisp Snare / Clap & Hi-Hat Groove
    if (
      this.sharedNoiseBuffer &&
      (localStep === 2 || localStep === 6 || isFlower || isHipHop || isSynthwave || isRock)
    ) {
      const isSnare = localStep === 2 || localStep === 6;
      const hitSrc = this.ctx.createBufferSource();
      hitSrc.buffer = this.sharedNoiseBuffer;
      const hitFilter = this.ctx.createBiquadFilter();
      hitFilter.type = isSnare ? 'bandpass' : 'highpass';
      hitFilter.frequency.value = isSnare ? (isFlower ? 1850 : 1600) : 6400;
      const hitGain = this.ctx.createGain();
      const amp = isSnare ? (isFlower || isSynthwave ? 0.062 : 0.055) : 0.022;
      const dur = isSnare ? (isFlower || isSynthwave ? 0.15 : 0.095) : 0.032;
      hitGain.gain.setValueAtTime(amp, now);
      hitGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      hitSrc.connect(hitFilter);
      hitFilter.connect(hitGain);
      hitGain.connect(this.masterGain);
      hitSrc.start(now, Math.random() * 0.5, dur + 0.01);
    }
  }

  public playGunshot(weapon: WeaponKind): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = weapon === 'rpg' ? 'sawtooth' : 'triangle';

    const startFreq =
      weapon === 'sniper'
        ? 310
        : weapon === 'shotgun'
          ? 145
          : weapon === 'rpg'
            ? 120
            : weapon === 'carbine'
              ? 240
              : 190;
    const dur = weapon === 'shotgun' || weapon === 'sniper' ? 0.18 : 0.09;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + dur);
    oscGain.gain.setValueAtTime(weapon === 'sniper' || weapon === 'shotgun' ? 0.38 : 0.28, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);

    const len = Math.floor(this.ctx.sampleRate * (dur + 0.04));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = weapon === 'shotgun' ? 1400 : 2500;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.3, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.03);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
  }

  public playExplosion(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.65);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);

    const len = Math.floor(this.ctx.sampleRate * 0.65);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.45, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
  }

  public playImpact(intensity = 0.6): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.16);
    gain.gain.setValueAtTime(Math.min(0.4, 0.14 + intensity * 0.26), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playHorn(volume = 0.24, pitchVariant = 1.0, doubleBeep = false): void {
    if (!this.ctx || !this.masterGain || this.muted || volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const bursts = doubleBeep ? [0, 0.22] : [0];
    const dur = doubleBeep ? 0.15 : 0.28;

    for (const offset of bursts) {
      const t0 = now + offset;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(Math.min(0.32, volume), t0 + 0.018);
      g.gain.setValueAtTime(Math.min(0.32, volume), t0 + dur - 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(392 * pitchVariant, t0);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(493.88 * pitchVariant, t0);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + dur + 0.02);
      osc2.stop(t0 + dur + 0.02);
    }
  }

  public playChime(type: 'cash' | 'mission' | 'wasted' | 'cheat' | 'switch'): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (type === 'switch') {
      [130, 96, 68].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.22;
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t0 + 0.16);
        gain.gain.setValueAtTime(0.24, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.22);
      });
      return;
    }

    const notes =
      type === 'cash'
        ? [587.33, 880]
        : type === 'cheat'
          ? [440, 659.25, 880]
          : type === 'mission'
            ? [523.25, 659.25, 783.99, 1046.5]
            : [220, 185, 146.83];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type === 'wasted' ? 'sawtooth' : 'triangle';
      const t0 = now + idx * (type === 'wasted' ? 0.18 : 0.075);
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.18, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.35);
    });
  }

  public playTigerRoar(volume = 0.65, aggressiveBite = false): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = aggressiveBite ? 0.55 : 0.72;

    // Deep chesty tiger growl + roar formant
    const osc = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(aggressiveBite ? 132 : 98, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + dur);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(aggressiveBite ? 36 : 26, now);
    modGain.gain.setValueAtTime(28, now);
    mod.connect(modGain);
    modGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(aggressiveBite ? 540 : 410, now);
    filter.Q.value = 1.8;

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(Math.min(0.42, volume * 0.42), now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    mod.start(now);
    osc.stop(now + dur + 0.03);
    mod.stop(now + dur + 0.03);

    // Snarl breath noise layer
    if (this.sharedNoiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.sharedNoiseBuffer;
      const nFilter = this.ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(920, now);
      nFilter.Q.value = 1.2;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(Math.min(0.28, volume * 0.28), now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
      noise.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + dur);
    }
  }

  public playBirdChirp(volume = 0.16): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 2400 + Math.random() * 1400;
    [0, 0.09].forEach((offset, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t0 = now + offset;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (i === 0 ? 1 : 1.15), t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, t0 + 0.045);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t0 + 0.08);
      gain.gain.setValueAtTime(0.002, t0);
      gain.gain.linearRampToValueAtTime(Math.min(0.14, volume), t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.085);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.095);
    });
  }

  public dispose(): void {
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.sirenOsc?.stop();
      this.screechNoise?.stop();
      this.rotorNoise?.stop();
      this.ambientCityNoise?.stop();
      this.ambientSurfNoise?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
  }
}
