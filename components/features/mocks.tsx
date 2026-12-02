import { Icon } from '@/components/Icon';
import { DeepRun } from '@/components/landing/DeepRun';
import type { FeatureKey } from '@/lib/features';

/* The product picture on each feature page: the app's screens drawn in HTML
   with real works, so they stay sharp and accurate. Decorative for screen readers. */

const Window = ({ path, children }: { path: string; children: React.ReactNode }) => (
  <div className="fm" aria-hidden="true">
    <div className="fm-bar">
      <i />
      <i />
      <i />
      <span>citexiv.com{path}</span>
    </div>
    {children}
  </div>
);

const P = ({ n }: { n: string }) => <span className="fm-pp">{n}</span>;

function AssistantMock() {
  return (
    <Window path="/app/chat">
      <div className="fm-chat">
        <div className="fm-main">
          <div className="fm-q">Do street trees actually cool cities, and by how much?</div>
          <div className="fm-steps">
            <span><Icon name="check" /> Searched papers · 15 found</span>
            <span><Icon name="check" /> Searched the web · 5 pages</span>
            <span><Icon name="check" /> Read 2 papers</span>
          </div>
          <div className="fm-a">
            <p>
              Yes, measurably. Cities run several degrees warmer than the countryside around them <P n="1" />, and tree canopy is one of the most reliable ways to pull
              that back.
            </p>
            <p>
              A review of field studies found parks were about 1 °C cooler than built-up areas during the day <P n="2" />, and lighter roofs and pavements add to the
              effect <P n="3" />.
            </p>
          </div>
        </div>
        <div className="fm-side">
          <span className="fm-k">Sources · 3</span>
          {[
            ['Oke, T. R. (1982).', 'The energetic basis of the urban heat island.', 'Quarterly Journal of the Royal Meteorological Society'],
            ['Bowler, D. E., et al. (2010).', 'Urban greening to cool towns and cities.', 'Landscape and Urban Planning'],
            ['Akbari, H., et al. (2009).', 'Global cooling: increasing world-wide urban albedos.', 'Climatic Change'],
          ].map(([who, title, where], i) => (
            <div className="fm-ref" key={who}>
              <b>{i + 1}</b>
              <p>
                {who} {title} <i>{where}</i>
              </p>
            </div>
          ))}
        </div>
      </div>
    </Window>
  );
}

function ReaderMock() {
  return (
    <Window path="/app/read/…">
      <div className="fm-reader">
        <div className="fm-page">
          <div className="fm-sheet">
            <h4>Urban greening to cool towns and cities: A systematic review of the empirical evidence</h4>
            <p className="au">Bowler, Buyung-Ali, Knight &amp; Pullin · Landscape and Urban Planning, 2010</p>
            <p>Urban heat islands raise temperatures in cities above those of the surrounding countryside. Greening is often proposed as a way to reduce them.</p>
            <p>
              <mark>On average, an urban park was around 1 °C cooler than a non-green site in the day.</mark> Larger parks and those with more trees tended to be cooler.
            </p>
            <p>
              The evidence is mostly observational, and <mark className="blue">few studies measured effects beyond the boundary of the park.</mark>
            </p>
            <div className="fm-pg">
              <span>p. 4</span>
              <span>4 / 9</span>
            </div>
          </div>
        </div>
        <div className="fm-rside">
          <div className="fm-tabs">
            <span className="on">Chat</span>
            <span>Notes</span>
            <span>Details</span>
          </div>
          <div className="fm-rchat">
            <div className="fm-scope">
              <span className="on">This paper</span>
              <span>Assistant</span>
            </div>
            <div className="fm-q">How much cooler were parks, and is the evidence strong?</div>
            <div className="fm-a">
              Parks were about <b>1 °C cooler</b> than built-up sites during the day <P n="p. 4" />. The authors call the evidence mostly observational, and few studies
              looked beyond the park itself <P n="p. 4" /> <P n="p. 7" />.
            </div>
          </div>
          <div className="fm-input">Ask about this paper…</div>
        </div>
      </div>
    </Window>
  );
}

function ShelfMock() {
  const rows: [string, string, string, string, string?][] = [
    ['The energetic basis of the urban heat island', 'Oke · 1982 · Quarterly Journal of the Royal Meteorological Society', 'Done', 'done', 'theory'],
    ['Urban greening to cool towns and cities', 'Bowler et al. · 2010 · Landscape and Urban Planning', 'Reading', 'reading', 'method'],
    ['Local climate zones for urban temperature studies', 'Stewart & Oke · 2012 · Bulletin of the American Meteorological Society', 'To read', 'todo'],
    ['Global cooling: increasing world-wide urban albedos', 'Akbari et al. · 2009 · Climatic Change', 'To read', 'todo', 'to cite'],
  ];
  return (
    <Window path="/app/shelf">
      <div className="fm-shelf">
        <div className="fm-tabs fm-shelf-tabs">
          <span>All papers</span>
          <span className="on">Thesis</span>
          <span>Unsorted</span>
          <span className="fm-exp">
            <Icon name="download" /> Export
          </span>
        </div>
        <div className="fm-scopebar">
          <span>Ch. 2 · Urban heat</span>
          <span>Ch. 3 · Health</span>
          <span className="fm-chipq">Open access</span>
          <span className="fm-chipq">Since 2020</span>
        </div>
        {rows.map(([t, m, s, k, tag]) => (
          <div className="fm-row" key={t}>
            <div>
              <b>{t}</b>
              <small>{m}</small>
            </div>
            {tag && <span className="fm-tag">{tag}</span>}
            <span className={`fm-st ${k}`}>{s}</span>
          </div>
        ))}
        <div className="fm-notice">
          <Icon name="alert" /> A paper on your shelf was retracted. <u>See the notice</u>
        </div>
      </div>
    </Window>
  );
}

function ExploreMock() {
  const cards: [string, string, boolean][] = [
    ['Urban greening to cool towns and cities: A systematic review of the empirical evidence', 'Bowler, Buyung-Ali, Knight & Pullin · 2010 · Landscape and Urban Planning', false],
    ['Local climate zones for urban temperature studies', 'Stewart & Oke · 2012 · Bulletin of the American Meteorological Society', true],
    ['The energetic basis of the urban heat island', 'Oke · 1982 · Quarterly Journal of the Royal Meteorological Society', false],
  ];
  return (
    <Window path="/app/papers">
      <div className="fm-explore">
        <div className="fm-search">
          <Icon name="search" /> urban heat island cooling
        </div>
        <div className="fm-ex-in">
          <div className="fm-facets">
            <b>Type</b>
            <span className="on">Article</span>
            <span>Review</span>
            <span>Preprint</span>
            <b>Access</b>
            <span>Has a free PDF</span>
            <span>Open access only</span>
            <b>Citations</b>
            <span className="on">100+</span>
          </div>
          <div className="fm-cards">
            {cards.map(([t, m, free]) => (
              <div className="fm-card" key={t}>
                <b>{t}</b>
                <small>{m}</small>
                <div className="fm-card-f">
                  {free && <span className="fm-free">Free PDF</span>}
                  <span>Read</span>
                  <span>Save</span>
                  <span>Cite</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Window>
  );
}

export function FeatureMock({ slug }: { slug: FeatureKey }) {
  if (slug === 'deep-research')
    return (
      <div className="fm-dark" aria-hidden="true">
        <DeepRun />
      </div>
    );
  if (slug === 'chat-with-pdf') return <ReaderMock />;
  if (slug === 'literature-review') return <ShelfMock />;
  if (slug === 'paper-search') return <ExploreMock />;
  return <AssistantMock />;
}
