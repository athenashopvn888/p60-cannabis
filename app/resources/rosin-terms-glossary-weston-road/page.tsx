import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import styles from "./article.module.css";

const TITLE = "What Is Rosin? A Weston Road Glossary of Press, Live and Hash Rosin";
const CANONICAL = "https://www.p60cannabis.com/resources/rosin-terms-glossary-weston-road";
const PUBLISHED = "2026-12-20";
const META_DESCRIPTION =
  "If you've wondered what is rosin and why the terms multiply, P60 Cannabis at 1938 Weston Rd has a calm, glossary-style explainer for adults 19+.";

const BODY = `# What Is Rosin? A Weston Road Glossary of Press, Live and Hash Rosin

Last checked: October 25, 2026

Rosin has gone from niche to everywhere on concentrate menus, and it brings a whole vocabulary with it: flower rosin, hash rosin, live rosin, cold cure, jam. If you've wondered **what is rosin** and why the terms multiply, P60 Cannabis at 1938 Weston Rd has a calm, glossary-style explainer for adults 19+.

## What is rosin? The short definition

Rosin is a cannabis extract made with heat and pressure, without chemical solvents. Starting material is pressed between heated plates, and resin is squeezed out and collected. That's the defining feature: solventless, press-made.

## Glossary

**Flower rosin**: rosin pressed from dried flower.

**Hash rosin**: rosin pressed from hash (often ice water hash) rather than from flower.

**Live rosin**: rosin made from material that was frozen fresh after harvest rather than dried first. Usually pressed from hash made from that fresh-frozen material.

**Solventless**: made without chemical solvents. Rosin is solventless by definition.

**Cold cure**: a post-press resting step at cool temperatures that changes texture. A process word.

**Jam / badder / sauce**: texture words. They describe consistency, not quality or strength.

**Micron bags**: mesh filter bags used in pressing, rated by screen size.

## Where rosin sits on the label

Health Canada's label guide lists rosin in the cannabis extract class, along with hash, kief, resin, wax and shatter. On a legal rosin product, you'll see:

- Class: cannabis extract
- Net weight
- Total THC and Total CBD
- Ingredient list
- Lot number, packaging date and storage conditions

Ontario counts concentrates at 0.25 g per 1 g dried toward the 30 g public possession limit.

## Rosin vs resin: not a typo

| Term | How it's made |
|---|---|
| Rosin | Heat + pressure, no solvent |
| Live resin | Solvent extraction from fresh-frozen material |
| Resin (general) | The sticky trichome material itself |

One letter, different method. Always check the product name and class line.

## What the words don't tell you

None of these terms is a potency rating or an effect description. "Live" refers to the starting material, not to how a product performs. The label numbers are the facts.

## Storing rosin

Rosin is sensitive to heat. Keep it sealed, cool and away from light, in child-resistant packaging, out of reach of kids and pets.

## What is rosin made from? Starting materials compared

| Starting material | Resulting product | Note |
|---|---|---|
| Dried flower | Flower rosin | Pressed directly |
| Dry sift / kief | Sift rosin | Pressed from loose resin |
| Ice water hash | Hash rosin | Pressed from hash |
| Fresh-frozen material, made into hash | Live rosin | "Live" refers to the starting material |

In every row, the method is the same: heat plus pressure. What changes is what goes into the press.

## Solventless vs solvent-based, side by side

Extracts fall into two broad camps.

**Solventless**: kief, dry sift, ice water hash, rosin. Separation uses screens, water, heat or pressure.

**Solvent-based**: products like live resin, wax and shatter are generally made using a solvent to pull compounds out of plant material.

Both camps end up in the same legal class: cannabis extract. The method is a description, not a ranking.

## Texture words, one more pass

Rosin can look very different from jar to jar. Common texture words:

- **Jam**: thick, glossy, spoonable.
- **Badder / batter**: whipped, cake-frosting texture.
- **Sauce**: loose, more liquid.
- **Shatter-like**: glassy and brittle.

Texture comes from how the rosin was processed and rested after pressing. It isn't a measure of strength.

## The possession math

Ontario counts concentrates at 0.25 g per 1 g of dried cannabis toward the 30 g public limit. That means 1 g of rosin counts as 4 g dried, and 7.5 g of rosin alone reaches the limit.

## Q&A

**Is rosin the same as resin?** No. Rosin is pressed; "resin" usually refers to the raw trichome material or to solvent-made live resin.

**Does "live" mean fresher today?** No. It describes how the starting material was handled after harvest. Check the packaging date for when the product was packaged.

**Why do labels list ingredients for rosin?** Cannabis extracts carry an ingredient list under Canadian labelling rules.

## Related reading

If you're still learning flower terms, start with our guide to [AA vs AAA vs premium vs exotic](/resources/weed-flower-guides/aa-vs-aaa-vs-premium-vs-exotic), browse more terms in our [guides](/guides), or find store details on our [P60 store page](/weed-dispensary-york).

What is rosin? A pressed, solventless cannabis extract with a vocabulary all its own. P60 Cannabis is for adults 19 and over. Staff ask for ID from anyone who looks under 25.`;

