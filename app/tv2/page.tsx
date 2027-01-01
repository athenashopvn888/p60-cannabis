"use client";

import SetbCard from "./SetbCard";
import { useCigaretteState } from "../components/CigaretteStateProvider";
import { readCigaretteTvHeader } from "../lib/cigDecision";
import { visibleTv2Cards } from "../lib/tvCigaretteBoard";
import { isNicotineItem } from "../tv/flashMessages";
import { CIGARETTE_FLASH_MESSAGE, isCigaretteFlashWindow } from "../tv/flashMessages";
import { useState, useEffect, useCallback, useRef } from "react";
import styles from "./tv2.module.css";
import HiringRibbon from "../components/HiringRibbon";
import TvStoreHeader from "../components/TvStoreHeader";
import { tvHiring } from "../lib/tvHiring";
import { formatBoardTime, readStockUpdatedAt } from "../lib/tvStockTime";
import TvThemeArtwork from "../tv-theme/TvThemeArtwork";
import { getTvTheme, getTvThemeVariables } from "../tv-theme/theme";
import {
  getTv2DaytimePromo,
  getCigaretteOfferPromo,
  isTv2Daytime,
  type Tv2DaytimePromo,
} from "./tv2Promos";
import FleetTvTakeover from "../components/fleet/FleetTvTakeover";
import { useFleetTvManifest } from "../components/fleet/useFleetTvManifest";
import { pickTv2Sheet } from "../lib/fleet/tv";

/* -- TYPES -- */
interface Item {
  sku: string; name: string; category: string;
  type?: string; thc?: string; mg?: string; price?: string; image?: string; isSale?: boolean; promoImage?: string | null;
}

/* -- CATEGORY CONFIG -- */
const CARD_CONFIG = [
  { id:"PREROLLS_ADDONS", title:"🔥 PREROLLS & ADD ONS", accent:"#dc2626", filter:(it:Item)=>it.category==="PREROLLS"||it.category==="ADD ONS", preset:"🔥 START SLOW · 2–3 PUFFS · WAIT 5 MIN" },
  { id:"VAPES",           title:"💨 VAPES",              accent:"#0284c7", filter:(it:Item)=>["VAPE PENS","VAPE DISPOSABLE"].includes(it.category), preset:"💨 1–2 PUFFS · WAIT 2–3 MIN · REPEAT" },
  { id:"EDIBLES",         title:"🍬 EDIBLES",            accent:"#7c3aed", filter:(it:Item)=>it.category==="EDIBLES", preset:"🍬 START SMALL · WAIT 45 MIN · THEN MORE" },
  { id:"CONCENTRATES",    title:"⚗️ CONCENTRATES",       accent:"#b45309", filter:(it:Item)=>it.category==="CONCENTRATES", preset:"⚠️ VERY STRONG · TINY AMOUNT · WAIT 10–15 MIN" },
  { id:"CIGARETTES",      title:"🚬 CIGARETTES",         accent:"#78350f", filter:(it:Item)=>it.category==="CIGARETTES", preset:"" },
  { id:"MAGIC",           title:"🍄 MAGIC & OTHERS",     accent:"#9333ea", filter:(it:Item)=>it.category==="MAGIC & OTHERS", preset:"🍫 START SMALL · WAIT 45 MIN · THEN MORE" },
];

/* -- HELPERS -- */
const fmtPrice = (v?:string) => { const s=String(v||"").trim(); if(!s)return""; return /^\$/.test(s)?s:"$"+s; };
const fmtTHC = (v?:string) => { const s=String(v||"").trim(); if(!s)return""; if(/^\d+(\.\d+)?%?$/.test(s)){const n=parseFloat(s);return(n<=1?Math.round(n*100):Math.round(n))+"%";}return s; };
const fmtMG = (v?:string) => { const s=String(v||"").trim(); if(!s)return""; if(/^\d+(\.\d+)?$/.test(s))return s+"mg"; return s; };

const hasCartonFlash = (item?: Item) =>
  item?.category === "CIGARETTES" &&
  item.promoImage === "CIG_2_FOR_5" &&
  Number(String(item.price || "").replace(/[^0-9.]/g, "")) === 25;

function CigarettePriceFlash({ carton, twoPack }: { carton: string; twoPack: string }) {
  return (
    <span className={styles.cigarettePriceFlash} aria-label={`${carton}, ${twoPack}`}>
      <span aria-hidden="true">{carton}</span>
      <span aria-hidden="true">{twoPack}</span>
    </span>
  );
}

