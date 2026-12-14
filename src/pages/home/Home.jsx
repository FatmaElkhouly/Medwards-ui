import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HOME_CSS, HOME_HTML } from './homeMarkup.js';

// Public home page. "Start free demo" buttons open the demo (/demo) without reloading the app.
export default function Home() {
  const navigate = useNavigate();
  useEffect(() => {
    const prev = { title: document.title, lang: document.documentElement.lang, dir: document.documentElement.dir };
    document.title = 'MedWards — Medical field sales management by Zapwards';
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    return () => { document.title = prev.title; document.documentElement.lang = prev.lang; document.documentElement.dir = prev.dir; };
  }, []);
  const onClick = (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/') && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(href);
      window.scrollTo(0, 0);
    }
  };
  return (
    <div className="home">
      <style>{HOME_CSS}</style>
      {/* eslint-disable-next-line react/no-danger */}
      <div onClick={onClick} dangerouslySetInnerHTML={{ __html: HOME_HTML }} />
    </div>
  );
}
