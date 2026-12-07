import { Component } from 'react';

export default class ExperimentErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected error inside experiment sandbox.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="uilab-sandbox-error" role="alert">
          <strong>Experiment Sandbox Error</strong>
          <p>{this.state.errorMessage}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
