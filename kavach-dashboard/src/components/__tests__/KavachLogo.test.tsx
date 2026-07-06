import React from 'react'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'
import KavachLogo from '../KavachLogo'

// Mock the theme context hook
jest.mock('@/lib/theme-context', () => ({
  useTheme: () => ({ isDark: false })
}))

describe('KavachLogo', () => {
  it('renders without crashing', () => {
    const { container } = render(<KavachLogo />)
    expect(container.firstChild).toBeTruthy()
  })
})
