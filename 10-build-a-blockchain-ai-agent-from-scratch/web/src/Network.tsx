import type { Edge } from './activity'

const short = (text: string) => `${text.slice(0, 6)}…`
const place = (list: string[], wallet: string) =>
  ((list.indexOf(wallet) + 0.5) / list.length) * 360

interface Props {
  edges: Edge[]
  flagged: string[]
}

export default function Network({ edges, flagged }: Props) {
  const senders = [...new Set(edges.map((edge) => edge.sender))]
  const receivers = [...new Set(edges.map((edge) => edge.receiver))]

  return (
    <svg
      viewBox="0 0 760 360"
      className="mt-8 w-full rounded-2xl bg-white shadow-lg"
    >
      {edges.map((edge) => (
        <line
          key={`${edge.sender}-${edge.receiver}`}
          x1={200}
          y1={place(senders, edge.sender)}
          x2={560}
          y2={place(receivers, edge.receiver)}
          strokeWidth={edge.payments * 2}
          className="stroke-cyan-500"
        />
      ))}
      {senders.map((wallet) => (
        <g key={wallet} transform={`translate(200 ${place(senders, wallet)})`}>
          <circle
            r={16}
            className={
              flagged.includes(wallet) ? 'fill-violet-600' : 'fill-emerald-500'
            }
          />
          <text x={-28} y={5} textAnchor="end" className="font-mono">
            {short(wallet)}
          </text>
        </g>
      ))}
      {receivers.map((wallet) => (
        <g
          key={wallet}
          transform={`translate(560 ${place(receivers, wallet)})`}
        >
          <circle r={9} className="fill-slate-300" />
          <text x={22} y={5} className="font-mono fill-slate-500">
            {short(wallet)}
          </text>
        </g>
      ))}
    </svg>
  )
}