if (!BODY.startsWith(`# ${TITLE}\n`)) {
  throw new Error("Article H1 does not match the required title");
}
if (!BODY.includes("Last checked: October 25, 2026")) {
  throw new Error("Article is missing the Last checked line");
}
const plainBody = BODY.replace(/\*\*/g, "");
if (!plainBody.includes(META_DESCRIPTION) || META_DESCRIPTION.length > 155) {
  throw new Error("Meta description must be one sentence from the intro, 155 characters or fewer");
}
const articleLinks = [...BODY.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
const allowedLinks = [
  "/resources/weed-flower-guides/aa-vs-aaa-vs-premium-vs-exotic",
  "/guides",
  "/weed-dispensary-york",
];
if (articleLinks.length !== allowedLinks.length || articleLinks.some((href) => !allowedLinks.includes(href))) {
  throw new Error("Article links must stay limited to the three body links");
}

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  mainEntityOfPage: CANONICAL,
  url: CANONICAL,
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  author: {
    "@type": "Organization",
    name: "P60 Cannabis",
  },
  publisher: {
    "@type": "Organization",
    name: "P60 Cannabis",
  },
  description: META_DESCRIPTION,
};

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: META_DESCRIPTION,
  alternates: { canonical: CANONICAL },
  robots: { index: true, follow: true },
  openGraph: {
    type: "article",
    title: TITLE,
    description: META_DESCRIPTION,
    url: CANONICAL,
    siteName: "P60 Cannabis",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: META_DESCRIPTION,
  },
};

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\((\/[^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1] && match[2]) {
      nodes.push(
        <a key={`${keyPrefix}-a-${index}`} href={match[2]}>
          {match[1]}
        </a>,
      );
    } else if (match[3]) {
      nodes.push(<strong key={`${keyPrefix}-s-${index}`}>{match[3]}</strong>);
    } else if (match[4]) {
      nodes.push(<em key={`${keyPrefix}-e-${index}`}>{match[4]}</em>);
    }
    last = match.index + match[0].length;
    index += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function renderBody(markdown: string) {
  return markdown
    .trim()
    .split(/\n\n+/)
    .map((block, index) => {
      const key = `block-${index}`;
      if (block.startsWith("# ")) {
        return <h1 key={key} dangerouslySetInnerHTML={{ __html: block.slice(2) }} />;
      }
      if (block.startsWith("## ")) {
        return <h2 key={key}>{renderInline(block.slice(3), key)}</h2>;
      }
      if (block.startsWith("|")) {
        const rows = block
          .split("\n")
          .filter((line) => !/^\|\s*-+/.test(line))
          .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
        const [head, ...bodyRows] = rows;
        return (
          <div key={key} className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  {head.map((cell, cellIndex) => (
                    <th key={`${key}-h-${cellIndex}`} scope="col">
                      {cell ? renderInline(cell, `${key}-h-${cellIndex}`) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, rowIndex) => (
                  <tr key={`${key}-r-${rowIndex}`}>
                    {row.map((cell, cellIndex) => (
                      <td key={`${key}-c-${rowIndex}-${cellIndex}`}>
                        {renderInline(cell, `${key}-c-${rowIndex}-${cellIndex}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      const lines = block.split("\n");
      if (lines.every((line) => line.startsWith("- "))) {
        return (
          <ul key={key}>
            {lines.map((line, lineIndex) => (
              <li key={`${key}-li-${lineIndex}`}>{renderInline(line.slice(2), `${key}-li-${lineIndex}`)}</li>
            ))}
          </ul>
        );
      }
      if (lines.every((line) => /^\d+\. /.test(line))) {
        return (
          <ol key={key}>
            {lines.map((line, lineIndex) => (
              <li key={`${key}-ol-${lineIndex}`}>
                {renderInline(line.replace(/^\d+\. /, ""), `${key}-ol-${lineIndex}`)}
              </li>
            ))}
          </ol>
        );
      }
      return <p key={key}>{renderInline(block, key)}</p>;
    });
}

export default function RosinTermsGlossaryWestonRoadPage() {
  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <article className={styles.article}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
          />
          {renderBody(BODY)}
        </article>
      </main>
      <Footer />
    </>
  );
}
