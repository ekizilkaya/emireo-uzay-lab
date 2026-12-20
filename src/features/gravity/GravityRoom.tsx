import { useSearchParams } from 'react-router-dom';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { WORLDS, findWorld, getWorld } from '../../data/worlds';
import { useStore } from '../../state/store';
import { DropTab } from './DropTab';
import './gravity.css';
import { JumpTab } from './JumpTab';

export default function GravityRoom() {
  const [params, setParams] = useSearchParams();
  const finds = useStore((s) => s.save.finds);
  const world = findWorld(params.get('dunya')) ?? getWorld('ay');
  const drop = params.get('sekme') === 'birak';
  const set = (w: string, d: boolean) => setParams({ dunya: w, ...(d ? { sekme: 'birak' } : {}) }, { replace: true });

  return (
    <div className="grav-page">
      <nav className="grav-worlds panel" data-tour="dunya-sec" aria-label="Dünyalar">
        {WORLDS.map((w) => (
          <button
            key={w.id}
            className={`grav-world ${w.id === world.id ? 'on' : ''}`}
            onClick={() => {
              play('whoosh');
              set(w.id, drop);
            }}
          >
            <img src={ballUrl(w.id)} alt="" />
            <span>{w.nameTr}</span>
            {finds[`dunya:${w.id}:zipla`] && <i title="Burada zıpladın">⭐</i>}
          </button>
        ))}
      </nav>
      <div className="grav-main">
        <div className="tabs" role="tablist">
          {[false, true].map((d) => (
            <button
              key={String(d)}
              role="tab"
              aria-selected={drop === d}
              className={`tab ${drop === d ? 'active' : ''}`}
              onClick={() => {
                play('click');
                set(world.id, d);
              }}
            >
              {d ? '🪶 Bırak' : '🦘 Zıpla'}
            </button>
          ))}
        </div>
        {drop ? <DropTab key={world.id} world={world} /> : <JumpTab key={world.id} world={world} />}
      </div>
    </div>
  );
}
