import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import '@fontsource-variable/plus-jakarta-sans';
import HeaderMenu from '../component/HomePage/Header/HeaderMenu';
import Footer from '../component/HomePage/Footer/Footer';
import s from './StoreLayout.module.scss';

export default function StoreLayout() {
  const [light, setLight] = useLocalStorage('dgs-light', false);
  const { key, hash } = useLocation();
  const navigation = useNavigationType();
  const scrollPositions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const positions = scrollPositions.current;
    const saved = positions.get(key);
    if (navigation === 'POP' && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'instant' });
    } else if (navigation !== 'REPLACE') {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const save = () => positions.set(key, window.scrollY);
    save();
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [hash, key, navigation]);

  return (
    <div className={s.store} data-light={light}>
      <a href="#konten" className={s.skip}>Langsung ke konten</a>
      <HeaderMenu light={light} toggleTheme={() => setLight(!light)} />
      <main id="konten" className={s.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
