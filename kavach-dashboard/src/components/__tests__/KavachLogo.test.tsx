import React from 'react'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'
import KavachLogo, { KavachIconOnly } from '../KavachLogo'

// Mock the theme context hook
jest.mock('@/lib/theme-context', () => ({
  useTheme: () => ({ isDark: false })
}))

describe('KavachLogo', () => {
  it('renders without crashing', () => {
    const { container } = render(<KavachLogo />)
    expect(container.firstChild).toBeTruthy()
  })

  it('renders with large size', () => {
    const { container } = render(<KavachLogo size="lg" />)
    expect(container.firstChild).toBeTruthy()
  })

  it('renders without text and animation', () => {
    const { container } = render(<KavachLogo showText={false} animate={false} />)
    expect(container.firstChild).toBeTruthy()
  })
})

describe('KavachIconOnly', () => {
  it('renders without crashing', () => {
    const { container } = render(<KavachIconOnly />)
    expect(container.firstChild).toBeTruthy()
  })
})