/* -- ITEM CARD -- */
function ItemCard({ title, accent, items, hiIdx, preset, offerPromo, carton, twoPack, board }: {
  title:string; accent:string; items:Item[]; hiIdx:number; preset:string; offerPromo?:Tv2DaytimePromo;
  carton: string; twoPack: string; board?: string;
}) {
  const MAX = 10;
  const hiW = Math.min(hiIdx % Math.max(1, items.length), items.length - 1);
  const hi = items[hiW] || items[0];

  const prevRef = useRef<string>("");
  const [fadeImg, setFadeImg] = useState("");
  const [prevImg, setPrevImg] = useState("");
  useEffect(() => {
    if (hi?.image && hi.image !== prevRef.current) {
      setPrevImg(prevRef.current);
      setFadeImg(hi.image);
      prevRef.current = hi.image;
    }
  }, [hi?.image]);

  const topIdx = items.length > MAX ? Math.floor(hiIdx / MAX) * MAX % items.length : 0;
  const displayItems = items.length > MAX
    ? Array.from({length: MAX}, (_,i) => items[(topIdx+i)%items.length])
    : items.slice(0, MAX);

  const metaParts: string[] = [];
  if (hi?.type) metaParts.push(hi.type);
  if (hi?.thc) metaParts.push(fmtTHC(hi.thc));
  if (hi?.mg) metaParts.push(fmtMG(hi.mg));
  if (hi?.price) metaParts.push(fmtPrice(hi.price));

  return (
    <div className={`${styles.card} ${offerPromo ? styles.timedPromoCard : ""}`} data-cig-board={board} style={{"--accent":accent} as React.CSSProperties}>
      <div className={styles.cardHeader}>{title}</div>
      <div className={styles.cardMain}>
        {/* LEFT */}
        <div className={styles.mediaSide}>
          <div className={styles.mediaFrame}>
            <div className={styles.mediaViewport}>
              {prevImg && <img src={prevImg} alt="" className={`${styles.budImg} ${styles.budImgFadeOut}`} referrerPolicy="no-referrer" 
            onError={(e) => {
              const t = e.currentTarget;
              if (t.src.indexOf('r2.dev') !== -1 || t.src.indexOf('images.torontodispensaryhub.com') !== -1) {
                const filename = t.src.split('/').pop();
                t.src = 'https://athena-cannabis-images.vercel.app/products/' + filename;
              }
            }}
          />}
              {fadeImg && <img key={fadeImg} src={fadeImg} alt={hi?.name||""} className={`${styles.budImg} ${styles.budImgFadeIn}`} referrerPolicy="no-referrer" 
            onError={(e) => {
              const t = e.currentTarget;
              if (t.src.indexOf('r2.dev') !== -1 || t.src.indexOf('images.torontodispensaryhub.com') !== -1) {
                const filename = t.src.split('/').pop();
                t.src = 'https://athena-cannabis-images.vercel.app/products/' + filename;
              }
            }}
          />}
            </div>
          </div>
          <div className={styles.detailCard}>
            <div className={styles.detailAccent} style={{background:accent}} />
            <div className={styles.detailContent}>
              <div className={styles.detailTop}>
                {metaParts.map((p,i) => (
                  <span key={i}>
                    {i > 0 && <span className={styles.detailSep}> · </span>}
                    {p === fmtPrice(hi?.price) && hasCartonFlash(hi) ? (
                      <CigarettePriceFlash carton={carton} twoPack={twoPack} />
                    ) : (
                      <span className={p===fmtTHC(hi?.thc)?styles.detailThc:undefined} style={p===fmtPrice(hi?.price)?{fontWeight:900}:undefined}>{p}</span>
                    )}
                  </span>
                ))}
              </div>
              <div className={styles.detailName}>{hi?.name||""}</div>
              {preset && <div className={styles.detailPreset}>{preset}</div>}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className={styles.listSide}>
          <div className={styles.listHead}>
            <div className={styles.mh}>Item</div>
            <div className={styles.mh}>Price</div>
          </div>
          <div className={styles.listBody}>
            {displayItems.map((it,i) => {
              const isHi = i === (hiW % Math.max(1, displayItems.length));
              const hiStyle = isHi ? {
                borderColor:`color-mix(in srgb, ${accent} 70%, rgba(2,6,23,.18) 30%)`,
                boxShadow:`0 0 0 3px color-mix(in srgb, ${accent} 50%, transparent 50%), 0 8px 20px rgba(2,6,23,.18), 0 0 28px color-mix(in srgb, ${accent} 70%, transparent 30%)`
              } : undefined;
              return (
                <div key={it.sku+i} className={`${styles.row} ${isHi?styles.rowHi:""}`} style={hiStyle}>
                  <div className={styles.mcItem}>
                    {it.name}
                    {it.type && <span className={styles.submeta}> · {it.type}</span>}
                    {it.thc && <span className={styles.submeta}> · {fmtTHC(it.thc)}</span>}
                    {it.mg && <span className={styles.submeta}> · {fmtMG(it.mg)}</span>}
                  </div>
                  <div className={styles.mcPrice}>
                    {hasCartonFlash(it) ? <CigarettePriceFlash carton={carton} twoPack={twoPack} /> : fmtPrice(it.price)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {offerPromo && (
        <div className={styles.timedPromoOverlay} aria-label={offerPromo.alt}>
          <img
            src={offerPromo.src}
            alt={offerPromo.alt}
          />
        </div>
      )}
    </div>
  );
}

/* -- TICKER -- */
const TICKER_SLIDES = [
  "🔥 P60 Cannabis — 1938 Weston Rd, York",
  "Browse Current Flower Menu",
  "Open 24 hours daily",
  "Pre-Rolls · Edibles · Vapes · Concentrates",
  "ALL SALES ARE FINAL",
];

function VerticalTicker() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [exitIdx, setExitIdx] = useState(-1);
  const [showCigaretteFlash, setShowCigaretteFlash] = useState(() => isCigaretteFlashWindow());
  const slides = showCigaretteFlash ? [CIGARETTE_FLASH_MESSAGE, ...TICKER_SLIDES] : TICKER_SLIDES;

  useEffect(() => {
    const update = () => setShowCigaretteFlash(isCigaretteFlashWindow());
    const iv = setInterval(update, 60_000);
    return () => clearInterval(iv);
  }, []);
  useEffect(() => {
    const iv = setInterval(() => {
      setExitIdx(activeIdx);
      setActiveIdx(prev => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(iv);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx]);

  return (
    <div className={styles.ticker}>
      <div className={styles.tickerInner}>
        {slides.map((text, i) => (
          <div key={i} className={`${styles.tickerSlide} ${i===activeIdx?styles.tickerActive:""} ${i===exitIdx?styles.tickerExit:""}`}>
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -- MAIN TV2 PAGE -- */
function hideForDaytimeQuiet(item: Item, daytime: boolean) {
  if (!daytime) return false;
  if ((item.category || "").toUpperCase() === "CIGARETTES") return false;
  return isNicotineItem(item);
}

export default function TV2Page() {
  const seeded = useCigaretteState();
  const [tvCig, setTvCig] = useState({ show: seeded.tv, wording: seeded.wording });
  const fleetTv = useFleetTvManifest();
  const [sheetBroken, setSheetBroken] = useState<Record<string, { promo?: boolean; off?: boolean }>>({});
  const theme = getTvTheme(tvHiring?.store);
  const [bgUrl, setBgUrl] = useState("");
  useEffect(() => {
    fetch("https://athena-cannabis-images.vercel.app/backgrounds/list.json")
      .then(r => r.json())
      .then(data => {
        if (data && data.length) {
          const hourIndex = Math.floor(Date.now() / (3600 * 1000)) % data.length;
          setBgUrl(`https://athena-cannabis-images.vercel.app/backgrounds/${data[hourIndex]}`);
        }
      })
      .catch(err => console.warn("[BG] Load failed:", err));
  }, []);
  const [items, setItems] = useState<Item[]>([]);
  const [highlights, setHighlights] = useState<Record<string,number>>({});
  const [lastUpdate, setLastUpdate] = useState("");
  const [stockUpdated, setStockUpdated] = useState<string | null>(null);
  const [daytime, setDaytime] = useState(() => isTv2Daytime());
  const [promoElapsedMs, setPromoElapsedMs] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncDaytime = () => setDaytime(isTv2Daytime());
    syncDaytime();
    const iv = setInterval(syncDaytime, 60_000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const startedAt = performance.now();
    const updatePromos = () => setPromoElapsedMs(performance.now() - startedAt);
    updatePromos();
    const iv = setInterval(updatePromos, 250);
    return () => clearInterval(iv);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/tv-data?type=items", { cache: "no-store" });
      const data: Item[] = res.ok ? await res.json() : [];
      setTvCig(res.ok ? readCigaretteTvHeader(res.headers) : { show: false, wording: seeded.wording });
      setItems(data);
      setStockUpdated(readStockUpdatedAt(res, data));
      const hi: Record<string,number> = {};
      CARD_CONFIG.forEach(c => { hi[c.id] = 0; });
      setHighlights(previous => ({ ...hi, ...previous }));
      setLastUpdate(formatBoardTime(new Date()) || "");
    } catch (err) { console.warn("[TV2] Load failed:", err); }
  }, [seeded.wording]);

  const fitToScreen = useCallback(() => {
    if (!wrapRef.current) return;
    const W = window.innerWidth, H = window.innerHeight;
    const s = Math.min(W/3840, H/2160);
    const tx = Math.round((W - 3840*s)/2);
    const ty = Math.round((H - 2160*s)/2);
    wrapRef.current.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  }, []);

  useEffect(() => {
    const initialLoad = window.requestAnimationFrame(() => {
      void loadData();
      fitToScreen();
    });
    window.addEventListener("resize", fitToScreen);
    const refresh = setInterval(loadData, 60_000);
    return () => {
      window.cancelAnimationFrame(initialLoad);
      window.removeEventListener("resize", fitToScreen);
      clearInterval(refresh);
    };
  }, [loadData, fitToScreen]);

  useEffect(() => {
    if (!items.length) return;
    const interval = setInterval(() => {
      setHighlights(prev => {
        const next = {...prev};
        CARD_CONFIG.forEach(c => {
          const filtered = items.filter(c.filter);
          next[c.id] = ((prev[c.id]||0) + 1) % Math.max(1, filtered.length);
        });
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [items]);

  return (
    <div
      className={styles.tvPage}
      data-tv-themed={theme ? "true" : undefined}
      style={theme ? getTvThemeVariables(theme) : bgUrl ? { backgroundImage: `url(${bgUrl})`, backgroundSize: "cover" } : undefined}
    >
      <TvThemeArtwork theme={theme} />
      <div className={styles.wrap} ref={wrapRef}>
        <TvStoreHeader eyebrow="Secondary Menu Board" stockUpdated={stockUpdated} />

        {/* GRID */}
        <div className={styles.stage}>
          <HiringRibbon hiring={tvHiring} notice={tvCig.show ? tvCig.wording.tickerLine1 : null} />
          <div className={styles.grid}>
            {visibleTv2Cards(CARD_CONFIG, tvCig.show).map(card => {
              const isCig = card.id === "CIGARETTES";
              const filtered = items.filter(card.filter).filter((it) => !hideForDaytimeQuiet(it, daytime));
              const title = isCig ? tvCig.wording.tv2BoardTitle : card.title;
              const broken = sheetBroken[card.id] || {};
              const sheet = pickTv2Sheet(fleetTv.cards[card.id], {
                categoryOff: isCig && !tvCig.show,
                noItems: filtered.length === 0,
                promoBroken: Boolean(broken.promo),
                offBroken: Boolean(broken.off),
              });
              if (sheet) {
                const markBroken = () => setSheetBroken((prev) => ({ ...prev, [card.id]: { ...prev[card.id], [sheet.kind]: true } }));
                return (
                  <div key={card.id} className={styles.card} data-fleet-tv-card={card.id} data-fleet-tv-kind={sheet.kind} style={{"--accent":card.accent} as React.CSSProperties}>
                    <div className={styles.cardHeader}>{sheet.kind === "promo" ? "PROMO" : title}</div>
                    <div className={styles.promoMain}>
                      <div className={styles.promoViewport}>
                        <img
                          className={`${styles.promoImg} ${styles.promoActive}`}
                          src={sheet.image}
                          alt={sheet.alt}
                          referrerPolicy="no-referrer"
                          ref={(node) => { if (node?.complete && node.naturalWidth === 0) markBroken(); }}
                          onError={markBroken}
                        />
                      </div>
                    </div>
                  </div>
                );
              }
              const promo = isCig
                ? (filtered.length === 0 ? getTv2DaytimePromo("CIGARETTES", true, promoElapsedMs) : undefined)
                : getTv2DaytimePromo(card.id, daytime, promoElapsedMs);

              if (promo) {
                return (
                  <div
                    key={card.id}
                    className={styles.card}
                    data-promo-card={card.id}
                    style={{"--accent":card.accent} as React.CSSProperties}
                  >
                    <div className={styles.cardHeader}>PROMO</div>
                    <div className={styles.promoMain}>
                      <div className={styles.promoViewport}>
                        <img
                          className={`${styles.promoImg} ${styles.promoActive}`}
                          src={promo.src}
                          alt={promo.alt}
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            const target = event.currentTarget;
                            if (
                              promo.fallbackSrc &&
                              target.dataset.fallbackApplied !== "true"
                            ) {
                              target.dataset.fallbackApplied = "true";
                              target.src = promo.fallbackSrc;
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              }

              if (card.id === "CIGARETTES" && tvCig.show && filtered.length) {
                return <SetbCard postersOn={!daytime} key={card.id} title={title} items={filtered} />;
              }
              return (
                <ItemCard key={card.id} title={title} accent={card.accent}
                  items={filtered} hiIdx={highlights[card.id]||0} preset={card.preset}
                  carton={tvCig.wording.priceCarton} twoPack={tvCig.wording.priceTwoPack}
                  board={isCig ? "cigarettes" : undefined}
                  offerPromo={isCig && tvCig.show ? getCigaretteOfferPromo(daytime, promoElapsedMs) : undefined} />
              );
            })}
          </div>
        </div>
        
      </div>
      {lastUpdate ? <div className={styles.lastUpdated}>Refreshed {lastUpdate}</div> : null}
      <FleetTvTakeover promos={fleetTv.fullscreenPromos} />
    </div>
  );
}
