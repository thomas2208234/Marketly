import clsx from 'clsx'

type MarketOrbProps = {
  size?: 'sm' | 'lg'
  active?: boolean
}

export function MarketOrb({ size = 'sm', active = false }: MarketOrbProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx('market-orb shrink-0 rounded-full', size === 'lg' ? 'size-28' : 'size-8', active && 'market-orb-active')}
    />
  )
}
