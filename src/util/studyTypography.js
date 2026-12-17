// Tailwind utilities only. Keep content opt-in and screen-only, including portals.
// Static strings let Tailwind discover every variant without a safelist or CSS rules.
export const STUDY_TYPOGRAPHY_CLASSES = [
  "[@media_screen]:[&_.study-copy]:min-w-0 [@media_screen]:[&_.study-copy]:max-w-full [@media_screen]:[&_.study-copy]:[overflow-wrap:anywhere]",
  "[@media_screen]:[&_.study-rich]:min-w-0 [@media_screen]:[&_.study-rich]:max-w-full [@media_screen]:[&_.study-rich]:[overflow-wrap:anywhere]",
  "[@media_screen]:[&_.study-surface]:min-w-0 [@media_screen]:[&_.study-surface]:max-w-full",
  "[@media_screen]:[&_.study-rich_:where(p,li,a,h2,h3,h4,blockquote)]:[overflow-wrap:anywhere]",
  "[@media_screen]:[&_.study-rich_:where(img,video,iframe)]:max-w-full [@media_screen]:[&_.study-rich_:where(img,video,iframe)]:h-auto",
  "[@media_screen]:[&_.study-rich_pre]:whitespace-pre-wrap [@media_screen]:[&_.study-rich_pre]:[overflow-wrap:anywhere]",
  "[@media_screen]:[&_.study-rich_table]:w-full [@media_screen]:[&_.study-rich_table]:table-fixed [@media_screen]:[&_.study-rich_:where(td,th)]:[overflow-wrap:anywhere]",
  // Compact reading uses a rem-based floor and keeps article headings distinct.
  "[@media_screen]:[&[data-study-text-size=small]_.study-copy]:text-sm [@media_screen]:[&[data-study-text-size=small]_.study-copy]:leading-normal",
  "[@media_screen]:[&[data-study-text-size=small]_.study-rich_:where(p,li,blockquote,h4)]:text-sm [@media_screen]:[&[data-study-text-size=small]_.study-rich_:where(p,li,blockquote,h4)]:leading-normal",
  "[@media_screen]:[&[data-study-text-size=small]_.study-copy.study-title]:text-base [@media_screen]:[&[data-study-text-size=small]_.study-rich_:where(h2,h3)]:text-base",
  "[@media_screen]:[&[data-study-text-size=larger]_.study-copy]:text-xl [@media_screen]:[&[data-study-text-size=largest]_.study-copy]:text-[1.375rem]",
  "[@media_screen]:[&[data-study-text-size=larger]_.study-copy]:leading-[1.75] [@media_screen]:[&[data-study-text-size=largest]_.study-copy]:leading-[1.75]",
  "[@media_screen]:[&[data-study-text-size=larger]_.study-rich_:where(p,li,h2,h3,h4,blockquote)]:text-xl [@media_screen]:[&[data-study-text-size=largest]_.study-rich_:where(p,li,h2,h3,h4,blockquote)]:text-[1.375rem]",
  "[@media_screen]:[&[data-study-text-size=larger]_.study-rich_:where(p,li,h2,h3,h4,blockquote)]:leading-[1.75] [@media_screen]:[&[data-study-text-size=largest]_.study-rich_:where(p,li,h2,h3,h4,blockquote)]:leading-[1.75]",
  "[@media_screen]:[&_.study-copy_:where(strong,span,a)]:text-[length:inherit] [@media_screen]:[&_.study-copy_:where(strong,span,a)]:leading-[inherit]",
  "[@media_screen]:[&_.study-rich_:where(p,li)_:where(strong,span,a)]:text-[length:inherit] [@media_screen]:[&_.study-rich_:where(p,li)_:where(strong,span,a)]:leading-[inherit]",
  "md:[@media_screen]:[&[data-study-text-size=larger]_.study-title]:text-2xl md:[@media_screen]:[&[data-study-text-size=largest]_.study-title]:text-2xl",
]
  .join(" ")
  .split(/\s+/);
