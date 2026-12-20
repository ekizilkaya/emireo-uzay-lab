import { Component, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

/** Bir atölye beklenmedik bir hatayla durursa bütün oyun boş kalmasın */
export class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page-failed">
        <span>🛠️</span>
        <h2>Nova bir kabloya takıldı!</h2>
        <p>Bu oda bir an durdu. Keşiflerin kayıtlı, hiçbir şey kaybolmadı.</p>
        <button className="btn btn-primary btn-big" onClick={() => this.setState({ failed: false })}>
          Yeniden dene
        </button>
      </div>
    );
  }
}

export function PageGuard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Boundary key={pathname.split('/')[1]}>{children}</Boundary>;
}
