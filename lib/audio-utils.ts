export function extractTextFromNode(node: any): string {
  if (node.type === "text") return node.text || ""
  if (node.content) return node.content.map(extractTextFromNode).join("")
  return ""
}

export function mergeAudioBuffers(context: AudioContext, buffers: AudioBuffer[]): AudioBuffer {
  if (buffers.length === 1) return buffers[0]

  const numberOfChannels = Math.max(...buffers.map(b => b.numberOfChannels))
  const totalLength = buffers.reduce((acc, b) => acc + b.length, 0)
  const sampleRate = buffers[0].sampleRate

  const output = context.createBuffer(numberOfChannels, totalLength, sampleRate)

  for (let channel = 0; channel < numberOfChannels; channel++) {
    const channelData = output.getChannelData(channel)
    let offset = 0

    for (const buffer of buffers) {
      const sourceChannel = channel < buffer.numberOfChannels ? channel : 0
      channelData.set(buffer.getChannelData(sourceChannel), offset)
      offset += buffer.length
    }
  }

  return output
}

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels
  const length = buffer.length * numOfChan * 2 + 44
  const bufferWav = new ArrayBuffer(length)
  const view = new DataView(bufferWav)
  const channels = []
  let sample
  let offset = 0
  let pos = 0

  function setUint16(data: number) {
    view.setUint16(pos, data, true)
    pos += 2
  }

  function setUint32(data: number) {
    view.setUint32(pos, data, true)
    pos += 4
  }

  setUint32(0x46464952) // "RIFF"
  setUint32(length - 8) // file length - 8
  setUint32(0x45564157) // "WAVE"

  setUint32(0x20746d66) // "fmt " chunk
  setUint32(16) // length = 16
  setUint16(1) // PCM (uncompressed)
  setUint16(numOfChan)
  setUint32(buffer.sampleRate)
  setUint32(buffer.sampleRate * 2 * numOfChan) // avg. bytes/sec
  setUint16(numOfChan * 2) // block-align
  setUint16(16) // 16-bit

  setUint32(0x61746164) // "data" - chunk
  setUint32(length - pos - 4) // chunk length

  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i))
  }

  while (pos < length) {
    for (let i = 0; i < numOfChan; i++) {
      sample = Math.max(-1, Math.min(1, channels[i][offset]))
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF
      view.setInt16(pos, sample, true)
      pos += 2
    }
    offset++
  }

  return new Blob([bufferWav], { type: "audio/wav" })
}
