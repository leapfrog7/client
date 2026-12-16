import { pageFrame } from "../layout/pageFrame";
import { Component } from "react";
import PropTypes from "prop-types";

export default class PdfLoadBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(previous) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed)
      this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section
        role="alert"
        className={pageFrame + " rounded-xl border border-amber-200 bg-amber-50 py-4 text-sm text-amber-900"}
      >
        <h2 className="!font-sans !text-lg md:!text-xl font-semibold">
          This PDF tool could not load
        </h2>
        <p className="mt-2 text-sm md:text-base leading-5">
          Check your connection. You can switch to another available tool or
          reconnect and reload this page. Reloading clears files and settings
          from this tab; files on your device stay unchanged.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm md:text-base font-semibold"
        >
          Reload PDF tools
        </button>
      </section>
    );
  }
}
PdfLoadBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  resetKey: PropTypes.string,
};
