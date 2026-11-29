// Single entry point for every button-shaped control in the app. Wraps
// SpecularButton with the app's own two brand colors so every call site
// stays a one-line swap from the old <button className="btn btn-x">.
import type { MouseEventHandler, ReactNode } from 'react'
import SpecularButton from './SpecularButton'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary'

const PALETTE: Record<ButtonVariant, { tint: string; textColor: string; lineColor: string; baseColor: string }> = {
  primary: { tint: '#0041ca', textColor: '#ffffff', lineColor: '#ffffff', baseColor: '#0033a3' },
  secondary: { tint: '#f0d7ff', textColor: '#1a1a1a', lineColor: '#1a1a1a', baseColor: '#e4e4d0' },
}

export interface ButtonProps {
  children: ReactNode
  variant?: ButtonVariant
  href?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit' | 'reset'
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>
  disabled?: boolean
  className?: string
}

export default function Button({ children, variant = 'primary', href, target, rel, type = 'button', onClick, disabled, className = '' }: ButtonProps) {
  const colors = PALETTE[variant]
  return (
    <SpecularButton
      href={href}
      target={target}
      rel={rel}
      type={type}
      onClick={onClick}
      disabled={disabled}
      size={variant === 'primary' ? 'lg' : 'md'}
      radius={999}
      tint={colors.tint}
      tintOpacity={0.96}
      textColor={colors.textColor}
      lineColor={colors.lineColor}
      baseColor={colors.baseColor}
      className={`app-btn app-btn--${variant} ${className}`.trim()}
    >
      {children}
    </SpecularButton>
  )
}
