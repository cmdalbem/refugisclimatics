import { useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import type { Shelter } from '../types';
import { useTranslation } from 'react-i18next';
import { TYPOLOGY_ICONS, DEFAULT_ICON, microrefugisFaqUrl } from '../constants';
import { useIsMobile } from '../hooks/useIsMobile';
import PinIcon from './PinIcon';

const MICROREFUGIS_TYPOLOGY = 'Microrefugis';
const RARE_TYPOLOGY_MAX = 9;

interface Props {
  shelters: Shelter[];
  activeTypology: string;
  onTypologyChange: (typology: string) => void;
}

export default function FilterBar({ shelters, activeTypology, onTypologyChange }: Props) {
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();
  const mappable = shelters.filter(
    s => typeof s.lat === 'number' && typeof s.lon === 'number',
  );
  const typologyCounts: Record<string, number> = {};
  mappable.forEach(s => {
    if (s.typology) typologyCounts[s.typology] = (typologyCounts[s.typology] ?? 0) + 1;
  });
  const typologies = Object.keys(typologyCounts).sort(
    (a, b) => typologyCounts[b] - typologyCounts[a],
  );
  const [expanded, setExpanded] = useState(false);
  const rareTypologies = typologies.filter(
    typology => typologyCounts[typology] <= RARE_TYPOLOGY_MAX,
  );
  const visibleTypologies = expanded
    ? typologies
    : typologies.filter(
        typology =>
          typologyCounts[typology] > RARE_TYPOLOGY_MAX || typology === activeTypology,
      );
  const hiddenCount = rareTypologies.filter(typology => typology !== activeTypology).length;

  return (
    <Tooltip.Provider delayDuration={250}>
      <div id="filter-bar">
        <ul id="typology-list">
          <li
            className="pill"
            onClick={() => onTypologyChange('')}
          >
            <span>{t('filterBar.all')}</span>
            <span className="pill-count">{mappable.length}</span>
          </li>
          {visibleTypologies.map(typology => {
            const iconName = TYPOLOGY_ICONS[typology] ?? DEFAULT_ICON;
            const isMicrorefugis = typology === MICROREFUGIS_TYPOLOGY;
            const isActive = activeTypology === typology;
            const pillClassName = `pill${isActive ? ' active' : ''}`;

            if (isMicrorefugis && !isMobile) {
              return (
                <Tooltip.Root key={typology}>
                  <Tooltip.Trigger asChild>
                    <li
                      className={pillClassName}
                      onClick={() => onTypologyChange(typology)}
                    >
                      <PinIcon name={iconName} size={15} />
                      <span>{t(`typology.${typology}`, { defaultValue: typology })}</span>
                      <InfoIcon className="pill-info" size={15} weight="bold" aria-hidden />
                      <span className="pill-count">{typologyCounts[typology]}</span>
                    </li>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="pill-tooltip"
                      side="top"
                      sideOffset={8}
                      collisionPadding={12}
                    >
                      <p className="pill-tooltip-text">{t('typologyTooltip.microrefugis')}</p>
                      <a
                        className="pill-tooltip-link"
                        href={microrefugisFaqUrl(i18n.language)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t('typologyTooltip.microrefugisFaqLink')}
                      </a>
                      <Tooltip.Arrow asChild>
                        <span className="pill-tooltip-arrow">
                          <span className="pill-tooltip-arrow-shape" aria-hidden="true" />
                        </span>
                      </Tooltip.Arrow>
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              );
            }

            return (
              <li
                key={typology}
                className={pillClassName}
                onClick={() => onTypologyChange(typology)}
              >
                <PinIcon name={iconName} size={15} />
                <span>{t(`typology.${typology}`, { defaultValue: typology })}</span>
                <span className="pill-count">{typologyCounts[typology]}</span>
              </li>
            );
          })}
          {(expanded ? rareTypologies.length > 0 : hiddenCount > 0) && (
            <li
              className="pill"
              onClick={() => setExpanded(value => !value)}
              aria-expanded={expanded}
              aria-label={
                expanded
                  ? t('filterBar.lessAria')
                  : t('filterBar.moreAria', { count: hiddenCount })
              }
            >
              <span>{expanded ? t('filterBar.less') : t('filterBar.more')}</span>
              {!expanded && <span className="pill-count">{hiddenCount}</span>}
            </li>
          )}
        </ul>
      </div>
    </Tooltip.Provider>
  );
}
