import React from "react"
import { useEditor, EditorContent, ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Document from "@tiptap/extension-document"
import Blockquote from "@tiptap/extension-blockquote"
import { mergeAttributes } from "@tiptap/core"
import { cn } from "@/lib/utils"
import { Orb, type AgentState } from "@/components/ui/orb"
import { getOrbColorsForVoice } from "@/lib/tts-data"

export interface TTSNodeAttributes {
  model?: string
  voice?: string
  language?: string
  speed?: number
  pitch?: number
  volumeGainDb?: number
  fadeIn?: number
  fadeOut?: number
}

interface TTSEditorState {
  generatingIndex: number | null
  talkingIndex: number | null
}

const TTSEditorContext = React.createContext<TTSEditorState>({
  generatingIndex: null,
  talkingIndex: null,
})

const ttsAttributes = {
  model: {
    default: "gemini-3.1-flash-tts-preview",
    parseHTML: (element: any) => element.getAttribute('data-model'),
    renderHTML: (attributes: any) => ({ 'data-model': attributes.model })
  },
  voice: {
    default: "Achernar",
    parseHTML: (element: any) => element.getAttribute('data-voice'),
    renderHTML: (attributes: any) => ({ 'data-voice': attributes.voice })
  },
  language: { default: "id-ID" },
  speed: { default: 1 },
  pitch: { default: 0 },
  volumeGainDb: { default: 0 },
  fadeIn: { default: 0 },
  fadeOut: { default: 0 },
}

const TTSSegmentComponent = (props: any) => {
  const { node, editor, getPos } = props
  const { generatingIndex, talkingIndex } = React.useContext(TTSEditorContext)
  const [isFocused, setIsFocused] = React.useState(false)
  const [isLast, setIsLast] = React.useState(false)
  const isEmpty = node.content.size === 0

  // Calculate index of this node
  const [nodeIndex, setNodeIndex] = React.useState<number | null>(null)

  React.useEffect(() => {
    const updateIndex = () => {
      let index = 0
      let found = false
      editor.state.doc.descendants((n: any, pos: number) => {
        if (n.type.name === "blockquote") {
          if (pos === getPos()) {
            setNodeIndex(index)
            found = true
            return false
          }
          index++
        }
      })
    }
    updateIndex()
    editor.on("transaction", updateIndex)
    return () => { editor.off("transaction", updateIndex) }
  }, [editor, getPos])

  const isThinking = nodeIndex !== null && generatingIndex === nodeIndex
  const isTalking = nodeIndex !== null && talkingIndex === nodeIndex

  const agentState: AgentState = isTalking ? "talking" : isThinking ? "thinking" : isFocused ? "listening" : null
  const voiceColors = getOrbColorsForVoice(node.attrs.voice)

  React.useEffect(() => {
    const checkState = () => {
      const { selection, doc } = editor.state
      const pos = getPos()

      // Check if focused
      const focused = editor.isFocused && selection.from >= pos && selection.to <= pos + node.nodeSize
      setIsFocused(focused)

      // Check if last node in document
      const last = pos + node.nodeSize === doc.content.size
      setIsLast(last)
    }

    editor.on("selectionUpdate", checkState)
    editor.on("transaction", checkState)
    editor.on("focus", checkState)
    editor.on("blur", checkState)

    checkState()

    return () => {
      editor.off("selectionUpdate", checkState)
      editor.off("transaction", checkState)
      editor.off("focus", checkState)
      editor.off("blur", checkState)
    }
  }, [editor, getPos, node.nodeSize])

  return (
    <NodeViewWrapper className="flex items-start gap-4 group my-4 relative">
      {/* Orb Container - Replaced Avatar with animated Orb */}
      <div className="flex-shrink-0 h-7 flex items-center pt-[2px] select-none" contentEditable={false}>
        <div
          className={cn(
            "w-10 h-10 transition-opacity duration-500",
            isEmpty ? "opacity-0" : "opacity-100"
          )}
        >
          <Orb
            agentState={agentState}
            colors={isThinking ? ["#F59E0B", "#EF4444"] : voiceColors}
          />
        </div>
      </div>

      {/* Content Container */}
      <div className="flex-1 relative min-w-0">
        <NodeViewContent
          as={"blockquote" as any}
          className={cn(
            "leading-7 border-l-border m-0 transition-colors duration-300 outline-none block text-foreground font-normal border-l-2 pl-6 pt-[2px] pb-[2px]",
            isEmpty && "border-l-transparent"
          )}
        />
        {isEmpty && (isFocused || isLast) && (
          <div className="absolute left-6 top-[2px] leading-7 text-muted-foreground/30 pointer-events-none select-none font-normal pr-4">
            Type your text here to convert to speech...
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}

const TTSSegment = Blockquote.extend({
  // Force it to be the primary block type
  name: 'blockquote',
  content: 'inline*',
  group: 'block',
  defining: true,

  parseHTML() {
    return [
      { tag: 'blockquote' },
      { tag: 'p' },
    ]
  },
  renderHTML({ HTMLAttributes }) {
    // This is still used for non-interactive rendering/export
    return ['blockquote', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
      class: 'mt-6 border-l-2 pl-6 leading-7 border-l-border transition-all duration-200 font-normal'
    }), 0]
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      ...ttsAttributes
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(TTSSegmentComponent)
  },
})

// Custom Document to make blockquote the default
const TTSDocument = Document.extend({
  content: 'blockquote+',
})

interface TTSEditorProps {
  initialContent?: string | Record<string, any>
  onContentChange?: (json: Record<string, any>, text: string) => void
  activeAttrs?: TTSNodeAttributes
  onActiveAttrsChange?: (attrs: TTSNodeAttributes) => void
  generatingIndex?: number | null
  talkingIndex?: number | null
  onCreate?: (editor: any) => void
  className?: string
}

export function TTSEditor({
  initialContent = "",
  onContentChange,
  activeAttrs,
  onActiveAttrsChange,
  generatingIndex = null,
  talkingIndex = null,
  onCreate,
  className
}: TTSEditorProps) {
  const isUpdatingAttrsRef = React.useRef(false)

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: "end",
    extensions: [
      StarterKit.configure({
        document: false, // Use our custom doc
        blockquote: false, // Use our custom blockquote
        paragraph: false, // Only blockquotes allowed
        heading: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      TTSDocument,
      TTSSegment,
    ],
    content: initialContent,
    onUpdate: ({ editor }) => {
      const text = editor.getText()
      if (onContentChange) {
        onContentChange(editor.getJSON(), text)
      }
    },
    onCreate: ({ editor }) => {
      onCreate?.(editor)
    },
    editorProps: {
      attributes: {
        class: cn(
          "focus:outline-none max-w-none flex-1 w-full p-8 min-h-[200px] cursor-text h-full",
          // Standard blockquote behavior
          "[&_blockquote]:outline-none",
          "font-normal"
        ),
      },
      handlePaste(view, event) {
        const text = event.clipboardData?.getData("text/plain")
        if (text) {
          const cleanText = text.replace(/[\r\n]+/g, " ")
          view.dispatch(view.state.tr.insertText(cleanText))
          return true
        }
        return false
      },
    },
  })

  // Sync editor selection/transaction changes to external activeAttrs state
  React.useEffect(() => {
    if (!editor || !onActiveAttrsChange) return

    const handleUpdate = () => {
      if (isUpdatingAttrsRef.current) return

      const attrs = editor.getAttributes("blockquote")

      onActiveAttrsChange({
        ...attrs,
      })
    }

    editor.on("selectionUpdate", handleUpdate)
    editor.on("transaction", handleUpdate)

    return () => {
      editor.off("selectionUpdate", handleUpdate)
      editor.off("transaction", handleUpdate)
    }
  }, [editor, onActiveAttrsChange])

  // Sync external activeAttrs changes to the editor
  React.useEffect(() => {
    if (!editor || !activeAttrs) return

    isUpdatingAttrsRef.current = true

    let chain = editor.chain()
    let typeChanged = false

    // Sync external activeAttrs changes to the editor
    const { ...attrs } = activeAttrs

    if (!editor.isActive("blockquote")) {
      chain = chain.setNode("blockquote")
    }

    // 2. Attributes
    const currentAttrs = editor.getAttributes("blockquote")
    const updates: Record<string, any> = {}
    let attrsChanged = false

    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && currentAttrs[key] !== value) {
        updates[key] = value
        attrsChanged = true
      }
    })

    if (attrsChanged) {
      chain = chain.updateAttributes("blockquote", updates)
    }

    if (typeChanged || attrsChanged) {
      chain.run()
    }

    setTimeout(() => {
      isUpdatingAttrsRef.current = false
    }, 10)
  }, [activeAttrs, editor])

  return (
    <TTSEditorContext.Provider value={{ generatingIndex, talkingIndex }}>
      <div className={cn("flex-1 relative flex flex-col min-h-0 bg-background", className)}>
        <div className="flex-1 overflow-y-auto cursor-text" onClick={() => editor?.commands.focus()}>
          <EditorContent editor={editor} className="h-full" />
        </div>
      </div>
    </TTSEditorContext.Provider>
  )
}
