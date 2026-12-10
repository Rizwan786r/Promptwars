import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('ResQ Swarm UI error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary" role="alert">
          <h1>ResQ Swarm AI encountered an interface error</h1>
          <p>Reload the dashboard. No dispatch or approval action was performed.</p>
          <button type="button" onClick={() => window.location.reload()}>Reload application</button>
        </main>
      )
    }
    return this.props.children
  }
}
