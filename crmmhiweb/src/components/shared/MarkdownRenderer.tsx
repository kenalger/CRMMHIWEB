import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn('markdown-prose', className)}>
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => (
          <h1 className="text-xl font-bold tracking-tight mt-6 mb-3 first:mt-0 pb-2 border-b">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-lg font-bold tracking-tight mt-6 mb-3 first:mt-0 pb-2 border-b">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-base font-semibold mt-5 mb-2 first:mt-0">
            {children}
          </h3>
        ),
        h4: ({ children }) => (
          <h4 className="text-sm font-semibold mt-4 mb-1.5 first:mt-0">
            {children}
          </h4>
        ),
        p: ({ children }) => (
          <p className="text-sm leading-relaxed mb-3 last:mb-0 text-foreground/90">
            {children}
          </p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-foreground">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="italic text-muted-foreground">{children}</em>
        ),
        ul: ({ children }) => (
          <ul className="text-sm space-y-1.5 mb-3 ml-1 list-none">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="text-sm space-y-1.5 mb-3 ml-1 list-none counter-reset-item">
            {children}
          </ol>
        ),
        li: ({ children }) => (
          <li className="relative pl-5 text-foreground/90 leading-relaxed before:content-[''] before:absolute before:left-0 before:top-[9px] before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary/40">
            {children}
          </li>
        ),
        table: ({ children }) => (
          <div className="my-4 overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-muted/60 border-b">
            {children}
          </thead>
        ),
        tbody: ({ children }) => (
          <tbody className="divide-y">
            {children}
          </tbody>
        ),
        tr: ({ children }) => (
          <tr className="transition-colors hover:bg-muted/30">
            {children}
          </tr>
        ),
        th: ({ children }) => (
          <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="px-3 py-2.5 text-sm whitespace-nowrap">
            {children}
          </td>
        ),
        hr: () => (
          <hr className="my-5 border-border" />
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-3 border-primary/30 pl-4 my-3 text-muted-foreground italic">
            {children}
          </blockquote>
        ),
        code: ({ children, className: codeClassName }) => {
          const isInline = !codeClassName
          if (isInline) {
            return (
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground/80">
                {children}
              </code>
            )
          }
          return (
            <code className="block rounded-lg bg-muted p-4 text-xs font-mono overflow-x-auto my-3">
              {children}
            </code>
          )
        },
        a: ({ children, href }) => (
          <a href={href} className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors" target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
    </div>
  )
}
