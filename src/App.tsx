import { useState, useRef, useCallback, useEffect } from 'react'
import { Download, RotateCcw, Type } from 'lucide-react'
import './App.css'

const PRESETS = [
  { name: 'brat', bg: '#8ACE00', text: '#000000' },
  { name: 'brat deluxe', bg: '#FFFFFF', text: '#000000' },
  { name: 'pink', bg: '#FF69B4', text: '#FFFFFF' },
  { name: 'blue', bg: '#0047AB', text: '#FFFFFF' },
  { name: 'black', bg: '#000000', text: '#FFFFFF' },
  { name: 'purple', bg: '#7B2FBE', text: '#FFFFFF' },
  { name: 'red', bg: '#FF0000', text: '#FFFFFF' },
  { name: 'orange', bg: '#FF6600', text: '#FFFFFF' },
]

const CANVAS_SIZE = 1000

function App() {
  const [text, setText] = useState('brat')
  const [bgColor, setBgColor] = useState('#8ACE00')
  const [textColor, setTextColor] = useState('#000000')
  const [blur, setBlur] = useState(3)
  const [fontSize, setFontSize] = useState(160)
  const [activePreset, setActivePreset] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = CANVAS_SIZE
    canvas.height = CANVAS_SIZE

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    ctx.filter = `blur(${blur}px)`
    ctx.fillStyle = textColor
    ctx.font = `900 ${fontSize}px Arial Narrow, Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const words = text.split(/\s+/)
    const lineHeight = fontSize * 1.15

    if (words.length === 1) {
      ctx.fillText(text.toLowerCase(), CANVAS_SIZE / 2, CANVAS_SIZE / 2)
    } else {
      const lines: string[] = []
      let currentLine = ''
      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word
        const metrics = ctx.measureText(testLine.toLowerCase())
        if (metrics.width > CANVAS_SIZE * 0.85 && currentLine) {
          lines.push(currentLine)
          currentLine = word
        } else {
          currentLine = testLine
        }
      }
      if (currentLine) lines.push(currentLine)

      const totalHeight = lines.length * lineHeight
      const startY = (CANVAS_SIZE - totalHeight) / 2 + lineHeight / 2

      lines.forEach((line, i) => {
        ctx.fillText(line.toLowerCase(), CANVAS_SIZE / 2, startY + i * lineHeight)
      })
    }

    ctx.filter = 'none'
  }, [text, bgColor, textColor, blur, fontSize])

  useEffect(() => {
    drawCanvas()
  }, [drawCanvas])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = `brat-${text.replace(/\s+/g, '-').toLowerCase()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const handleReset = () => {
    setText('brat')
    setBgColor('#8ACE00')
    setTextColor('#000000')
    setBlur(3)
    setFontSize(160)
    setActivePreset(0)
  }

  const handlePreset = (index: number) => {
    setActivePreset(index)
    setBgColor(PRESETS[index].bg)
    setTextColor(PRESETS[index].text)
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-neutral-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-6 h-6 text-lime-400" />
            <h1 className="text-xl font-bold tracking-tight">
              brat <span className="text-lime-400">generator</span>
            </h1>
          </div>
          <p className="text-sm text-neutral-500 hidden sm:block">
            type anything. make it brat.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Canvas Preview */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-full max-w-lg aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-lime-400/10 border border-neutral-800">
              <canvas
                ref={canvasRef}
                className="w-full h-full"
              />
            </div>
            {/* Action Buttons */}
            <div className="flex gap-3 w-full max-w-lg">
              <button
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-2 bg-lime-400 hover:bg-lime-300 text-black font-bold py-3 px-4 rounded-xl transition-colors"
              >
                <Download className="w-5 h-5" />
                Download
              </button>
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
                Reset
              </button>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="flex flex-col gap-6">
            {/* Text Input */}
            <div className="bg-neutral-900 rounded-2xl p-6 border border-neutral-800">
              <label className="block text-sm font-medium text-neutral-400 mb-2">
                Your Text
              </label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="type something..."
                className="w-full bg-neutral-800 text-white text-lg font-medium px-4 py-3 rounded-xl border border-neutral-700 focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 transition-colors placeholder:text-neutral-600"
                maxLength={100}
              />
              <p className="text-xs text-neutral-600 mt-2">{text.length}/100 characters</p>
            </div>

            {/* Color Presets */}
            <div className="bg-neutral-900 rounded-2xl p-6 border border-neutral-800">
              <label className="block text-sm font-medium text-neutral-400 mb-3">
                Color Presets
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESETS.map((preset, index) => (
                  <button
                    key={preset.name}
                    onClick={() => handlePreset(index)}
                    className={`relative flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                      activePreset === index
                        ? 'border-lime-400 bg-neutral-800'
                        : 'border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg border border-neutral-600"
                      style={{ backgroundColor: preset.bg }}
                    />
                    <span className="text-xs text-neutral-400">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div className="bg-neutral-900 rounded-2xl p-6 border border-neutral-800">
              <label className="block text-sm font-medium text-neutral-400 mb-3">
                Custom Colors
              </label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs text-neutral-500 mb-1">Background</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => {
                        setBgColor(e.target.value)
                        setActivePreset(-1)
                      }}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => {
                        setBgColor(e.target.value)
                        setActivePreset(-1)
                      }}
                      className="flex-1 bg-neutral-800 text-neutral-300 text-sm px-3 py-2 rounded-lg border border-neutral-700 focus:border-lime-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-neutral-500 mb-1">Text</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value)
                        setActivePreset(-1)
                      }}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value)
                        setActivePreset(-1)
                      }}
                      className="flex-1 bg-neutral-800 text-neutral-300 text-sm px-3 py-2 rounded-lg border border-neutral-700 focus:border-lime-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div className="bg-neutral-900 rounded-2xl p-6 border border-neutral-800">
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-neutral-400">Blur</label>
                    <span className="text-sm text-lime-400 font-mono">{blur}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={blur}
                    onChange={(e) => setBlur(parseFloat(e.target.value))}
                    className="w-full accent-lime-400"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-neutral-400">Font Size</label>
                    <span className="text-sm text-lime-400 font-mono">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="300"
                    step="5"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value))}
                    className="w-full accent-lime-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-800 px-6 py-4">
        <div className="max-w-6xl mx-auto text-center text-sm text-neutral-600">
          inspired by charli xcx's brat
        </div>
      </footer>
    </div>
  )
}

export default App
