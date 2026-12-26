interface Props {
  svg: string
  title?: string
}

/** Renders a Qiskit-generated circuit SVG returned by the backend. */
export default function QuantumCircuit({ svg, title }: Props) {
  return (
    <div className="rounded-xl border border-line bg-panel overflow-auto">
      {title && <p className="px-4 pt-3 text-sm font-semibold text-mute">{title}</p>}
      <div
        className="p-3 [&_svg]:max-w-full [&_svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  )
}
