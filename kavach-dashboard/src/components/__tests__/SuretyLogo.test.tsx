import React from 'react'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'
import SuretyLogo, { SuretyIconOnly } from '../SuretyLogo'

// Mock the theme context hook
jest.mock('@/lib/theme-context', () => ({
  useTheme: () => ({ isDark: false })
}))

describe('SuretyLogo', () => {
  it('renders without crashing', () => {
    const { container } = render(<SuretyLogo />)
    expect(container.firstChild).toBeTruthy()
  })

  it('renders with large size', () => {
    const { container } = render(<SuretyLogo size="lg" />)
    expect(container.firstChild).toBeTruthy()
  })

  it('renders without text and animation', () => {
    const { container } = render(<SuretyLogo showText={false} animate={false} />)
    expect(container.firstChild).toBeTruthy()
  })
})

describe('SuretyIconOnly', () => {
  it('renders without crashing', () => {
    const { container } = render(<SuretyIconOnly />)
    expect(container.firstChild).toBeTruthy()
  })
})
