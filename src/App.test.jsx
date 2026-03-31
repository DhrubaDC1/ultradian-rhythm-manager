import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useRealTimers()
  })

  it('starts a focus session and persists it', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /start focus block/i }))

    expect(screen.getByRole('button', { name: /pause session/i })).toBeInTheDocument()
    expect(window.localStorage.getItem('sereneFocus.session')).toContain('"status":"running"')
  })

  it('opens settings interactions and changes the alert tone', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /open settings panel/i }))
    fireEvent.change(screen.getByRole('combobox', { name: /alert tone/i }), {
      target: { value: 'bell' }
    })

    expect(window.localStorage.getItem('sereneFocus.settings')).toContain('"alertTone":"bell"')
  })
})
