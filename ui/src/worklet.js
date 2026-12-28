class Drums extends (globalThis.AudioWorkletProcessor || Object) {
  constructor(o) {
    super();
    this.setup(o.processorOptions.wasm, globalThis.sampleRate, (m) => this.port.postMessage(m));
    this.port.onmessage = (e) => this.on(e.data);
  }
  process(i, o) {
    const [l, r] = o[0];
    this.fill(l, r || l);
    return true;
  }
}
/*CORE*/
Object.assign(Drums.prototype, core);
registerProcessor("drums", Drums);
