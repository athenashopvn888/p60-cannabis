"use client";

import { useEffect, useState } from "react";
import { mixMatch, posterIndex, visibleRows, type BoardItem } from "./setbOffer";
import s from "./SetbCard.module.css";

const posters = [
  { src: "https://pub-eb3e1fe18a43477eabc885cfb791d97c.r2.dev/products/luxury_mix_match_600_web.webp", alt: "Mix and match two packs for $5, carton $25" },
  { src: "https://pub-eb3e1fe18a43477eabc885cfb791d97c.r2.dev/products/marlboro_belmont_600x600.webp", alt: "Marlboro and Belmont $10 per pack" },
];

export default function SetbCard({ items, title, postersOn = true }: { postersOn?: boolean; items: BoardItem[]; title: string }) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const timer = window.setInterval(() => setMs(performance.now() - start), 500);
    return () => window.clearInterval(timer);
  }, []);

  const rows = visibleRows(items, ms);
  const current = rows.find(row => row.selected)?.item;
  if (!current) return null;
  const poster = postersOn ? posters[posterIndex(items, ms)] : undefined;
  return (
    <div className={s.card} data-cig-board="cigarettes" data-setb-card="v38">
      <div className={s.title}>{title}</div>
      <div className={s.body}>
        <div className={s.left}>
          <div className={s.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {current.image && <img key={current.image} src={current.image} alt={current.name} referrerPolicy="no-referrer" onError={e => { e.currentTarget.hidden = true; }} />}
          </div>
          <div className={s.detail}>
            {mixMatch(current) ? <>
              <div>MIX &amp; MATCH ANY BRAND!</div>
              <div className={s.big}><span>2 PACKS<small>FOR</small></span><strong>$5</strong></div>
            </> : <><strong>{current.price}</strong><div>{current.name}</div></>}
          </div>
        </div>
        <div className={s.list}>
          <div className={s.head}><span>ITEM</span><span>PRICE</span></div>
          {rows.map(({item, selected}) => (
            <div key={item.sku} className={s.row} data-sku={item.sku} data-selected={selected} data-deal={mixMatch(item)}>
              <div className={s.name}><span>{item.name}</span>{mixMatch(item) && <small>2-PACK MIX &amp; MATCH</small>}</div>
              <strong>{mixMatch(item) ? "2 FOR $5" : item.price}</strong>
            </div>
          ))}
        </div>
        {/* A failed poster must leave the actual products visible. */}
        {poster && <div className={s.poster} key={poster.src}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster.src} alt={poster.alt} referrerPolicy="no-referrer"
            ref={node => { if (node?.complete && node.naturalWidth) node.parentElement?.setAttribute("data-ready","true"); }}
            onLoad={e => e.currentTarget.parentElement?.setAttribute("data-ready","true")} />
        </div>}
      </div>
    </div>
  );
}
