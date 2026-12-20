import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import { useTranslation } from 'react-i18next';

interface Props {
  variant?: 'on-gradient' | 'mobile';
  onClick: () => void;
}

export default function InfoButton({ variant = 'on-gradient', onClick }: Props) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className={`info-button info-button--${variant}`}
      onClick={onClick}
      aria-label={t('infoButton.ariaLabel')}
    >
      <InfoIcon size={20} weight="regular" aria-hidden />
    </button>
  );
}
