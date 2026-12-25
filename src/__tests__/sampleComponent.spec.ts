import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from '../App'

afterEach(cleanup)

function add(left: number, right: number): number {
  return left + right
}

describe('sample function', () => {
  it('adds two numbers', () => {
    expect(add(2, 3)).toBe(5)
  })
})

describe('sample component', () => {
  it('increments the counter when its button is clicked', () => {
    render(createElement(App))

    fireEvent.click(screen.getByRole('button', { name: 'Count is 0' }))

    expect(
      screen.getByRole('button', { name: 'Count is 1' }),
    ).toBeInTheDocument()
  })
})
