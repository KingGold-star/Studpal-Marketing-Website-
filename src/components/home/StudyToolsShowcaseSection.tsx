import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HOME_STUDY_TOOLS, StudyToolShowcaseItem } from '../../config/homeData';
import { Container } from '../ui/Container';
import { PhoneFrame } from '../ui/PhoneFrame';
import { Section } from '../ui/Section';
import { trackFeatureCtaClick } from '../../analytics/events';

export function StudyToolsShowcaseSection() {
  const [activeToolId, setActiveToolId] = useState<StudyToolShowcaseItem['id']>(
    HOME_STUDY_TOOLS.items[0].id
  );

  const activeTool =
    HOME_STUDY_TOOLS.items.find((item) => item.id === activeToolId) ||
    HOME_STUDY_TOOLS.items[0];

  const handleSelectTool = (toolId: StudyToolShowcaseItem['id']) => {
    setActiveToolId(toolId);
    const selected = HOME_STUDY_TOOLS.items.find((item) => item.id === toolId);
    trackFeatureCtaClick({
      featureName: toolId,
      buttonText: selected?.tabLabel || toolId,
      ctaLocation: 'home_study_tools_tabs',
    });
  };

  return (
    <Section
      tone="soft"
      spacing="default"
      withTopBorder
      aria-labelledby="home-study-tools-heading"
    >
      <Container className="space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3.5">
          <h2
            id="home-study-tools-heading"
            className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0F] leading-[1.1]"
          >
            {HOME_STUDY_TOOLS.heading}
          </h2>
          <p className="studpal-lead text-base sm:text-[17px] max-w-[56ch] mx-auto">
            {HOME_STUDY_TOOLS.supportingText}
          </p>
        </div>

        {/* Interactive Feature Tabs */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="StudPal study tools preview"
            className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] studpal-soft-shadow"
          >
            {HOME_STUDY_TOOLS.items.map((tool) => {
              const isSelected = tool.id === activeTool.id;
              return (
                <button
                  key={tool.id}
                  id={`home-tool-tab-${tool.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`home-tool-panel-${tool.id}`}
                  onClick={() => handleSelectTool(tool.id)}
                  className={[
                    'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]',
                    isSelected
                      ? 'bg-[#2D62FF] text-white studpal-primary-shadow studpal-btn-hover-primary'
                      : 'text-[#525866] hover:text-[#2D62FF] hover:bg-[#F5F8FF]',
                  ].join(' ')}
                >
                  {tool.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Study Tool Panel */}
        <div
          id={`home-tool-panel-${activeTool.id}`}
          role="tabpanel"
          aria-labelledby={`home-tool-tab-${activeTool.id}`}
          className="rounded-[32px] bg-[#FFFFFF] border border-[#E8ECF4] p-7 sm:p-10 lg:p-12 studpal-soft-shadow"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Authentic App Screen Preview */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3.5">
              <PhoneFrame
                src={activeTool.screenshot.src}
                alt={activeTool.screenshot.alt}
                width={activeTool.screenshot.width}
                height={activeTool.screenshot.height}
                size="md"
                loading="lazy"
              />
              <p className="text-xs text-[#8F95A5] text-center">
                {activeTool.secondaryCaption}
              </p>
            </div>

            {/* Workflow Explanation & Verified Highlights */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0F] leading-[1.14]">
                  {activeTool.title}
                </h3>
                <p className="studpal-lead text-base max-w-[52ch]">
                  {activeTool.description}
                </p>
              </div>

              <ul className="divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
                {activeTool.highlights.map((highlight) => (
                  <li key={highlight} className="py-3.5 flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="text-sm sm:text-base text-[#0B0B0F] leading-snug">
                      {highlight}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
