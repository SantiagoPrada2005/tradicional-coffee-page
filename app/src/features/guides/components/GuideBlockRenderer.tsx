import React from 'react';
import { Link } from 'react-router-dom';
import type { GuideBlock } from '@/data/guides-content';

const isSafeHref = (href: string): boolean =>
  (href.startsWith('/') && !href.startsWith('//')) || href.startsWith('https://');

interface GuideBlockRendererProps {
  blocks: GuideBlock[];
}

export const GuideBlockRenderer: React.FC<GuideBlockRendererProps> = ({ blocks }) => (
  <div className="space-y-5">
    {blocks.map((block, index) => {
      if (block.type === 'paragraph') {
        return (
          <p
            key={index}
            className="text-white/80 text-base leading-relaxed text-pretty"
          >
            {block.text}
          </p>
        );
      }

      if (block.type === 'list') {
        return (
          <ul key={index} className="space-y-3 pl-5 list-disc marker:text-[#D4B88E]">
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx} className="text-white/80 text-base leading-relaxed text-pretty">
                {item.title && (
                  <strong className="text-[#F4EDDF] font-semibold">{item.title}: </strong>
                )}
                {item.text}
              </li>
            ))}
          </ul>
        );
      }

      if (block.type === 'spot') {
        return (
          <div
            key={index}
            className="rounded-2xl border border-white/10 bg-[#241710]/90 p-5 md:p-6 space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display italic text-2xl text-[#D4B88E] leading-snug">
                {block.name}
              </h3>
              {block.distanceNote && (
                <span className="font-modern text-[10px] font-bold uppercase tracking-[0.2em] text-[#B89B72]">
                  {block.distanceNote}
                </span>
              )}
            </div>
            <p className="text-white/80 text-sm md:text-base leading-relaxed text-pretty">
              {block.summary}
            </p>
            {block.tip && (
              <p className="pt-1 text-xs md:text-sm text-[#D4B88E]/90 leading-relaxed">
                <strong className="font-semibold text-[#F4EDDF]">Consejo: </strong>
                {block.tip}
              </p>
            )}
          </div>
        );
      }

      if (block.type === 'callout') {
        const showCta = block.cta && isSafeHref(block.cta.href);
        return (
          <aside
            key={index}
            className="rounded-2xl border border-[#D4B88E]/30 bg-[#3A2818]/45 p-5 md:p-6 space-y-3"
          >
            <p className="font-modern text-[10px] font-bold uppercase tracking-[0.28em] text-[#D4B88E]">
              {block.label}
            </p>
            <p className="text-white/85 text-sm md:text-base leading-relaxed text-pretty">
              {block.text}
            </p>
            {showCta && block.cta && (
              block.cta.href.startsWith('https://') ? (
                <a
                  href={block.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-modern text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B88E] underline underline-offset-4 hover:text-white transition-colors"
                >
                  {block.cta.label}
                </a>
              ) : (
                <Link
                  to={block.cta.href}
                  className="inline-block font-modern text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B88E] underline underline-offset-4 hover:text-white transition-colors"
                >
                  {block.cta.label}
                </Link>
              )
            )}
          </aside>
        );
      }

      return null;
    })}
  </div>
);
