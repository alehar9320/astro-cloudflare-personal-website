import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { fetchDirectNotFound, isDirectNotFoundPath } from '../direct-not-found';
import { toVisitorChangelogTitle, toVisitorRelease } from '../utils/visitor-changelog';

const files = [
  'src/pages/biography.astro',
  'src/pages/work.astro',
  'src/components/MainHead.astro',
  'public/llms.txt',
  'src/pages/api/chat.ts',
];

describe('identity copy', () => {
  const sources = files.map((path) => ({
    path,
    text: readFileSync(path, 'utf8'),
  }));

  it('does not use Strategic Product Leader in about, biography, meta, llms.txt, or the twin prompt', () => {
    for (const { path, text } of sources) {
      expect(text.toLowerCase(), path).not.toContain('strategic product leader');
      expect(text.toLowerCase(), path).not.toContain('strategic product leadership');
    }
  });

  it('uses Product Manager, Developer Experience as the title', () => {
    for (const { path, text } of sources) {
      expect(text, path).toContain('Product Manager, Developer Experience');
    }
  });

  it('does not mint unverifiable metrics on Biography, Work, or the twin', () => {
    const work = sources.find((s) => s.path.endsWith('work.astro'))!.text;
    const twin = sources.find((s) => s.path.endsWith('chat.ts'))!.text;
    const bio = sources.find((s) => s.path.endsWith('biography.astro'))!.text;
    for (const { path, text } of sources) {
      expect(text, path).not.toContain('multi-million');
      expect(text, path).not.toContain('several millions');
      expect(text, path).not.toContain('Strategic Product Management');
    }
    expect(bio).not.toContain('autonomous industrial AI');
    expect(bio).not.toContain('mailto:');
    expect(bio).toContain('/work/ifs-design-system/');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).toContain('class="timeline"');
    expect(work).toContain('Product Manager, Developer Experience');
    expect(bio).toContain('Product Manager, Developer Experience at IFS.');
    expect(bio).not.toContain('Explore the professional journey');
    expect(bio).not.toContain('No new numbered');
    expect(bio).not.toContain('only numbered proof');
    expect(bio).not.toContain("Get in touch on{' '}");
    expect(bio.replace(/\s+/g, ' ')).toContain('up to 2x faster delivery');
    expect(bio).toContain('up to 30x ROI');
    expect(twin).toContain('up to 2x faster delivery');
    expect(twin).toContain('up to 30x ROI');
  });

  it('lets the Biography timeline name Zeroheight Design System Awards runner-up', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(bio).toContain('Zeroheight Design System Awards runner-up.');
    expect(bio).not.toContain(', Zeroheight runner-up.');
  });

  it('keeps spaces around TL;DR strong terms (Astro drops newline-only spaces)', () => {
    const work = sources.find((s) => s.path.endsWith('work.astro'))!.text;
    expect(work).toContain("{' '}<strong>IFS</strong>");
  });

  it('keeps the chat FAB off Get in touch on a phone', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const global = readFileSync('src/styles/global.css', 'utf8');
    expect(global).toContain('--chat-fab-clearance');
    expect(chat).toContain('bottom: var(--chat-fab-offset)');
    expect(chat).toContain('width: var(--chat-fab-size)');
    expect(home).toContain('padding-block: 1rem var(--chat-fab-clearance)');
    expect(home).toContain('justify-content: flex-start');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('class="cta-hint">LinkedIn</p>');
    expect(home).not.toContain('LinkedIn · replies from me');
    expect(home).toContain('class="hero-copy"');
    expect(home).toContain('proof-card');
    expect(home).toContain('Took the design system from first version to IFS Cloud.');
    expect(home).not.toContain('inception');
    expect(home).not.toContain('mailto:');
    expect((home.match(/<Hero/g) || []).length).toBe(1);
    expect((home.match(/class="proof-card"/g) || []).length).toBe(1);
    expect(cta).toContain('var(--chat-fab-clearance)');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).toContain('Get in touch');
    expect(cta).not.toContain('mailto:');
    expect(cta).toContain('class="cta-hint">LinkedIn</p>');
    expect(cta).not.toContain('LinkedIn · replies from me');
    expect(cta).not.toContain('high-impact');
  });

  it('keeps the current DevEx role true and names adjacent hireable pictures in visitor language', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).toContain('class="hero-dek"');
    expect(home).toContain('developer platforms');
    expect(home).toContain('Design systems');
    expect(home).toContain('Industrial AI.');
    expect(home).not.toMatch(/class="hero-dek"[^>]*>[^<]*Industrial AI copilots/);
    expect(home).not.toContain('not only DevEx');
    expect(home).toContain('Chalmers software engineering');
    expect(home).not.toContain('MEI');
    expect(home).toContain('Eight years at IFS');
    expect(home).toContain('IFS Design System');
    expect(home).toContain('Design system, copilots, and analytics.');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).not.toContain('mailto:');
    expect(home).not.toMatch(/\bVP\b/);
    expect(home).not.toContain('Head of');
    expect(home).not.toContain('Director');
    expect((home.match(/class="proof-card"/g) || []).length).toBe(1);
    expect((home.match(/class="hero-dek"/g) || []).length).toBe(1);
  });

  it('home hero dek drops Industrial AI copilots trust tax (#1044)', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain(
      '<p class="hero-dek">Design systems, developer platforms, and Industrial AI.</p>'
    );
    expect(home).not.toContain(
      '<p class="hero-dek">Design systems, developer platforms, and Industrial AI copilots.</p>'
    );
    expect(home).toContain('Design system, copilots, and analytics.');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
  });

  it('keeps the chat FAB off Earlier work and the biography timeline on a phone', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    // ContactCTA follows Earlier work and carries the FAB clearance (#1109 follow-up).
    expect(work).not.toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(work).toContain('padding-right: var(--chat-fab-clearance)');
    expect(work).toContain('Earlier work');
    expect(bio).toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(bio).toContain('padding-right: var(--chat-fab-clearance)');
    expect(bio).toContain('class="timeline"');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('keeps the chat FAB off the LinkedIn hire CTA on /contact on a phone', () => {
    const contact = readFileSync('src/pages/contact.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(contact).toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(contact).toContain('padding-right: var(--chat-fab-clearance)');
    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).toContain('Get in touch');
    expect(contact).not.toContain('mailto:');
    expect(contact).toContain('Product Manager, Developer Experience');
    expect(contact).not.toContain('Open to conversations');
    expect(contact).toContain('<p class="cta-hint">LinkedIn</p>');
    expect(contact).not.toContain('LinkedIn · replies from me');
    expect(footer).toContain('padding: 3rem 2rem var(--chat-fab-clearance)');
  });

  it('keeps the docked chat FAB off the footer GitHub link at 1280', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('padding: 2.5rem 5rem var(--chat-fab-clearance)');
    expect(footer).toContain('padding-right: var(--chat-fab-clearance)');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('keeps home hire and proof clear of docked FAB clearance contract (#1058)', () => {
    const index = readFileSync('src/pages/index.astro', 'utf8');
    const global = readFileSync('src/styles/global.css', 'utf8');
    expect(index).toContain('https://www.linkedin.com/in/alehar/');
    expect(index).toContain('proof-affordance');
    expect(index).toContain('hero-actions');
    expect(global).toContain('--chat-fab-clearance');
    expect(index).not.toContain('mailto:');
  });

  it('drops Latest Updates from the footer and keeps What’s New', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
    expect(existsSync('src/pages/whats-new.astro')).toBe(true);
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    expect(page).not.toContain('A public changelog of this site.');
    expect(page).toContain('What you can see on this site lately.');
  });

  it("flattens the home proof affordance and keeps What's next reachable", () => {
    expect(existsSync('src/pages/roadmap.astro')).toBe(true);
    expect(existsSync('src/data/upcoming.ts')).toBe(true);
    const page = readFileSync('src/pages/roadmap.astro', 'utf8');
    const upcoming = readFileSync('src/data/upcoming.ts', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    const whatsNew = readFileSync('src/pages/whats-new.astro', 'utf8');
    expect(home).toContain('class="proof-card"');
    expect(home).toContain('href="/work/ifs-design-system/"');
    expect(home).toContain('Read the case');
    expect(home).toContain('class="hero-dek"');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('background: var(--gradient-subtle)');
    expect(home).not.toContain('border-radius: 1.5rem');
    expect(home).not.toContain('box-shadow: var(--shadow-sm)');
    expect(home).not.toContain('padding: 1.5rem');
    expect(home).not.toContain('href="/roadmap/"');
    expect(home).not.toContain('href="/okr/"');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).not.toContain('href="/roadmap/"');
    expect(nav).not.toContain('href="/okr/"');
    expect(page).not.toContain('mailto:');
    expect(page).toContain('ContactCTA');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
    expect(upcoming).not.toContain('export const UPCOMING: readonly string[] = []');
    expect(upcoming).toContain(
      "'Clearer next steps from the first view, so a visit becomes a second look.'"
    );
    expect(upcoming).toContain("'A LinkedIn hire path visitors can take without hunting.'");
    expect(upcoming).not.toContain('84.3');
    expect(upcoming).not.toContain('KR1.');
    expect(upcoming).not.toContain('KR2.');
    expect(page).toContain("throw new Error('Roadmap still promises flatten.')");
    expect(page).not.toContain("Astro.redirect('/')");
    expect(page).toContain('Hero title="What\'s next"');
    expect(page).toContain(
      "What's next on this site. Product Manager, Developer Experience at IFS — DevEx, design systems, and Industrial AI from work already published here."
    );
    expect(footer).not.toContain('showUpcoming');
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('This site');
    expect(footer).toContain('href="/roadmap/"');
    expect(footer).toContain("What's next");
    expect(footer).toContain('href="/okr/"');
    expect(footer).toContain('Site success');
    expect(footer).not.toContain("What's New</a>{' · '}<a href=\"/roadmap/\">Upcoming</a>");
    expect(sitemap).toContain("'/this-site/'");
    expect(sitemap).toContain("'/roadmap/'");
    expect(sitemap).toContain("'/okr/'");
    expect(sitemap).not.toContain('UPCOMING.length > 0');
    expect(whatsNew).toContain('What you can see on this site lately.');
  });

  it('ships /okr/ site-success scoreboard from Nick H2 numbers', () => {
    expect(existsSync('src/pages/okr.astro')).toBe(true);
    expect(existsSync('src/data/okr-h2-2026.ts')).toBe(true);
    const page = readFileSync('src/pages/okr.astro', 'utf8');
    const data = readFileSync('src/data/okr-h2-2026.ts', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(page).toContain('Hero title="Site success"');
    expect(page).toContain('Site success | Product Manager, Developer Experience at IFS');
    expect(page).toContain(
      'How this site is measured through the end of 2026. Progress against real baselines.'
    );
    expect(page).toContain(
      'How this site is measured through the end of 2026. Progress against baselines — not a career scoreboard.'
    );
    expect(page).toContain('ContactCTA');
    expect(page).toContain('--chat-fab-clearance');
    expect(data).toContain('297');
    expect(data).toContain('400');
    expect(data).toContain('82.5');
    expect(data).toContain('70');
    expect(data).toContain('0');
    expect(data).toContain('5');
    expect(data).toContain('25');
    expect(data).toContain('LinkedIn');
    expect(page).toContain('Baseline');
    expect(page).toContain('Current');
    expect(page).toContain('Target');
    expect(page).toContain('H2 2026 · baselines frozen 29 Aug 2026 · current refreshed weekly');
    expect(page).not.toContain('mailto:');
    expect(page).not.toContain('Open-to');
    expect(page).not.toContain('career OKR');
    expect(data).toContain("baselineLabel: '297'");
    expect(data).toContain("currentLabel: '447'");
    expect(data).toContain("currentLabel: '84.3%'");
    expect(data).toContain("currentLabel: '0'");
    expect(data).toContain("currentLabel: '48'");
    expect(data).toContain('2026-08-30 ~15:40 CEST');
    expect(data).not.toContain('Current === Baseline');
    expect(data).toContain("targetLabel: '400'");
    expect(data).toContain("baselineLabel: '82.5%'");
    expect(data).toContain("targetLabel: '≤ 70%'");
    expect(data).toContain("baselineLabel: '0'");
    expect(data).toContain("targetLabel: '5'");
    expect(data).toContain("baselineLabel: '25'");
    expect(data).toContain('median ≥ 8 / week through Dec');
    expect(data).toContain('Hire tracking in PostHog — live');
    expect(data).toContain('Hire path stays LinkedIn only');
    expect(footer).toContain('href="/okr/"');
    expect(footer).toContain('Site success');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('href="/roadmap/"');
    expect(home).not.toContain('href="/okr/"');
  });

  it('ships /this-site/ as the twin explainer and keeps Upcoming omitted from that page', () => {
    expect(existsSync('src/pages/this-site.astro')).toBe(true);
    const page = readFileSync('src/pages/this-site.astro', 'utf8').replace(/\s+/g, ' ');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const whatsNew = readFileSync('src/pages/whats-new.astro', 'utf8');
    expect(page).toContain('Hero title="This site"');
    expect(page).toContain('Product Manager, Developer Experience at IFS');
    expect(page).not.toContain('digital twin');
    expect(page).toContain('AI with his context');
    expect(page).toContain('It can get things wrong.');
    expect(page).toContain('It is not him.');
    expect(page).toContain('ContactCTA');
    expect(page).not.toContain('mailto:');
    expect(page).not.toContain('/roadmap/');
    expect(page).not.toContain('Upcoming');
    expect(page).not.toMatch(/\\bVP\\b/);
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).not.toContain('showUpcoming');
    expect(home).toContain('class="hero-dek"');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(whatsNew).toContain('What you can see on this site lately.');
    expect(whatsNew).not.toContain('href="/this-site/"');
  });

  it('puts a middot inside the hidden footer visit-stats span', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(footer).toContain('class="colophon"');
    expect(footer).toContain("What's New");
    expect(footer).not.toContain('data-visit-stats');
    expect(footer).not.toContain('showUpcoming');
    expect(footer).toContain("What's New</a>");
    // Space-middot-space as Astro text node so paint is What's New · N.
    expect(footer).toContain("{' · '}");
    // Fail the prior bug: newline/indent then middot (leading space collapsed in paint).
    expect(footer).not.toMatch(/>\s*\n\s+·\s/);
    expect(cta).toContain('class="cta-hint">LinkedIn</p>');
    expect(cta).not.toContain('LinkedIn · replies from me');
  });

  it('keeps Footer .visit-stats display:inline only when not [hidden]', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('.visit-stats:not([hidden])');
    expect(footer).not.toContain('.visit-stats');
    expect(footer).not.toContain('data-visit-stats');
    expect(footer).toContain("{' · '}");
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('leads the colophon visit trigger with unique visitors and names PostHog', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('formatColophonVisits');
    expect(footer).not.toContain('formatColophonVisitsTitle');
    expect(footer).not.toContain("trigger.addEventListener('focus'");
    expect(footer).not.toContain('shouldShowVisitCount');
    expect(footer).not.toContain('data-visit-count');
    expect(footer).not.toContain('/api/visits');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
    expect(footer).toContain('class="colophon"');
    expect(footer.match(/class="group"/g)?.length).toBe(1);
  });

  it('drops Report an issue from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toMatch(/github\.com\/[^\s"']+\/issues/);
    expect(footer).not.toContain('Latest Updates');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
    expect(footer).not.toContain('https://github.com/alehar9320/astro-cloudflare-personal-website');
    expect(footer).toContain('https://github.com/alehar9320');
  });

  it('drops agentic engineering from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).not.toContain('Built and run with');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('drops Source from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('>Source</span>');
    expect(footer).not.toContain('source-link');
    expect(footer).not.toContain('View source code for this site');
    expect(footer).not.toContain('https://github.com/alehar9320/astro-cloudflare-personal-website');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('drops Instagram and Facebook from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).not.toContain('instagram.com');
    expect(footer).not.toContain('facebook.com');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(footer).not.toContain('mailto:');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).not.toContain('>Source</span>');
    expect(footer).not.toContain('source-link');
  });

  it('drops Designed & Developed from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(footer).not.toContain('Designed & Developed');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(footer).not.toContain('mailto:');
    expect(footer).toContain('Stockholm');
    expect(footer).toContain('Sweden');
    expect(footer).not.toContain('href="https://astro.build/"');
    expect(footer).not.toContain('instagram.com');
    expect(footer).not.toContain('facebook.com');
    expect(nav).not.toContain('instagram.com');
    expect(nav).not.toContain('facebook.com');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).not.toContain('>Source</span>');
    expect(footer).not.toContain('source-link');
  });

  it('drops with Astro from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(footer).not.toContain('with Astro');
    expect(footer).not.toContain('href="https://astro.build/"');
    expect(footer).not.toContain('>Astro</a>');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(footer).not.toContain('mailto:');
    expect(footer).toContain('Stockholm');
    expect(footer).toContain('Sweden');
    expect(footer).not.toContain('instagram.com');
    expect(footer).not.toContain('facebook.com');
    expect(nav).not.toContain('instagram.com');
    expect(nav).not.toContain('facebook.com');
    expect(footer).not.toContain('Designed & Developed');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).not.toContain('>Source</span>');
    expect(footer).not.toContain('source-link');
  });

  it('drops pin and flag emoji from the footer and keeps LinkedIn hire', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(footer).not.toContain('📍');
    expect(footer).not.toContain('🇸🇪');
    expect(footer).toContain('Stockholm');
    expect(footer).toContain('Sweden');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
    expect(nav).not.toContain('instagram.com');
    expect(nav).not.toContain('facebook.com');
    expect(footer).not.toContain('instagram.com');
    expect(footer).not.toContain('facebook.com');
    expect(footer).not.toContain('with Astro');
    expect(footer).not.toContain('Designed & Developed');
    expect(footer).not.toContain('Latest Updates');
    expect(footer).not.toContain('Report an issue');
    expect(footer).not.toContain('agentic engineering');
    expect(footer).not.toContain('>Source</span>');
    expect(footer).not.toContain('source-link');
  });

  it('opens footer socials with noopener so the site window stays', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const socials = footer.slice(footer.indexOf('class="socials"'), footer.indexOf('</footer>'));
    expect(socials).toContain('https://www.linkedin.com/in/alehar/');
    expect(socials).toContain('https://blog.ifs.com/author/alexander-harenstam/');
    expect(socials).toContain('https://github.com/alehar9320');
    expect([...socials.matchAll(/target="_blank"/g)]).toHaveLength(3);
    expect([...socials.matchAll(/rel="noopener noreferrer"/g)]).toHaveLength(3);
    expect(socials).not.toContain('journal');
    expect(socials).not.toContain("What's New");
    expect(footer).not.toContain('showUpcoming');
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('href="/roadmap/"');
    expect(footer).toContain("What's next");
    expect(footer).toContain('href="/okr/"');
    expect(footer).not.toContain("What's New</a>{' · '}<a href=\"/roadmap/\">Upcoming</a>");
    expect(footer).not.toContain('mailto:');
  });

  it('drops Instagram and Facebook from site socials and keeps LinkedIn hire', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(nav).not.toContain('instagram.com');
    expect(nav).not.toContain('facebook.com');
    expect(footer).not.toContain('instagram.com');
    expect(footer).not.toContain('facebook.com');
    expect(nav).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(nav).toContain('https://github.com/alehar9320');
    expect(footer).toContain('https://github.com/alehar9320');
    expect(nav).not.toContain('mailto:');
    expect(footer).not.toContain('mailto:');
    expect(nav.toLowerCase()).not.toContain('alexander-harenstam-cv');
    expect(footer.toLowerCase()).not.toContain('alexander-harenstam-cv');
    expect(nav).not.toContain('.pdf');
    expect(footer).not.toContain('.pdf');
    expect(nav).not.toContain('instagram-logo');
    expect(nav).not.toContain('facebook-logo');
  });

  it('keeps the header terminal glyph and drops the competing footer rocket', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(nav).toContain('icon="terminal-window"');
    expect(nav).not.toContain('rocket-launch');
    expect(footer).not.toContain('rocket-launch');
    expect(footer).not.toContain('icon="rocket');
    expect(footer).not.toContain('M94.1 184.6');
    expect(footer).not.toContain('favicon.svg');
    expect(footer).not.toContain('terminal-window');
    expect(footer).not.toContain('href="https://astro.build/"');
    expect(footer).not.toContain('>Astro</a>');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('shows a Live / Not live signal on the chat header', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('chat-live-label');
    expect(chat).not.toContain('status-dot');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
    expect(chat).not.toContain("idle: 'Available'");
    expect(chat).not.toContain('.chat-toggle .status-dot');
  });

  it('keeps persistent AI cue on collapsed chat (#1008)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('aria-label="Open AI chat"');
    expect(chat).toContain('id="chat-ai-cue"');
    expect(chat).toContain('class="chat-ai-cue"');
    expect(chat).toMatch(/id="chat-ai-cue"[^>]*>AI</);
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toContain('placeholder="Message AI…"');
    expect(chat).toMatch(
      /id="chat-input"[^>]*aria-label="Message"|aria-label="Message"[^>]*id="chat-input"/
    );
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toContain('>Live</');
    expect(chat).not.toContain('mailto:');
  });

  it('points structured data at the live site, not harenstam.com', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain("'@id': 'https://me.alehar.workers.dev/#person'");
    expect(home).toContain("url: 'https://me.alehar.workers.dev/'");
    expect(home).toContain("url: 'https://me.alehar.workers.dev/assets/portrait.png'");
    expect(home).not.toContain('https://harenstam.com/');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Product Manager, Developer Experience');
    expect(home).not.toContain('mailto:');
  });

  it('points LinkedIn share photos at the live portrait, not a 404', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain("shareImage = 'https://me.alehar.workers.dev/assets/portrait.png'");
    expect(head).toContain('property="og:image"');
    expect(head).toContain('content={shareImage}');
    expect(head).not.toContain('https://harenstam.com/assets/portrait.png');
    expect(head).not.toContain('mailto:');
  });

  it('points share URLs at the live site, not localhost', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain("liveOrigin = 'https://me.alehar.workers.dev'");
    expect(head).toContain('new URL(Astro.url.pathname, liveOrigin)');
    expect(head).toContain('property="og:url"');
    expect(head).toContain('name="twitter:url"');
    expect(head).toContain('content={shareUrl}');
    expect(head).toContain('rel="canonical"');
    expect(head).toContain('href={canonicalUrl}');
    expect(head).not.toContain('content={Astro.url}');
    expect(head).not.toContain('localhost');
    expect(head).not.toContain('harenstam.com');
  });

  it('drops Ask about the work from the twin chat input placeholder', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).not.toContain('placeholder="Ask about the work"');
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toMatch(/placeholder="(?!Message…)[^"]*"/);
    expect(chat).toContain('id="chat-send"');
    expect(chat).toContain('syncSendReadyState');
    expect(chat).toContain('chatSend.disabled = !ready');
    expect(chat).not.toContain('Ask me something');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('drops Ask about the work from the twin chat tooltip', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).not.toContain('class="status-tooltip">Ask about the work</span>');
    expect(chat).toContain('id="status-tooltip" class="status-tooltip"></span>');
    expect(chat).toContain('statusTooltip.textContent = tooltipLabels[state]');
    expect(chat).not.toContain('statusTooltip.textContent = statusLabels[state]');
    expect(chat).toContain("idle: ''");
    expect(chat).not.toMatch(/statusTooltip\.textContent\s*=\s*['"]Ask about the work['"]/);
    expect(chat).not.toContain('placeholder="Ask about the work"');
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toMatch(/placeholder="(?!Message…)[^"]*"/);
    expect(chat).not.toContain('Ask me something');
    expect(chat).not.toContain('Ask me anything');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('drops Ask about the work from the twin chat welcome', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).not.toContain('Ask about the work, DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*Ask about the work/);
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).toContain("I'm an AI with his context.");
    expect(chat).not.toContain('class="status-tooltip">Ask about the work</span>');
    expect(chat).toContain('id="status-tooltip" class="status-tooltip"></span>');
    expect(chat).toContain("idle: ''");
    expect(chat).not.toContain('placeholder="Ask about the work"');
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toMatch(/placeholder="(?!Message…)[^"]*"/);
    expect(chat).not.toContain('Ask me something');
    expect(chat).not.toContain('Ask me anything');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('drops Ask about the work from the twin chat idle announcer', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="status-announcer"');
    expect(chat).toContain('statusAnnouncer.textContent = statusLabels[state]');
    expect(chat).not.toContain("idle: 'Live. Ask about the work'");
    expect(chat).not.toContain('Ask about the work');
    expect(chat).toContain("const statusLabels = {\n    idle: 'Live',");
    expect(chat).not.toContain('Ask about the work, DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*Ask about the work/);
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).toContain("I'm an AI with his context.");
    expect(chat).not.toContain('class="status-tooltip">Ask about the work</span>');
    expect(chat).toContain('id="status-tooltip" class="status-tooltip"></span>');
    expect(chat).toContain("idle: ''");
    expect(chat).not.toContain('placeholder="Ask about the work"');
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toMatch(/placeholder="(?!Message…)[^"]*"/);
    expect(chat).not.toContain('Ask me something');
    expect(chat).not.toContain('Ask me anything');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('drops Ask Alexander from the twin chat header', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('<span class="chat-header-name">AI twin</span>');
    expect(chat).not.toContain('Ask Alexander');
    expect(chat).not.toContain('Ask about the work');
    expect(chat).toContain("const statusLabels = {\n    idle: 'Live',");
    expect(chat).not.toContain('Ask about the work, DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*Ask about the work/);
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).toContain("I'm an AI with his context.");
    expect(chat).not.toContain('class="status-tooltip">Ask about the work</span>');
    expect(chat).toContain('id="status-tooltip" class="status-tooltip"></span>');
    expect(chat).toContain("idle: ''");
    expect(chat).not.toContain('placeholder="Ask about the work"');
    expect(chat).toContain('placeholder="Message…"');
    expect(chat).not.toMatch(/placeholder="(?!Message…)[^"]*"/);
    expect(chat).not.toContain('Ask me something');
    expect(chat).not.toContain('Ask me anything');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('lets a visitor clear the twin chat and keeps identity in the header, not the FAB', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('aria-label="Clear conversation"');
    expect(chat).toContain('clearConversation');
    expect(chat).toContain('chat-header-avatar');
    expect(chat).not.toContain('Ask Alexander');
    expect(chat).toContain('class="chat-header-name"');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
    expect(chat).toContain("idle: 'Live'");
    expect(chat).toContain("error: 'Not live'");
  });

  it('puts the Home headshot in the twin and drops the 480 page portrait', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(home).not.toContain('class="portrait"');
    expect(home).not.toContain('width="480"');
    expect(home).toContain("url: 'https://me.alehar.workers.dev/assets/portrait.png'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).not.toContain('mailto:');
    expect(chat).toContain('chat-header-avatar');
    expect(chat).toContain('/assets/chat-avatar.webp');
    expect(chat).toContain('class="chat-header-avatar"');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('alt=""');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).not.toContain('message-avatar');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('mailto:');
  });

  it('makes the twin the first-view chat with a headshot, follow-ups, and a docked FAB', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).toContain('/assets/chat-avatar.webp');
    expect(chat).toContain('class="chat-header-avatar"');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('chat-followups');
    expect(chat).toContain('showFollowUps');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).toContain('is-prominent');
    expect(chat).toContain('is-docked');
    expect(chat).toContain('dockChat');
    expect(chat).not.toContain('mailto:');
    expect(chat).not.toContain('harenstam.com');
    expect(chat).toContain('M7.9 20A9 9 0 1 0 4 16.1L2 22Z');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
    expect(chat).toContain('has-prominent-chat');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).not.toContain('max-width: 36rem');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).toContain('translateY(100%)');
    expect(chat).not.toContain('min(32rem, calc(50vw - 2rem))');
    expect(chat).not.toContain('top: 5.5rem');
    expect(chat).not.toContain('50vw');
    expect(chat).not.toContain('--prominent-phone-top');
    expect(chat).not.toContain('layoutProminentPhone');
    expect(home).toContain('cta-hint');
    expect(home).toContain('Get in touch');
    expect(home).toContain('class="cta-hint">LinkedIn</p>');
    expect(home).not.toContain('LinkedIn · replies from me');
    expect(home).toContain('body.has-prominent-chat');
    expect(home).toContain('padding-bottom: 36dvh');
    expect(home).not.toContain('padding-right: min(34rem, 48vw)');
    expect(home).toContain('proof-card');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
  });

  it('opens the twin as a bottom sheet with bubbles and one header portrait', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).not.toContain('max-width: 36rem');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('min-height: 55dvh');
    expect(chat).not.toContain('max-height: 70dvh');
    expect(chat).toContain('translateY(100%)');
    expect(chat).toContain('translateY(0)');
    expect(chat).toContain('220ms');
    expect(chat).not.toContain('hsla(0, 0%, 0%, 0.28)');
    expect(chat).not.toContain('id="chat-scrim"');
    expect(chat).toContain('env(safe-area-inset-bottom');
    expect(chat).not.toContain('min(32rem, calc(50vw - 2rem))');
    expect(chat).not.toContain('top: 5.5rem');
    expect(chat).not.toContain('50vw');
    expect(chat).toContain('padding: 0.75rem 1rem');
    expect(chat).toContain('border-radius: 1rem 1rem 4px 1rem');
    expect(chat).toContain('border-radius: 1rem 1rem 1rem 4px');
    expect(chat).toContain('max-width: 80%');
    expect(chat).toContain('gap: 0.5rem');
    expect(chat).toContain('.chat-header {\n    padding: 1rem;');
    expect(chat).toContain('.chat-form {\n    padding: 1rem;');
    expect(chat).not.toContain('padding: 0.5rem 1rem 1rem');
    expect(chat).toContain('min-height: 44px');
    expect(chat).toContain('border-radius: 0.75rem');
    expect(chat).toContain('width: 2.5rem');
    expect(chat).toContain('chat-header-avatar');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).not.toContain('message-avatar');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('status-dot');
    expect(chat).toContain('id="chat-clear"');
    expect(chat).toContain('chat-followups');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain("I'm an AI with his context.");
    expect(chat).not.toContain('Ask about the work');
    expect(chat).toContain('prefers-reduced-motion: reduce');
    expect(chat).toContain('transform: none');
    expect(nav).toContain('hsla(var(--gray-999-basis), 0.9)');
    expect(nav).toContain('backdrop-filter: blur(40px) saturate(140%)');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
    expect(chat).not.toContain('mailto:');
    expect(chat).not.toContain('data-hire-surface');
  });

  it('keeps first paint identity and hire, docks chat until open', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const hero = readFileSync('src/components/Hero.astro', 'utf8');
    expect(chat).toContain('First paint is identity + hire');
    expect(chat).toContain('100dvh only after is-open');
    expect(chat).toContain("classList.add('is-docked')");
    expect(chat).not.toContain("classList.add('is-prominent')");
    expect(chat).toContain('height: 100dvh');
    expect(chat).toContain('.chat-container.is-open:not(.is-prominent)');
    expect(chat).toContain('is-docked');
    expect(chat).not.toContain('mailto:');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).toContain('class="hero-dek"');
    expect((home.match(/class="hero-dek"/g) || []).length).toBe(1);
    expect(home).toContain('Design systems, developer platforms, and Industrial AI.');
    expect(home).not.toContain(
      '<p class="hero-dek">Design systems, developer platforms, and Industrial AI copilots.</p>'
    );
    expect(home).not.toContain('Also hireable');
    expect(home).not.toContain('not only DevEx');
    expect(home).toContain('class="hero-bridge"');
    expect(home.replace(/\s+/g, ' ')).toContain('Eight years at IFS');
    expect(home).toContain('Chalmers software engineering');
    expect(home).toContain('Get in touch');
    expect(home).toContain('class="cta-hint">LinkedIn</p>');
    expect(home).not.toContain('LinkedIn · replies from me');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('proof-card');
    expect(home).toContain('Zeroheight Design System Awards, runner-up');
    expect(home).not.toContain('mailto:');
    expect(home).not.toMatch(/\bVP\b/);
    expect(hero).toContain('font-size: var(--text-xl)');
    expect(hero).toContain('font-size: var(--text-5xl)');
    expect(hero).not.toContain("variant = 'primary'");
  });

  it('makes phone talking a full-page chat and keeps desktop stage locks', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(chat).toContain('@media (max-width: 49.99em)');
    expect(chat).toContain('Phone talking = full page');
    expect(chat).toContain('height: 100dvh');
    expect(chat).toContain('padding-top: 0');
    expect(chat).toContain('max-height: none');
    expect(chat).toContain('border-radius: 0');
    expect(chat).toContain('background-color: var(--gray-999)');
    expect(chat).toContain('.chat-container.is-prominent .chat-header');
    expect(chat).toContain('display: block');
    expect(chat).toContain(':global(body.has-prominent-chat)');
    expect(chat).toContain(':global(body:has(.chat-container.is-open))');
    expect(chat).toContain('overflow: hidden');
    // Desktop locks stay in source for ≥50em / identity keep-list.
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('Get in touch');
    expect(chat).toContain('/assets/chat-avatar.webp');
    expect((chat.match(/class="chat-header-avatar"/g) || []).length).toBe(1);
    expect(home).toContain('padding-bottom: 36dvh');
    expect(home).toContain('padding-bottom: 0');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
  });

  it('docks the open sheet to a compact bottom bar on scroll, not a FAB or right column', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(chat).not.toContain('id="chat-dock"');
    expect(chat).not.toContain('class="chat-dock"');
    expect(chat).not.toContain('chat-dock-handle');
    expect(chat).not.toContain('min-height: 3.25rem');
    expect(chat).not.toContain('id="chat-scrim"');
    expect(chat).toContain('.chat-container.is-docked .chat-toggle');
    expect(chat).toContain('.chat-container.is-docked:not(.is-open):not(.is-prominent)');
    expect(chat).toContain("chatContainer?.classList.add('is-docked')");
    expect(chat).toContain('setChatExpanded(false)');
    expect(chat).toContain('if (window.scrollY > 160) dockChat()');
    expect(chat).toContain('setChatExpanded(true)');
    expect(chat).toContain('prefers-reduced-motion: reduce');
    expect(chat).toContain('transition: none');
    expect(chat).toContain('transform: none');
    expect(chat).toContain('<form id="chat-form"');
    expect(chat).toContain('env(safe-area-inset-bottom');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('min(32rem, calc(50vw - 2rem))');
    expect(chat).not.toContain('top: 5.5rem');
    expect(chat).not.toContain('50vw');
    expect(chat).not.toContain('--prominent-phone-top');
    expect(chat).not.toContain('layoutProminentPhone');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).not.toContain('max-width: 36rem');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('min-height: 55dvh');
    expect(chat).not.toContain('max-height: 70dvh');
    expect(chat).not.toContain('hsla(0, 0%, 0%, 0.28)');
    expect(chat).toContain('padding: 0.75rem 1rem');
    expect(chat).toContain('chat-header-avatar');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).not.toContain('message-avatar');
    expect(chat).not.toContain('status-dot');
    expect(chat).toContain('id="chat-clear"');
    expect(chat).toContain('chat-followups');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain("I'm an AI with his context.");
    expect(nav).toContain('hsla(var(--gray-999-basis), 0.9)');
    expect(nav).toContain('backdrop-filter: blur(40px) saturate(140%)');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
    expect(chat).not.toContain('mailto:');
    expect(chat).not.toContain('data-hire-surface');
  });

  it('docks the composer to the bottom edge and uses the stage, not a 62dvh sheet', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const stageStart = chat.indexOf('id="chat-window"');
    const formStart = chat.indexOf('<form id="chat-form"');
    expect(stageStart).toBeGreaterThan(-1);
    expect(formStart).toBeGreaterThan(stageStart);
    const stageBlock = chat.slice(stageStart, formStart);
    expect(stageBlock).not.toContain('<form');
    expect(chat).toMatch(/<\/div>\s*<form id="chat-form"/);
    expect(chat).toContain('env(safe-area-inset-bottom');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('max-height: 36dvh');
    expect(home).toContain('padding-bottom: 36dvh');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('min-height: 55dvh');
    expect(chat).not.toContain('max-height: 70dvh');
    expect(chat).not.toContain('max-width: 36rem');
    expect(chat).not.toContain('id="chat-scrim"');
    expect(chat).not.toContain('hsla(0, 0%, 0%, 0.28)');
    expect(chat).not.toContain('id="chat-dock"');
    expect(chat).not.toContain('class="chat-dock"');
    expect(chat).not.toContain('chat-dock-handle');
    expect(chat).not.toContain('min(32rem, calc(50vw - 2rem))');
    expect(chat).not.toContain('top: 5.5rem');
    expect(chat).not.toContain('50vw');
    expect(chat).not.toContain('--prominent-phone-top');
    expect(chat).not.toContain('layoutProminentPhone');
    expect((chat.match(/class="chat-header-avatar"/g) || []).length).toBe(1);
    expect(chat).toContain('/assets/chat-avatar.webp');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('alt=""');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).not.toContain('message-avatar');
    expect(chat).not.toContain('chat-toggle-portrait');
    expect(chat).not.toContain('status-dot');
    expect(chat).toContain('is-prominent');
    expect(chat).toContain('is-docked');
    expect(chat).toContain('dockChat');
    expect(chat).toContain('has-prominent-chat');
    expect(chat).toContain('setChatExpanded');
    expect(chat).toContain('if (window.scrollY > 160) dockChat()');
    expect(chat).toContain('prefers-reduced-motion: reduce');
    expect(chat).toContain('transform: none');
    expect(chat).toContain('transition: none');
    expect(chat).toContain('220ms');
    expect(chat).toContain('M7.9 20A9 9 0 1 0 4 16.1L2 22Z');
    expect(chat).toContain('border-radius: 1rem 1rem 4px 1rem');
    expect(chat).toContain('border-radius: 1rem 1rem 1rem 4px');
    expect(chat).toContain('id="chat-clear"');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).toContain("I'm an AI with his context.");
    expect(chat).not.toContain('Ask about the work');
    expect(chat).not.toContain('mailto:');
    expect(chat).not.toContain('data-hire-surface');
    expect(nav).toContain('hsla(var(--gray-999-basis), 0.9)');
    expect(nav).toContain('backdrop-filter: blur(40px) saturate(140%)');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
  });

  it('offers work, biography, and case cards in the transcript with Open as a secondary action', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const explore = readFileSync('src/utils/chat-explore.ts', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const ifs = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    const copilots = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    const analytics = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    const thesis = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(chat).toContain(
      "import { exploreCardForQuestion, type ExploreCard } from '../utils/chat-explore'"
    );
    expect(chat).toContain('function appendExploreCard');
    expect(chat).toContain('maybeAppendExploreCard');
    expect(chat).toContain('maybeAppendExploreCard(content)');
    expect(chat).toContain("article.className = 'chat-explore-card'");
    expect(chat).toContain("title.className = 'chat-explore-card-title'");
    expect(chat).toContain('title.textContent = card.title');
    expect(chat).toContain("line.className = 'chat-explore-card-line'");
    expect(chat).toContain('line.textContent = card.line');
    expect(chat).toContain("document.createElement('a')");
    expect(chat).toContain("open.className = 'chat-explore-card-open'");
    expect(chat).toContain('open.href = card.href');
    expect(chat).toContain("open.textContent = 'Open'");
    expect(chat).toContain('article.append(title, line, open)');
    expect(chat).not.toContain("location.href = '/work/");
    expect(chat).not.toContain('location.assign');
    expect(chat).not.toContain('Get in touch');
    expect(chat).not.toContain('data-hire-surface');
    expect(explore).toContain("title: 'IFS Design System'");
    expect(explore).toContain("line: 'From the first version to IFS Cloud.'");
    expect(explore).toContain("href: '/work/ifs-design-system/'");
    expect(explore).toContain("title: 'Internal AI coding copilots'");
    expect(explore).toContain("line: 'Internal AI coding copilots for IFS engineering teams.'");
    expect(explore).toContain("href: '/work/ai-coding-copilots/'");
    expect(explore).toContain("title: 'User behavior analytics'");
    expect(explore).toContain("line: 'Usage telemetry for IFS Cloud roadmap decisions.'");
    expect(explore).toContain("href: '/work/user-behavior-analytics/'");
    expect(explore).toContain('title: "Chalmers master\'s thesis"');
    expect(explore).toContain('line: "Chalmers master\'s thesis, 2017."');
    expect(explore).toContain("href: '/work/master-thesis/'");
    expect(explore).toContain("title: 'Biography'");
    expect(explore).toContain("line: 'Product Manager, Developer Experience at IFS.'");
    expect(explore).toContain("href: '/biography/'");
    expect(explore).toContain("title: 'Work'");
    expect(explore).toContain("line: 'The IFS Design System case, then earlier work.'");
    expect(explore).toContain("href: '/work/'");
    expect(ifs).toContain('title: IFS Design System');
    expect(ifs).toContain('From the first version to IFS Cloud.');
    expect(copilots).toContain('title: Internal AI coding copilots');
    expect(copilots).toContain('Internal AI coding copilots for IFS engineering teams.');
    expect(analytics).toContain('title: User behavior analytics');
    expect(analytics).toContain('Usage telemetry for IFS Cloud roadmap decisions.');
    expect(thesis).toContain("title: Chalmers master's thesis");
    expect(thesis).toContain("Chalmers master's thesis, 2017.");
    expect(work).toContain('The IFS Design System case, then earlier work.');
    expect(bio).toContain('Product Manager, Developer Experience at IFS.');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).not.toContain('id="chat-dock"');
    expect(chat).not.toContain('id="chat-scrim"');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('max-width: 36rem');
    expect(chat).toContain('chat-header-avatar');
    expect(chat).not.toContain('chat-welcome-portrait');
    expect(chat).not.toContain('message-avatar');
    expect(chat).not.toContain('status-dot');
    expect(chat).toContain('id="chat-clear"');
    expect(chat).toContain('chat-followups');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain("I'm an AI with his context.");
    expect(nav).toContain('hsla(var(--gray-999-basis), 0.9)');
    expect(nav).toContain('backdrop-filter: blur(40px) saturate(140%)');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).not.toContain('mailto:');
    expect(chat).not.toContain('mailto:');
  });

  it('keeps the chat FAB off the 2x/30x/Zeroheight proof on the design system case on a phone', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    expect(slug).toContain('ifs-design-system');
    expect(slug).toContain('ds-proof');
    expect(slug).toContain('.ds-proof :global(ul)');
    expect(slug).toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(slug).toContain('padding-right: var(--chat-fab-clearance)');
    expect(slug).toMatch(
      /@media \(max-width: 49\.99em\)[\s\S]*?\.ds-proof\s*\{[\s\S]*?padding-right:\s*0;[\s\S]*?padding-bottom:\s*0;/
    );
    expect(ds).toContain('**Up to 2x faster**');
    expect(ds).toContain('**Up to 30x ROI**');
    expect(ds).toContain('**Zeroheight Design System Awards, runner-up**');
    expect(ds).toContain('Product Manager, Developer Experience');
    expect(ds).not.toContain('This page is the proof');
    expect(ds).not.toContain('Decisions and tradeoffs');
    expect(ds).not.toContain('inception');
    expect(ds).not.toContain('mailto:');
  });

  it('lets the IFS Design System work-case TL;DR include at IFS', () => {
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    expect(ds).toContain('I am <strong>Product Manager, Developer Experience</strong> at IFS.');
    expect(ds).toContain('<strong>TL;DR:</strong>');
    expect(ds).toContain('title: IFS Design System');
    expect(ds).toContain('**Up to 2x faster**');
    expect(ds).toContain('**Up to 30x ROI**');
    expect(ds).toContain('**Zeroheight Design System Awards, runner-up**');
    expect(ds).not.toContain('mailto:');
  });

  it('keeps IFS case body free of in-body Get in touch; hire stays chrome', () => {
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(ds).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    // #1638 had tagged the in-body link hire_cta_click/case_study; #979 removes it entirely.
    expect(ds).not.toContain('Get in touch on LinkedIn');
    expect(ds).not.toContain('https://www.linkedin.com/in/alehar/');
    expect(ds).not.toContain('mailto:');
    expect(ds).toContain('## Problem');
    expect(ds).toContain('## Approach');
    expect(ds).toContain('## Outcome');
    const headerStart = slug.indexOf('<header>');
    const headerEnd = slug.indexOf('</header>');
    const mainEnd = slug.indexOf('</main>');
    const ctaAt = slug.indexOf('<ContactCTA />');
    expect(headerStart).toBeGreaterThan(-1);
    expect(headerEnd).toBeGreaterThan(headerStart);
    expect(slug.slice(headerStart, headerEnd)).not.toContain('<ContactCTA');
    expect(ctaAt).toBeGreaterThan(mainEnd);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');

    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    for (const { path, text } of [{ path: 'lidkoping-stenhuggeri.md', text: lidkoping }]) {
      expect(text, path).not.toContain('Get in touch on LinkedIn');
      expect(text, path).not.toContain('https://www.linkedin.com/in/alehar/');
    }
    expect(work).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
  });

  it('lets the IFS Design System case include a problem-approach-outcome section', () => {
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    expect(ds).toContain('## Problem');
    expect(ds).toContain('## Approach');
    expect(ds).toContain('## Outcome');
    expect(ds).toContain('up to 2x');
    expect(ds).toContain('up to 30x');
    expect(ds).toContain('Zeroheight');
    expect(ds).not.toContain('mailto:');
  });

  it('keeps copilots case body free of in-body Get in touch; hire stays chrome (#1105)', () => {
    const md = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(md).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(md).not.toContain('mailto:');
    const mainEnd = slug.indexOf('</main>');
    const ctaAt = slug.indexOf('<ContactCTA />');
    expect(ctaAt).toBeGreaterThan(mainEnd);

    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    for (const { path, text } of [{ path: 'lidkoping-stenhuggeri.md', text: lidkoping }]) {
      expect(text, path).not.toContain('Get in touch on LinkedIn');
      expect(text, path).not.toContain('https://www.linkedin.com/in/alehar/');
    }
    expect(work).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
  });

  it('lets the AI coding copilots case include a problem-approach-outcome section', () => {
    const copilots = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(copilots).toContain('## Problem');
    expect(copilots).toContain('## Approach');
    expect(copilots).toContain('## Outcome');
    expect(copilots).toContain('Product Manager, Developer Experience');
    expect(copilots).toContain('Greater Stockholm');
    expect(copilots).toContain('internal AI coding copilots');
    expect(copilots).toContain('engineering teams');
    expect(copilots).toContain('February 2025');
    expect(copilots).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(copilots).not.toContain('mailto:');
  });

  it('densifies copilots case with Remy published window and Approach; no invented metrics (#1059)', () => {
    const md = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(md).toContain(
      'Internal AI coding copilots for IFS engineering teams. Feb 2025 – present · Product Manager, Developer Experience · Greater Stockholm'
    );
    expect(md).toContain(
      'Feb 2025 – present · Product Manager, Developer Experience · Greater Stockholm'
    );
    expect(md).toContain(
      'As Product Manager for Developer Experience at IFS, I set the strategy for the tools and platforms that empower internal engineering teams, global partners, and customers.'
    );
    expect(md).toContain(
      'One key pillar has been the rollout of AI coding copilots for IFS engineering teams.'
    );
    expect(md).toContain('## Problem');
    expect(md).toContain('## Approach');
    expect(md).toContain('## Outcome');
    expect(md).not.toContain('mailto:');
    expect(md).not.toMatch(/several millions/i);
  });

  it('keeps analytics case body free of in-body Get in touch; hire stays chrome (#1111)', () => {
    const md = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(md).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(md).not.toContain('mailto:');
    const mainEnd = slug.indexOf('</main>');
    const ctaAt = slug.indexOf('<ContactCTA />');
    expect(ctaAt).toBeGreaterThan(mainEnd);

    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    for (const { path, text } of [{ path: 'lidkoping-stenhuggeri.md', text: lidkoping }]) {
      expect(text, path).not.toContain('Get in touch on LinkedIn');
      expect(text, path).not.toContain('https://www.linkedin.com/in/alehar/');
    }
    expect(work).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
  });

  it('lets the user behavior analytics case include a problem-approach-outcome section', () => {
    const analytics = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    expect(analytics).toContain('## Problem');
    expect(analytics).toContain('## Approach');
    expect(analytics).toContain('## Outcome');
    expect(analytics).toContain('Product Manager, Developer Experience');
    expect(analytics).toContain('capturing usage');
    expect(analytics).toContain('product teams can see what customers actually do');
    expect(analytics).toContain('Roadmap decisions rest on that usage');
    expect(analytics).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(analytics).not.toContain('mailto:');
  });

  it('keeps thesis case body free of in-body Get in touch; hire stays chrome (#1109/#1110 pattern)', () => {
    const thesis = readFileSync('src/content/work/master-thesis.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(thesis).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(thesis).not.toContain('Get in touch');
    expect(thesis).not.toContain('mailto:');
    const mainEnd = slug.indexOf('</main>');
    const ctaAt = slug.indexOf('<ContactCTA />');
    expect(ctaAt).toBeGreaterThan(mainEnd);

    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    for (const { path, text } of [{ path: 'lidkoping-stenhuggeri.md', text: lidkoping }]) {
      expect(text, path).not.toContain('Get in touch on LinkedIn');
      expect(text, path).not.toContain('https://www.linkedin.com/in/alehar/');
    }
    expect(work).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
  });

  it("lets the Chalmers master's thesis case include a problem-approach-outcome section", () => {
    const thesis = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(thesis).toContain('## Problem');
    expect(thesis).toContain('## Approach');
    expect(thesis).toContain('## Outcome');
    expect(thesis).toContain('Chalmers University of Technology');
    expect(thesis).toContain('business model innovation and digitalization');
    expect(thesis).toContain(
      'Academically mapping what it means to transform a business with digitalization'
    );
    expect(thesis).toContain(
      'Studying a specific business case where digitalization was part of changing the business model'
    );
    expect(thesis).toContain(
      'Identifying the gap between what theory stipulates and the business case at hand'
    );
    expect(thesis).toContain('Opportunities showed up as reach, scale, and data for decisions');
    expect(thesis).toContain('Barriers were mostly organizational');
    expect(thesis).not.toContain(
      '<a href="https://www.linkedin.com/in/alehar/" target="_blank" rel="noopener noreferrer">Get in touch on LinkedIn</a>'
    );
    expect(thesis).not.toContain('mailto:');
  });

  it('densifies master-thesis with published degree, window, and title', () => {
    const md = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(md).toContain('This is earlier work.');
    expect(md).toContain(
      'M.Sc., Management and Economics of Innovation · Chalmers University of Technology · 2015 – 2017'
    );
    expect(md).toContain('Jan 2017 – Jun 2017 · Master Thesis Worker · Invativa · Göteborg');
    expect(md).toContain('Svenska Mässan');
    expect(md).toContain('/work/ifs-design-system/');
    expect(md).toContain('Business Model Innovation for a digital future');
    expect(md).toContain('## Problem');
    expect(md).toContain('## Approach');
    expect(md).toContain('## Outcome');
    expect(md).not.toContain('mailto:');
  });

  it('keeps /work/ Get in touch in chrome, not under Earlier work (#1104)', () => {
    const page = readFileSync('src/pages/work.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(page).not.toContain('class="hire-cta"');
    expect(page).not.toMatch(/<p class="hire-cta"[\s\S]*Get in touch on LinkedIn/);
    const mainEnd = page.indexOf('</main>');
    const ctaAt = page.indexOf('<ContactCTA />');
    expect(ctaAt).toBeGreaterThan(mainEnd);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('lets the AI coding copilots work-case TL;DR include at IFS', () => {
    const copilots = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(copilots).toContain(
      'I am <strong>Product Manager, Developer Experience</strong> at IFS.'
    );
    expect(copilots).toContain('<strong>TL;DR:</strong>');
    expect(copilots).toContain('title: Internal AI coding copilots');
    expect(copilots).not.toContain('mailto:');
  });

  it('lets the user behavior analytics work-case TL;DR include at IFS', () => {
    const analytics = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    expect(analytics).toContain(
      'I am <strong>Product Manager, Developer Experience</strong> at IFS.'
    );
    expect(analytics).toContain('<strong>TL;DR:</strong>');
    expect(analytics).toContain('title: User behavior analytics');
    expect(analytics).not.toContain('mailto:');
  });

  it('keeps the chat FAB off Earlier work case body copy on a phone', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain('earlier-case');
    expect(slug).toContain('ai-coding-copilots');
    expect(slug).toContain('user-behavior-analytics');
    expect(slug).toContain('master-thesis');
    expect(slug).toContain('lidkoping-stenhuggeri');
    expect(slug).toContain('.earlier-case > :global(:last-child)::before');
    expect(slug).toContain('float: right');
    expect(slug).toContain('.earlier-case :global(.tldr-box)');
    expect(slug).toContain('min-height: calc(100svh - var(--chat-fab-clearance))');
    expect(slug).not.toContain('.earlier-case :global(p)');
    expect(slug).not.toContain('.earlier-case :global(li)');
    expect(slug).not.toMatch(/\.earlier-case\s*\{[^}]*padding-right:/s);
    expect(slug).not.toMatch(/\.earlier-case :global\(\.tldr-box\)\s*\{[^}]*padding-right:/s);
    expect(slug).not.toContain('mailto:');
    const copilots = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    const analytics = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    const thesis = readFileSync('src/content/work/master-thesis.md', 'utf8');
    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    expect(copilots).toContain('Internal AI coding copilots for');
    expect(analytics).toContain('Usage telemetry so');
    expect(thesis).toContain("Chalmers</strong> master's thesis, 2017");
    expect(lidkoping).toContain('Early Android work, 2013');
  });

  it('keeps Work IFS proof program window (#1094)', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(work).toContain('class="proof-card"');
    expect(work).toContain('href="/work/ifs-design-system/"');
    expect(work).toContain('class="proof-eyebrow"');
    expect(work).toContain('class="proof-window"');
    expect(work.replace(/\s+/g, ' ')).toContain(
      'Apr 2022 – Feb 2025 · Product Manager, Product Experience (Design System) · Gothenburg'
    );
    expect(work).toContain('class="proof-outcome"');
    expect(work).toContain('Up to 2x faster delivery');
    expect(work).toContain('Up to 30x ROI');
    expect(work).toContain('Read the case');
    expect(work).not.toContain('mailto:');
  });

  it('reserves desktop /work/ proof-card min-height so Public Sans cannot CLS the IFS card (#888)', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(work).toContain('href="/work/ifs-design-system/"');
    expect(work).toContain('class="proof-card"');
    expect(work.match(/min-height:\s*188px;/g)).toHaveLength(1);
    const mobileStart = work.indexOf('@media (max-width: 49.99em)');
    const desktopStart = work.indexOf('@media (min-width: 50em)', mobileStart);
    expect(work.slice(mobileStart, desktopStart)).not.toContain('min-height: 188px');
    const desktopEnd = work.indexOf(
      '@media (min-width: 50em) and (max-height: 52em)',
      desktopStart
    );
    expect(work.slice(desktopStart, desktopEnd)).toContain('min-height: 188px;');
    const compactStart = desktopEnd;
    const compactEnd = work.indexOf('@media (prefers-reduced-motion: no-preference)', compactStart);
    expect(work.slice(compactStart, compactEnd)).not.toContain('min-height: 188px');
  });

  it('keeps only the IFS Design System on the main /work card grid', () => {
    const work = sources.find((s) => s.path.endsWith('work.astro'))!.text;
    expect(work).not.toContain("'lidkoping-stenhuggeri'");
    expect(work).toContain("'ai-coding-copilots'");
    expect(work).toContain("'user-behavior-analytics'");
    expect(work).toContain("'master-thesis'");
    expect(work).toContain("featuredOrder = ['ifs-design-system']");
    expect(work).not.toContain("'master-thesis',\n  'lidkoping-stenhuggeri'");
    expect(work).toContain('const ordered = [...featured, ...earlier]');
    expect(work).toContain('Earlier work');
    expect(work).not.toContain('Early Android work, 2013.');
    expect(work).toContain('Internal AI coding copilots for IFS engineering teams.');
    expect(work).toContain('Usage telemetry for IFS Cloud roadmap decisions.');
    expect(work).toContain("Chalmers master's thesis, 2017.");
    expect(work).not.toContain('multi-million');
    expect(work).not.toContain('Strategic Portfolio');
    expect(work).toContain('title="Work"');
    expect(work).toContain('The IFS Design System case, then earlier work.');
    expect(work).toContain('class="proof-card"');
    expect(work).toContain('From the first version to IFS Cloud.');
    expect(work).toContain('Up to 2x faster delivery');
    expect(work).toContain('Up to 30x ROI');
    expect(work).toContain('Zeroheight runner-up');
    expect(work).toContain('/work/ifs-design-system/');
    expect(work).not.toContain('PortfolioPreview');
    expect(work).not.toContain('mailto:');
  });

  it('drops the Strategic Portfolio consultant frame from nav', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).not.toContain('Strategic Portfolio');
    expect(nav).toContain("{ label: 'Work', href: '/work/' }");
    expect(nav).toContain("What's New");
    expect(nav).toContain("href: '/whats-new/'");
  });

  it('lets the open mobile menu sheet use a denser 0.90 frost overlay', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const openSheet = nav.slice(nav.indexOf('@media not (min-width: 50em)'));
    expect(nav).toContain('#menu-content:not([hidden]) .nav-items');
    expect(nav).toContain('#menu-content:not([hidden]) .menu-footer');
    expect(nav).toContain('hsla(var(--gray-999-basis), 0.9)');
    expect(nav).toContain('backdrop-filter: blur(40px) saturate(140%)');
    expect(nav).toContain('-webkit-backdrop-filter: blur(40px) saturate(140%)');
    expect(openSheet.indexOf('-webkit-backdrop-filter: blur(40px) saturate(140%)')).toBeLessThan(
      openSheet.indexOf('\n      backdrop-filter: blur(40px) saturate(140%)')
    );
    expect(nav).toContain('hsla(0, 0%, 0%, 0.18)');
    expect(nav).toContain('hsla(0, 0%, 100%, 0.14)');
    expect(openSheet).toContain('border-width: 0 1px 1px');
    expect(nav).toContain('linear-gradient(180deg, hsla(0, 0%, 100%, 0.35), transparent 12px)');
    expect(nav).toContain('linear-gradient(180deg, hsla(0, 0%, 100%, 0.12), transparent 12px)');
    expect(nav).toContain(".menu-button[aria-expanded='true']");
    expect(nav).toContain('prefers-reduced-transparency: reduce');
    expect(nav).toContain('background: hsl(var(--gray-999-basis))');
    expect(nav).toContain('@media (prefers-reduced-motion: reduce)');
    expect(nav).not.toContain('hsla(var(--gray-999-basis), 1.0)');
    expect(nav).not.toContain('hsla(var(--gray-999-basis), 1)');
    expect(nav).toContain('background: hsla(var(--gray-999-basis), 0.6)');
    expect(nav).toContain('backdrop-filter: blur(24px) saturate(150%)');
    expect(nav).toContain('background: hsla(var(--gray-999-basis), 0.7)');
    expect(nav).not.toContain('hsla(var(--gray-999-basis), 0.85)');
  });

  it('keeps mobile Menu button at 44px hit target', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const block = nav.match(/\.menu-button\s*\{[\s\S]*?\}/);
    expect(block).toBeTruthy();
    expect(block![0]).toMatch(/min-height:\s*44px/);
    expect(block![0]).toMatch(/min-width:\s*44px/);
    expect(nav).toContain('<span class="sr-only">Menu</span>');
  });

  it('closes the mobile nav overlay on Escape and restores focus without leaking the keydown', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toContain('AbortController');
    expect(nav).toContain('disconnectedCallback');
    expect(nav).toContain('btn.focus()');
    expect(nav).toContain('Escape');
    expect(nav).toContain('aria-expanded');
  });

  it('uses honest Earlier work labels, not Platform or copilots-as-product', () => {
    const copilots = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    const analytics = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    const thesis = readFileSync('src/content/work/master-thesis.md', 'utf8');
    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    expect(copilots).toContain('title: Internal AI coding copilots');
    expect(copilots).not.toContain('title: AI Coding Copilots');
    expect(analytics).toContain('title: User behavior analytics');
    expect(analytics).not.toContain('title: User Behavior Analytics Platform');
    expect(thesis).toContain("title: Chalmers master's thesis");
    expect(thesis).not.toContain('title: Business Model Innovation');
    expect(lidkoping).toContain('title: Lidköping Stenhuggeri');
    expect(lidkoping).not.toContain('title: Lidköping Stenhuggeri App');
    expect(copilots).toContain('Internal AI coding copilots for');
    expect(copilots).not.toContain('not a customer product');
    expect(copilots).not.toContain('customer product');
    expect(copilots).toContain('Product Manager, Developer Experience');
    expect(copilots).toContain('Greater Stockholm');
    expect(copilots).not.toContain('mailto:');
    expect(copilots).not.toContain('No new numbered');
    expect(copilots).not.toContain('multi-million');
    expect(analytics).toContain('Usage telemetry so');
    expect(analytics).not.toContain('not a standalone platform product');
    expect(analytics).not.toContain('User Behavior Analytics Platform');
    expect(analytics).not.toContain('Strategic Leadership');
    expect(analytics).toContain('Product Manager, Developer Experience');
    expect(analytics).not.toContain('mailto:');
    expect(analytics).not.toContain('No new numbered');
    expect(thesis).toContain("Chalmers</strong> master's thesis, 2017");
    expect(thesis).toContain('This is earlier work');
    expect(thesis).toContain('/work/ifs-design-system/');
    expect(thesis).not.toContain('Product Manager');
    expect(thesis).not.toContain('mailto:');
    expect(lidkoping).toContain('Early Android work, 2013');
    expect(lidkoping).not.toContain('management platform');
    expect(lidkoping).toContain('This is earlier work');
    expect(lidkoping).toContain('/work/ifs-design-system/');
    expect(lidkoping).not.toContain('Product Manager');
    expect(lidkoping).not.toContain('mailto:');
    for (const page of [copilots, analytics, thesis, lidkoping]) {
      expect(page).not.toContain('stock-1.jpg');
      expect(page).not.toContain('stock-3.jpg');
      expect(page).not.toContain('stock-4.jpg');
      expect(page).not.toMatch(/^img:/m);
    }
  });

  it('drops the /about/ duplicate in favor of /biography/', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const astro = readFileSync('astro.config.mjs', 'utf8');
    expect(nav).not.toContain("href: '/about/'");
    expect(nav).toContain("href: '/biography/'");
    expect(astro).toContain("'/about': '/biography/'");
    expect(astro).not.toContain("'/about/': '/biography/'");
    expect(nav).not.toContain("'About'");
  });

  it('lets a work-case share read the case meta description, title keeps Product Manager, Developer Experience at IFS', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain('Product Manager, Developer Experience at IFS');
    expect(slug).toContain('? entry.data.metaDescription');
    expect(slug).not.toContain('Get in touch on LinkedIn.');
    expect(slug).toContain('ogTitle={shareTitle}');
    expect(slug).toContain("title={shareTitle ?? 'Not Found'}");
    expect(slug).not.toContain('mailto:');
    expect(slug).not.toContain('harenstam.com');
  });

  it('lets a work-case browser title read Product Manager, Developer Experience at IFS', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("title={shareTitle ?? 'Not Found'}");
    expect(slug).toContain('ogTitle={shareTitle}');
    expect(slug).toContain('<Hero title={entry.data.title}');
    expect(slug).not.toContain("title={entry ? entry.data.title : 'Not Found'}");
    expect(slug).not.toContain('mailto:');
    expect(slug).not.toContain('harenstam.com');
  });

  it('lets Work, Biography, and Contact shares read Product Manager, Developer Experience at IFS', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const contact = readFileSync('src/pages/contact.astro', 'utf8');
    expect(work).toContain('title="Work | Product Manager, Developer Experience at IFS"');
    expect(bio).toContain('title="Biography | Product Manager, Developer Experience at IFS"');
    expect(contact).toContain(
      'title="Get in touch | Product Manager, Developer Experience at IFS"'
    );
    expect(work).not.toContain('title="Work | Alexander Härenstam"');
    expect(bio).not.toContain('title="Biography | Alexander Härenstam"');
    expect(contact).not.toContain('title="Get in touch | Alexander Härenstam"');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(work).not.toContain('mailto:');
    expect(bio).not.toContain('mailto:');
    expect(contact).not.toContain('mailto:');
  });

  it('lets a Work share describe the work and read Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const shareDescription =
      'Work by Alexander Härenstam, Product Manager, Developer Experience at IFS: the IFS Design System case, then earlier work.';
    expect(work).toContain(`description="${shareDescription}"`);
    expect(work).toContain('title="Work | Product Manager, Developer Experience at IFS"');
    expect(work).toContain('Product Manager, Developer Experience at IFS');
    expect(work).not.toContain('Get in touch on LinkedIn.');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(work).not.toContain('mailto:');
    expect(cta).not.toContain('mailto:');
    expect(head).toContain('name="description" property="og:description" content={description}');
    expect(head).toContain('name="twitter:description" content={description}');
  });

  it('lets a Biography share describe the biography and read Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const shareDescription =
      'Biography of Alexander Härenstam, Product Manager, Developer Experience at IFS. Eight years at IFS. Software engineering and innovation management at Chalmers.';
    expect(bio).toContain(`description="${shareDescription}"`);
    expect(bio).toContain('title="Biography | Product Manager, Developer Experience at IFS"');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).not.toContain('mailto:');
    expect(head).toContain('name="description" property="og:description" content={description}');
    expect(head).toContain('name="twitter:description" content={description}');
  });

  it('lets Home and Contact shares describe the page and read Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    const contact = readFileSync('src/pages/contact.astro', 'utf8');
    const shareDescription =
      'Alexander Härenstam, Product Manager, Developer Experience at IFS. Design systems, developer platforms, and Industrial AI copilots.';
    const contactDescription =
      'Reach Alexander Härenstam, Product Manager, Developer Experience at IFS, on LinkedIn.';
    expect(home).toContain('ogTitle="Product Manager, Developer Experience at IFS"');
    expect(home).toContain(`description="${shareDescription}"`);
    expect(contact).toContain(`description="${contactDescription}"`);
    expect(home).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).not.toContain('mailto:');
    expect(layout).toContain('ogTitle={ogTitle}');
    expect(head).toContain('content={shareTitle}');
    expect(head).toContain('property="og:title"');
    expect(head).toContain('name="description" property="og:description" content={description}');
    expect(head).toContain('name="twitter:description" content={description}');
    expect(head).not.toContain('Design systems, DevEx, and Industrial AI.');
    expect(head).toContain("description = 'Product Manager, Developer Experience at IFS.'");
  });

  it('lets the Home browser title read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain(
      'title="Alexander Härenstam | Product Manager, Developer Experience at IFS"'
    );
    expect(home).toContain('ogTitle="Product Manager, Developer Experience at IFS"');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
  });

  it('lets the Biography visible current-role title read Product Manager, Developer Experience at IFS', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(bio).toContain('<h3>Product Manager, Developer Experience at IFS</h3>');
    expect(bio).toContain('<p class="where">Greater Stockholm</p>');
    expect(bio).not.toContain('<p class="where">IFS, Greater Stockholm</p>');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).not.toContain('mailto:');
  });

  it('lets Person.jobTitle read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(bio).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
    expect(bio).not.toContain('mailto:');
  });

  it('lets Person.description read Product Manager, Developer Experience at IFS and the work', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const personDescription =
      'Product Manager, Developer Experience at IFS. Design systems, developer platforms, and Industrial AI copilots.';
    expect(home).toContain("'@type': 'Person'");
    expect(home).toContain(
      `'@type': 'Person',
      '@id': 'https://me.alehar.workers.dev/#person',
      name: 'Alexander Härenstam',
      jobTitle: 'Product Manager, Developer Experience at IFS',
      description:
        '${personDescription}'`
    );
    expect(bio).toContain("'@type': 'Person'");
    expect(bio).toContain(
      `'@type': 'Person',
      '@id': 'https://me.alehar.workers.dev/#person',
      name: 'Alexander Härenstam',
      jobTitle: 'Product Manager, Developer Experience at IFS',
      description:
        '${personDescription}'`
    );
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(bio).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
    expect(bio).not.toContain('mailto:');
  });

  it('lets WebSite.name read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain("'@type': 'WebSite'");
    expect(home).toContain(
      "name: 'Alexander Härenstam | Product Manager, Developer Experience at IFS'"
    );
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
  });

  it('lets WebSite.description describe the site and read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const websiteDescription =
      'Personal site of Alexander Härenstam, Product Manager, Developer Experience at IFS: work, biography, and recent changes to the site.';
    expect(home).toContain("'@type': 'WebSite'");
    expect(home).toContain(
      `'@type': 'WebSite',
      '@id': 'https://me.alehar.workers.dev/#website',
      url: 'https://me.alehar.workers.dev/',
      name: 'Alexander Härenstam | Product Manager, Developer Experience at IFS',
      publisher: { '@id': 'https://me.alehar.workers.dev/#person' },
      description:
        '${websiteDescription}'`
    );
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
  });

  it('lets Home WebPage.name read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(home).toContain("'@type': 'WebPage'");
    expect(home).toContain("'@id': 'https://me.alehar.workers.dev/#webpage'");
    expect(home).toContain(
      `'@type': 'WebPage',
      '@id': 'https://me.alehar.workers.dev/#webpage',
      url: 'https://me.alehar.workers.dev/',
      name: 'Alexander Härenstam | Product Manager, Developer Experience at IFS'`
    );
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
    expect(rss).toContain(
      '<title>Alexander Härenstam | Product Manager, Developer Experience at IFS</title>'
    );
    expect(rss).toContain('https://www.linkedin.com/in/alehar/');
    expect(rss).not.toContain('mailto:');
  });

  it('lets Home and Biography WebPage.description describe the page and read Product Manager, Developer Experience at IFS', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const homeDescription =
      'Alexander Härenstam, Product Manager, Developer Experience at IFS. Design systems, developer platforms, and Industrial AI copilots.';
    const bioDescription =
      'Biography of Alexander Härenstam, Product Manager, Developer Experience at IFS. Eight years at IFS. Software engineering and innovation management at Chalmers.';
    expect(home).toContain("'@type': 'WebPage'");
    expect(home).toContain(
      `'@type': 'WebPage',
      '@id': 'https://me.alehar.workers.dev/#webpage',
      url: 'https://me.alehar.workers.dev/',
      name: 'Alexander Härenstam | Product Manager, Developer Experience at IFS',
      about: { '@id': 'https://me.alehar.workers.dev/#person' },
      description:
        '${homeDescription}'`
    );
    expect(bio).toContain("'@type': 'WebPage'");
    expect(bio).toContain(
      `'@type': 'WebPage',
      '@id': 'https://me.alehar.workers.dev/biography/#webpage',
      url: 'https://me.alehar.workers.dev/biography/',
      name: 'Biography | Product Manager, Developer Experience at IFS',
      about: { '@id': 'https://me.alehar.workers.dev/#person' },
      description:
        '${bioDescription}'`
    );
    expect(home).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(bio).toContain("jobTitle: 'Product Manager, Developer Experience at IFS'");
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
    expect(bio).not.toContain('mailto:');
  });

  it('lets Work WebPage.description describe the work and read Product Manager, Developer Experience at IFS', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const webpageDescription =
      'Work by Alexander Härenstam, Product Manager, Developer Experience at IFS: the IFS Design System case, then earlier work.';
    expect(work).toContain("'@type': 'WebPage'");
    expect(work).toContain(
      `'@type': 'WebPage',
      '@id': 'https://me.alehar.workers.dev/work/#webpage',
      url: 'https://me.alehar.workers.dev/work/',
      name: 'Work | Product Manager, Developer Experience at IFS',
      description:
        '${webpageDescription}'`
    );
    expect(work).not.toContain('mailto:');
  });

  it('lets Work ItemList.description describe the list', () => {
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const itemListDescription = 'The IFS Design System case, then earlier work.';
    expect(work).toContain("'@type': 'ItemList'");
    expect(work).toContain(
      `'@type': 'ItemList',
      name: 'Work | Product Manager, Developer Experience at IFS',
      description: '${itemListDescription}'`
    );
    expect(work).not.toContain('mailto:');
  });

  it('lets the IFS Design System JSON-LD WebPage.name read Product Manager, Developer Experience at IFS', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("'@type': 'WebPage'");
    expect(slug).toContain(
      `'@type': 'WebPage',
          '@id': \`https://me.alehar.workers.dev/work/\${entry.id}/#webpage\`,
          url: \`https://me.alehar.workers.dev/work/\${entry.id}/\`,
          name:
            entry.id === 'ifs-design-system'
              ? 'IFS Design System | Product Manager, Developer Experience at IFS'
              : entry.id === 'user-behavior-analytics'
                ? 'User behavior analytics | Product Manager, Developer Experience at IFS'`
    );
    expect(slug).toContain("'@type': 'CreativeWork'");
    expect(slug).toContain(
      `'@type': 'CreativeWork',
          name: entry.data.title,`
    );
    expect(slug).not.toContain('mailto:');
  });

  it('lets the user behavior analytics JSON-LD WebPage.name read Product Manager, Developer Experience at IFS', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("'@type': 'WebPage'");
    expect(slug).toContain(
      `'@type': 'WebPage',
          '@id': \`https://me.alehar.workers.dev/work/\${entry.id}/#webpage\`,
          url: \`https://me.alehar.workers.dev/work/\${entry.id}/\`,
          name:
            entry.id === 'ifs-design-system'
              ? 'IFS Design System | Product Manager, Developer Experience at IFS'
              : entry.id === 'user-behavior-analytics'
                ? 'User behavior analytics | Product Manager, Developer Experience at IFS'`
    );
    expect(slug).toContain("'@type': 'CreativeWork'");
    expect(slug).toContain(
      `'@type': 'CreativeWork',
          name: entry.data.title,`
    );
    expect(slug).not.toContain('mailto:');
  });

  it('lets the AI coding copilots JSON-LD WebPage.name stay Alexander Härenstam', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("'@type': 'WebPage'");
    expect(slug).toContain('${entry.data.title} | Alexander Härenstam');
    expect(slug).toContain(
      `'@type': 'WebPage',
          '@id': \`https://me.alehar.workers.dev/work/\${entry.id}/#webpage\`,
          url: \`https://me.alehar.workers.dev/work/\${entry.id}/\`,
          name:
            entry.id === 'ifs-design-system'
              ? 'IFS Design System | Product Manager, Developer Experience at IFS'
              : entry.id === 'user-behavior-analytics'
                ? 'User behavior analytics | Product Manager, Developer Experience at IFS'`
    );
    expect(slug).not.toContain(
      "entry.id === 'ai-coding-copilots'\n                ? 'Internal AI coding copilots | Product Manager, Developer Experience at IFS'"
    );
    expect(slug).toContain("'@type': 'CreativeWork'");
    expect(slug).toContain(
      `'@type': 'CreativeWork',
          name: entry.data.title,`
    );
    expect(slug).not.toContain('mailto:');
  });

  it('lets every work-case JSON-LD WebPage and CreativeWork description read the case meta description', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const webPage = slug.slice(slug.indexOf("'@type': 'WebPage'"), slug.indexOf('breadcrumb:'));
    const creativeWork = slug.slice(
      slug.indexOf("'@type': 'CreativeWork'"),
      slug.indexOf('datePublished:')
    );
    expect(webPage).toContain('description: entry.data.metaDescription,');
    expect(creativeWork).toContain('description: entry.data.metaDescription,');
    expect(slug).not.toContain('Get in touch on LinkedIn.');
    expect(slug).not.toContain('mailto:');
  });

  it('lets the RSS title read Product Manager, Developer Experience at IFS', () => {
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(rss).toContain(
      '<title>Alexander Härenstam | Product Manager, Developer Experience at IFS</title>'
    );
    expect(rss).toContain('https://www.linkedin.com/in/alehar/');
    expect(rss).not.toContain('mailto:');
  });

  it('lets the RSS channel description describe the feed and read Product Manager, Developer Experience at IFS', () => {
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    const channelDescription =
      'Case studies from Alexander Härenstam, Product Manager, Developer Experience at IFS: IFS Design System, AI coding copilots, usage analytics, Chalmers thesis.';
    expect(rss).toContain(`<description>${channelDescription}</description>`);
    expect(rss).toContain(
      '<title>Alexander Härenstam | Product Manager, Developer Experience at IFS</title>'
    );
    expect(rss).toContain('https://www.linkedin.com/in/alehar/');
    expect(rss).not.toContain('mailto:');
  });

  it('lets the Home RSS alternate link title read Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(head).toContain('rel="alternate"');
    expect(head).toContain('type="application/rss+xml"');
    expect(head).toContain(
      'title="Alexander Härenstam | Product Manager, Developer Experience at IFS"'
    );
    expect(head).toContain('https://me.alehar.workers.dev/rss.xml');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(head).not.toContain('mailto:');
    expect(home).not.toContain('mailto:');
    expect(rss).toContain(
      '<title>Alexander Härenstam | Product Manager, Developer Experience at IFS</title>'
    );
    expect(rss).toContain('https://www.linkedin.com/in/alehar/');
    expect(rss).not.toContain('mailto:');
  });

  it('grounds llms.txt with Chalmers education and recruiter keywords', () => {
    const llms = sources.find((s) => s.path.endsWith('llms.txt'))!.text;
    expect(llms).toContain('Chalmers B.Sc. Software Engineering');
    expect(llms).toContain('Management and Economics of Innovation');
    expect(llms).toContain('Greater Stockholm');
    expect(llms).toContain('AI coding copilots');
    expect(llms).toContain('IFS Cloud');
  });

  it('ships a live sitemap at /sitemap.xml so search can find the pages', () => {
    expect(existsSync('src/pages/sitemap.xml.ts')).toBe(true);
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).toContain('https://me.alehar.workers.dev');
    expect(sitemap).toContain("liveOrigin = 'https://me.alehar.workers.dev'");
    expect(sitemap).toContain("'/'");
    expect(sitemap).toContain("'/work/'");
    expect(sitemap).toContain("'/biography/'");
    expect(sitemap).toContain("'/contact/'");
    expect(sitemap).toContain("'/this-site/'");
    expect(sitemap).toContain("'/roadmap/'");
    expect(sitemap).toContain("'/okr/'");
    expect(sitemap).not.toContain('UPCOMING.length > 0');
    expect(sitemap).toContain('ifs-design-system');
    expect(sitemap).not.toContain('/experimental/manifesto');
    expect(sitemap).not.toContain('/experimental/now');
    expect(sitemap).not.toContain('/experimental/reading-list');
    expect(sitemap).not.toContain('/whats-new');
    expect(sitemap).not.toContain('/work/lidkoping-stenhuggeri');
    expect(sitemap).not.toContain('localhost');
    expect(sitemap).not.toContain('harenstam.com');
    expect(sitemap).not.toContain('mailto:');
    expect(existsSync('src/pages/whats-new.astro')).toBe(true);
    expect(existsSync('src/content/work/lidkoping-stenhuggeri.md')).toBe(true);
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('adds robots noindex on the Lidköping Stenhuggeri work page and keeps the page', () => {
    expect(existsSync('src/content/work/lidkoping-stenhuggeri.md')).toBe(true);
    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    expect(lidkoping).toContain('title: Lidköping Stenhuggeri');
    expect(lidkoping).toContain('Early Android work, 2013');
    expect(lidkoping).not.toContain('mailto:');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("entry?.id === 'lidkoping-stenhuggeri' ? 'noindex'");
    expect(slug).toContain('robots={robots}');
    expect((slug.match(/noindex/g) || []).length).toBe(1);
    expect(slug).not.toContain('nofollow');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('<meta name="robots" content={robots} />');
    expect(head).not.toContain('nofollow');
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    expect(layout).toContain('robots={robots}');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).not.toContain('/work/lidkoping-stenhuggeri');
    expect(sitemap).toContain('ifs-design-system');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(work).not.toContain("'lidkoping-stenhuggeri'");
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('drops Lidköping Stenhuggeri from the Work index and keeps the page', () => {
    expect(existsSync('src/content/work/lidkoping-stenhuggeri.md')).toBe(true);
    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    expect(lidkoping).toContain('title: Lidköping Stenhuggeri');
    expect(lidkoping).toContain('Early Android work, 2013');
    expect(lidkoping).not.toContain('mailto:');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(work).not.toContain("'lidkoping-stenhuggeri'");
    expect(work).not.toContain('/work/lidkoping-stenhuggeri/');
    expect(work).not.toContain('Lidköping');
    expect(work).toContain("'ai-coding-copilots'");
    expect(work).toContain("'user-behavior-analytics'");
    expect(work).toContain("'master-thesis'");
    expect(work).toContain("featuredOrder = ['ifs-design-system']");
    expect(work).toContain('Earlier work');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("entry?.id === 'lidkoping-stenhuggeri' ? 'noindex'");
    expect(slug).toContain('lidkoping-stenhuggeri');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).not.toContain('/work/lidkoping-stenhuggeri');
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain('Disallow: /work/lidkoping-stenhuggeri/');
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(rss).not.toContain('/work/lidkoping-stenhuggeri');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('drops Lidköping Stenhuggeri from the RSS feed and keeps the page', () => {
    expect(existsSync('src/content/work/lidkoping-stenhuggeri.md')).toBe(true);
    const lidkoping = readFileSync('src/content/work/lidkoping-stenhuggeri.md', 'utf8');
    expect(lidkoping).toContain('title: Lidköping Stenhuggeri');
    expect(lidkoping).toContain('Early Android work, 2013');
    expect(lidkoping).not.toContain('mailto:');
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(rss).toContain("entry.id !== 'lidkoping-stenhuggeri'");
    expect(rss).not.toContain('/work/lidkoping-stenhuggeri');
    expect(rss).toContain('ifs-design-system');
    expect(rss).toContain('https://www.linkedin.com/in/alehar/');
    expect(rss).not.toContain('mailto:');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(work).not.toContain("'lidkoping-stenhuggeri'");
    expect(work).not.toContain('/work/lidkoping-stenhuggeri/');
    expect(work).not.toContain('Lidköping');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain("entry?.id === 'lidkoping-stenhuggeri' ? 'noindex'");
    expect(slug).toContain('lidkoping-stenhuggeri');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).not.toContain('/work/lidkoping-stenhuggeri');
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain('Disallow: /work/lidkoping-stenhuggeri/');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('adds robots noindex on What’s New and keeps the page', () => {
    expect(existsSync('src/pages/whats-new.astro')).toBe(true);
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    expect(page).toContain('robots="noindex"');
    expect(page).not.toContain('A public changelog of this site.');
    expect(page).toContain('What you can see on this site lately.');
    expect(page).toContain('title="What\'s New | Product Manager, Developer Experience at IFS"');
    expect(page).not.toContain('mailto:');
    expect(page).not.toContain('nofollow');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('<meta name="robots" content={robots} />');
    expect(head).not.toContain('nofollow');
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    expect(layout).toContain('robots={robots}');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).not.toContain('/whats-new');
    expect(sitemap).toContain('ifs-design-system');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('adds robots noindex on /experimental/now/ and /experimental/reading-list/ and keeps the pages', () => {
    expect(existsSync('src/pages/experimental/now.astro')).toBe(true);
    expect(existsSync('src/pages/experimental/reading-list.astro')).toBe(true);
    const now = readFileSync('src/pages/experimental/now.astro', 'utf8');
    expect(now).toContain('robots="noindex"');
    expect(now).toContain('https://www.linkedin.com/in/alehar/');
    expect(now).toContain('Product Manager, Developer Experience at IFS');
    expect(now).not.toContain('mailto:');
    expect(now).not.toContain('nofollow');
    const readingList = readFileSync('src/pages/experimental/reading-list.astro', 'utf8');
    expect(readingList).toContain('robots="noindex"');
    expect(readingList).toContain('https://www.linkedin.com/in/alehar/');
    expect(readingList).toContain('Reading list');
    expect(readingList).not.toContain('mailto:');
    expect(readingList).not.toContain('nofollow');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('<meta name="robots" content={robots} />');
    expect(head).not.toContain('nofollow');
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    expect(layout).toContain('robots={robots}');
    const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
    expect(sitemap).not.toContain('/experimental/now');
    expect(sitemap).not.toContain('/experimental/reading-list');
    expect(sitemap).toContain('ifs-design-system');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('points robots.txt at the live sitemap so search can find it', () => {
    expect(existsSync('public/robots.txt')).toBe(true);
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain('Disallow: /experimental/');
    expect(robots).toContain('Disallow: /whats-new/');
    expect(robots).toContain('Disallow: /work/lidkoping-stenhuggeri/');
    expect(robots).toContain('Sitemap: https://me.alehar.workers.dev/sitemap.xml');
    expect(robots).not.toContain('localhost');
    expect(robots).not.toContain('harenstam.com');
    expect(robots).not.toContain('mailto:');
  });

  it('ships a web app manifest so the live origin has a real manifest.webmanifest', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('rel="manifest"');
    expect(head).toContain('/manifest.webmanifest');
    expect(existsSync('public/manifest.webmanifest')).toBe(true);
    const manifest = readFileSync('public/manifest.webmanifest', 'utf8');
    expect(manifest).toContain('https://me.alehar.workers.dev');
    expect(manifest).toContain('Alexander Härenstam');
    expect(manifest).toContain('Product Manager, Developer Experience');
    expect(manifest).not.toContain('localhost');
    expect(manifest).not.toContain('harenstam.com');
    expect(manifest).not.toContain('mailto:');
    expect(manifest).not.toContain('portrait.png');
    expect(manifest).toContain('favicon.svg');
    expect(manifest).toContain('icon-192.png');
    expect(manifest).toContain('icon-512.png');
  });

  it('offers LinkedIn hire on the not-found page next to Return to Homepage', () => {
    const page = readFileSync('src/pages/404.astro', 'utf8');
    const content = readFileSync('src/components/NotFoundContent.astro', 'utf8');
    const notFound = `${page}\n${content}`;
    expect(page).toContain('NotFoundContent');
    expect(notFound).toContain('https://www.linkedin.com/in/alehar/');
    expect(notFound).toContain('Get in touch');
    expect(notFound).toContain('Return to Homepage');
    expect(notFound).toContain('<p class="cta-hint">LinkedIn</p>');
    expect(notFound).not.toContain('replies from me');
    expect(notFound).toContain('data-hire-event="hire_cta_click"');
    expect(notFound).toContain('data-hire-surface="404"');
    expect(content).toContain('title="Page not found"');
    expect(content).toContain('tagline="This page isn\'t here."');
    expect(notFound).not.toContain("Let's get you back on track.");
    expect(notFound).not.toContain('Lost in Orbit?');
    expect(page).toContain('title="Page not found | Product Manager, Developer Experience at IFS"');
    expect(page).toContain(
      'ogTitle="Page not found | Product Manager, Developer Experience at IFS"'
    );
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(page).toContain('description="This page isn\'t here."');
    expect(page).not.toContain('404 Error — this page was not found');
    expect(head).toContain('name="description" property="og:description" content={description}');
    expect(head).toContain('name="twitter:description" content={description}');
    expect(notFound).toContain('Product Manager, Developer Experience at IFS');
    expect(notFound).not.toContain('mailto:');
    expect(notFound).not.toContain('this is not on the site');
    expect(notFound).not.toContain("this isn't on the site yet");
    expect(notFound.toLowerCase()).not.toContain('this page is missing');
    expect(notFound.toLowerCase()).not.toContain("we couldn't find");
  });

  it('points 404 og:url and twitter:url at live Home', () => {
    const page = readFileSync('src/pages/404.astro', 'utf8');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(page).toContain('shareUrl="https://me.alehar.workers.dev/"');
    expect(page).toContain('canonicalUrl="https://me.alehar.workers.dev/"');
    expect(head).toContain('property="og:url"');
    expect(head).toContain('content={shareUrl}');
    expect(head).toContain('name="twitter:url"');
    expect(head).toContain('rel="canonical"');
    expect(head).toContain('href={canonicalUrl}');
  });

  it('GET /404/ returns HTTP 404', async () => {
    const page = readFileSync('src/pages/404.astro', 'utf8');
    const content = readFileSync('src/components/NotFoundContent.astro', 'utf8');
    const wrangler = readFileSync('wrangler.jsonc', 'utf8');
    const worker = readFileSync('src/cloudflare-worker.ts', 'utf8');
    expect(page).toContain('Astro.response.status = 404');
    expect(page).toContain('title="Page not found | Product Manager, Developer Experience at IFS"');
    expect(page).toContain('description="This page isn\'t here."');
    expect(page).toContain('shareUrl="https://me.alehar.workers.dev/"');
    expect(page).toContain('canonicalUrl="https://me.alehar.workers.dev/"');
    expect(content).toContain('title="Page not found"');
    expect(content).toContain('tagline="This page isn\'t here."');
    expect(content).toContain('https://www.linkedin.com/in/alehar/');
    expect(content).not.toContain('mailto:');
    expect(wrangler).toContain('./src/cloudflare-worker.ts');
    expect(wrangler).toContain('run_worker_first');
    expect(wrangler).toContain('"/404/"');
    expect(wrangler).toContain('"/404"');
    expect(worker).toContain('fetchDirectNotFound');
    expect(isDirectNotFoundPath('/404/')).toBe(true);
    expect(isDirectNotFoundPath('/404')).toBe(true);
    expect(isDirectNotFoundPath('/')).toBe(false);
    const html = "<h1>Page not found</h1><p>This page isn't here.</p>";
    const response = await fetchDirectNotFound(new Request('https://me.alehar.workers.dev/404/'), {
      fetch: async () => new Response(html, { status: 200 }),
    });
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('Page not found');
  });

  it('ships a live RSS feed at /rss.xml so visitors can follow new work', () => {
    expect(existsSync('src/pages/rss.xml.ts')).toBe(true);
    const rss = readFileSync('src/pages/rss.xml.ts', 'utf8');
    expect(rss).toContain('https://me.alehar.workers.dev');
    expect(rss).toContain(
      '<title>Alexander Härenstam | Product Manager, Developer Experience at IFS</title>'
    );
    expect(rss).toContain(
      '<description>Case studies from Alexander Härenstam, Product Manager, Developer Experience at IFS: IFS Design System, AI coding copilots, usage analytics, Chalmers thesis.</description>'
    );
    expect(rss).toContain('ifs-design-system');
    expect(rss).toContain("entry.id !== 'lidkoping-stenhuggeri'");
    expect(rss).not.toContain('/work/lidkoping-stenhuggeri');
    expect(rss).not.toContain('localhost');
    expect(rss).not.toContain('harenstam.com');
    expect(rss).not.toContain('mailto:');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('rel="alternate"');
    expect(head).toContain('type="application/rss+xml"');
    expect(head).toContain('https://me.alehar.workers.dev/rss.xml');
  });

  it('ships an apple-touch-icon so iOS home-screen requests do not 404', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain('rel="apple-touch-icon"');
    expect(head).toContain('/apple-touch-icon.png');
    expect(existsSync('public/apple-touch-icon.png')).toBe(true);
    expect(head).not.toContain('mailto:');
    expect(head).not.toContain('harenstam.com');
    expect(head).not.toContain('localhost');
  });

  it('rewrites /experimental/now/ for visitors, not a status note', () => {
    const now = readFileSync('src/pages/experimental/now.astro', 'utf8');
    expect(now).toContain('Product Manager, Developer Experience');
    expect(now).toContain('https://www.linkedin.com/in/alehar/');
    expect(now).toContain('Get in touch');
    expect(now).toContain('<p class="cta-hint">LinkedIn</p>');
    expect(now).not.toContain('replies from me');
    expect(now).toContain('Hero title="Product Manager, Developer Experience at IFS"');
    expect(now.replace(/\s+/g, ' ')).toContain('up to 2x faster delivery');
    expect(now).toContain('up to 30x ROI');
    expect(now).not.toContain('Strategic Pulse');
    expect(now).not.toContain('Driving enterprise AI');
    expect(now).not.toContain('mailto:');
    expect(now).not.toContain('this is not on the site');
    expect(now).not.toContain("this isn't on the site yet");
    expect(now).not.toContain('stay blank rather than invented');
    expect(now).not.toContain('only figures published here');
    expect(now).not.toContain('<strong>Status:</strong>');
    expect(now).not.toContain('high-impact');
  });

  it('rewrites /experimental/reading-list/ for visitors, not a bare book list', () => {
    const page = readFileSync('src/pages/experimental/reading-list.astro', 'utf8');
    expect(page).toContain('Product Manager, Developer Experience');
    expect(page).toContain('https://www.linkedin.com/in/alehar/');
    expect(page).toContain('Get in touch');
    expect(page).toContain('<p class="cta-hint">LinkedIn</p>');
    expect(page).not.toContain('replies from me');
    expect(page).toContain('High Output Management');
    expect(page).toContain('The Lean Startup');
    expect(page).toContain('Competing Against Luck');
    expect(page).toContain('Andrew Grove');
    expect(page).toContain('Eric Ries');
    expect(page).toContain('Clayton Christensen');
    const lede =
      page
        .match(/class="lede"[^>]*>([\s\S]*?)<\/p>/)?.[1]
        ?.replace(/\s+/g, ' ')
        .trim() ?? '';
    expect(lede).toContain('Product Manager, Developer Experience at IFS');
    expect(lede).toContain('Reading behind the work');
    expect(lede).not.toBe('Product Manager, Developer Experience at IFS.');
    expect(page).toContain('Grove on how managers multiply the output of a team.');
    expect(page).toContain('Ries on testing product ideas with real users before scaling.');
    expect(page).toContain('Christensen on jobs to be done');
    expect(page).toContain('building for the outcome someone is hiring a product to do');
    expect((page.match(/title: '/g) || []).length).toBe(3);
    expect(page).not.toContain('mailto:');
    expect(page).not.toContain('this is not a complete list');
    expect(page).not.toContain('more coming');
    expect(page).not.toContain('stay blank rather than invented');
    expect(page).not.toContain('this is not on the site');
    expect(page).not.toContain("this isn't on the site yet");
  });

  it('rewrites What’s New for visitors, not a project log', () => {
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(page).not.toContain('A real-time log of project milestones');
    expect(page).not.toContain('A public changelog of this site.');
    expect(page).not.toContain('Loading the latest site updates');
    expect(page).not.toContain('Loading...');
    expect(page).not.toContain('data-release-summary');
    expect(page).not.toContain('View ${release.version} on GitHub');
    expect(page).toContain('export const prerender = false');
    expect(page).toContain('What you can see on this site lately.');
    expect(page).toContain('title="What\'s New | Product Manager, Developer Experience at IFS"');
    expect(page).toContain('ogTitle="What\'s New | Product Manager, Developer Experience at IFS"');
    expect(page).toContain('Product Manager, Developer Experience');
    expect(page).toContain('toVisitorRelease');
    expect(page).toContain('ContactCTA');
    expect(page).toContain('loadWhatsNewReleases({ token })');
    expect(page).toContain('shouldShowUpdatesUnavailable(loaded, glance)');
    expect(page).not.toContain('caches.default');
    expect(page).toMatch(
      /<p class="updates-unavailable" role="status">\s*\{UPDATES_UNAVAILABLE_COPY\}\s*<\/p>\s*\)\s*\}\s*<p class="history">/
    );
    expect(page).toContain('LATEST_RELEASE_SNAPSHOT');
    expect(page).toContain('This week');
    expect(page).toContain('Full history on GitHub');
    expect(page).toContain('astro-cloudflare-personal-website/commits"');
    expect(page).not.toContain('/commits/main');
    expect(page).toContain('outline: 2px solid var(--accent-regular)');
    expect(page).toContain('outline-offset: 4px');
    expect(page).toContain('min(52rem, calc(100vw - 3rem))');
    expect(page).toContain('flex-direction: row');
    expect(page).toContain('.clusters');
    expect(page).not.toContain('.group + .group');
    expect(page).not.toContain('target="_blank"');
    expect(page).not.toContain("target = '_blank'");
    expect(page).not.toContain('noopener');
    expect(page).not.toContain('mailto:');
    expect(page).not.toContain('this is not on the site');
    expect(page).not.toContain("this isn't on the site yet");
    expect(page).not.toContain('stay blank rather than invented');
    expect(chat).toContain('max-height: 36dvh');
    expect(nav).toContain("href: '/whats-new/'");
    expect(robots).toContain('Disallow: /whats-new/');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).toContain('Get in touch');
    expect(cta).toContain('class="cta-hint">LinkedIn</p>');
    expect(cta).not.toContain('LinkedIn · replies from me');
    expect(cta).not.toContain('mailto:');
    expect(
      toVisitorChangelogTitle('41fe7ae feat: rewrite /experimental/now/ for visitors (#523)')
    ).toBe('Now page rewritten for visitors');
    expect(
      toVisitorChangelogTitle('41fe7ae feat: rewrite /experimental/now/ for visitors (#523)')
    ).not.toMatch(/41fe7ae|feat:|\(#523\)/);
    expect(
      toVisitorChangelogTitle('feat: rewrite /experimental/now/ for visitors (#523)')
    ).not.toContain('feat: rewrite /experimental/now/');
    expect(toVisitorChangelogTitle('feat: add a live RSS feed for the work (#520)')).toBe(
      'RSS feed of the work'
    );
    expect(toVisitorChangelogTitle('fix: drop sitemap URLs that 404 (#521)')).toBe(
      'Sitemap no longer lists pages that 404'
    );

    const api = readFileSync('src/pages/api/releases.ts', 'utf8');
    expect(api).toContain('toVisitorChangelogTitle');
    expect(api).toContain('toVisitorRelease');
    expect(api).toContain("from 'cloudflare:workers'");
    expect(api).toContain('GITHUB_TOKEN');
    expect(api).toContain('LATEST_RELEASE_SNAPSHOT');
    expect(api).toContain("'Cache-Control': 'public, max-age=60'");
    expect(api).not.toContain('CHAT_STORE');
    const githubUtil = readFileSync('src/utils/github-releases.ts', 'utf8');
    expect(githubUtil).not.toContain("from 'cloudflare:workers'");
    expect(githubUtil).not.toContain('GITHUB_TOKEN');
    expect(githubUtil).not.toContain('process.env');
    expect(githubUtil).toContain('FetchReleasesOptions');
    expect(githubUtil).not.toContain('CHAT_STORE');

    const rawNow = '- 41fe7ae feat: rewrite /experimental/now/ for visitors (#523)';
    const visitorNow = toVisitorRelease({
      body: rawNow,
      publishedAt: '2026-08-16T21:12:02Z',
      title: '2026.08.16.2111',
      url: 'https://github.com/alehar9320/astro-cloudflare-personal-website/releases/tag/2026.08.16.2111',
      version: '2026.08.16.2111',
    });
    expect(visitorNow.body).toBe('- Now page rewritten for visitors');
    expect(visitorNow.body).not.toMatch(/41fe7ae|feat:|\(#523\)/);
    expect(visitorNow.publishedAt).toBe('2026-08-16T21:12:02Z');
    expect(visitorNow.url).toContain('/releases/tag/2026.08.16.2111');

    const liveNames: Array<[string, string]> = [
      [
        '41fe7ae feat: rewrite /experimental/now/ for visitors (#523)',
        'Now page rewritten for visitors',
      ],
      [
        '8491e97 fix: drop experimental pages from the sitemap (#522)',
        'Experimental pages removed from the sitemap',
      ],
      ['62dd4d6 fix: drop sitemap URLs that 404 (#521)', 'Sitemap no longer lists pages that 404'],
      ['515bbf9 feat: add a live RSS feed for the work (#520)', 'RSS feed of the work'],
      [
        '8302a2a feat: offer LinkedIn hire on the not-found page (#519)',
        'Get in touch on LinkedIn from the not-found page',
      ],
      ['56c8462 feat: add a working web app manifest (#518)', 'Web app manifest'],
      ['75e03a6 feat: add a working apple-touch-icon (#517)', 'Home-screen icon'],
      [
        'e9ee7d1 feat: point robots.txt at the live sitemap (#516)',
        'robots.txt points at the sitemap',
      ],
      ['4b300bf feat: add a live sitemap for search (#515)', 'Sitemap of the live site'],
      [
        '7a10476 feat: add live rel=canonical for search and shares (#514)',
        'Canonical URL for the live site',
      ],
      ['467ba57 feat: make the twin the Home first-view (#513)', 'Chat is the first view on Home'],
      ['54d9a30 feat: put the Home headshot in the twin (#511)', 'Home headshot in the chat'],
      [
        '0bae8a2 fix: keep the docked chat FAB off footer GitHub at 1280 (#510)',
        'Chat button no longer covers the footer GitHub link',
      ],
      [
        'b3ff946 feat: conversational fold for the twin (#508)',
        'Conversational layout for the chat',
      ],
      [
        '80084aa feat: add PM/DevEx to work-case share description (#507)',
        'Work-case shares include Product Manager, Developer Experience',
      ],
      [
        'cd9c5a9 feat: work-case browser titles include PM/DevEx (#506)',
        'Work-case browser titles include Product Manager, Developer Experience',
      ],
      [
        'eacddb0 feat: work-case share preview includes PM/DevEx and LinkedIn (#505)',
        'Work-case share preview includes Product Manager, Developer Experience and LinkedIn',
      ],
      [
        'a2414f6 feat: point share URLs at the live site (#504)',
        'Share URLs point at the live site',
      ],
      [
        '54a4f7c feat: point structured data at the live site (#503)',
        'Structured data points at the live site',
      ],
      [
        '6b610e5 feat: put IFS Design System first and Lidköping last on /work (#496)',
        'IFS Design System first on Work, Lidköping last',
      ],
    ];
    expect(liveNames).toHaveLength(20);
    for (const [raw, visitor] of liveNames) {
      expect(toVisitorChangelogTitle(raw)).toBe(visitor);
      expect(toVisitorChangelogTitle(raw)).not.toMatch(/^[a-f0-9]{7}\s/i);
      expect(toVisitorChangelogTitle(raw)).not.toMatch(
        /^(feat|fix|chore|docs|refactor|test|style|perf|build|ci):/i
      );
      expect(toVisitorChangelogTitle(raw)).not.toMatch(/\(#\d+\)/);
    }
  });

  it('strips unused Hero shine and adds view-timeline Work/Biography entrance (#778)', () => {
    const hero = readFileSync('src/components/Hero.astro', 'utf8');
    const hireCta = readFileSync('src/components/CallToAction.astro', 'utf8');
    const contact = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const global = readFileSync('src/styles/global.css', 'utf8');

    expect(hero).not.toContain('@keyframes shine');
    expect(hero).not.toContain('animation: shine');
    expect(hero).not.toContain('.primary .title');
    expect(hero).not.toContain('-webkit-text-fill-color');
    expect(hero).not.toContain('background-clip: text');
    expect(hero).toContain('color: var(--gray-0)');

    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).toContain('Get in touch');
    expect(contact).not.toContain('mailto:');
    expect(hireCta).not.toContain('@keyframes');
    expect(hireCta).not.toContain('infinite');
    expect(hireCta).not.toContain('linear-gradient');
    expect(hireCta).toContain('enable_cta_tactile_v1');
    expect(hireCta).toContain('prefers-reduced-motion: reduce');
    expect(hireCta).toContain('transform: none');
    expect(hireCta).toContain('box-shadow: var(--shadow-sm)');

    expect(work).toContain('class="proof-card"');
    expect(work).toContain('<style is:inline>');
    expect(work).toContain('@supports (animation-timeline: view())');
    expect(work).toContain('animation-timeline: view()');
    expect(work).toContain('animation: enter-soft 400ms');
    expect(work).toContain('translate: 0 12px');
    expect(work).toContain('cubic-bezier(0.22, 1, 0.36, 1)');
    expect(work).toContain('<ContactCTA />'); // hire LinkedIn lives in chrome ContactCTA (#1104)
    const workGated = work.slice(work.indexOf('@supports (animation-timeline: view())'));
    expect(workGated).toContain('animation: enter-soft 400ms');
    expect(workGated).not.toContain('opacity: 0');
    expect(work.indexOf('opacity: 0')).toBeGreaterThan(work.indexOf('@keyframes enter-soft'));
    expect(work.indexOf('opacity: 0')).toBeLessThan(
      work.indexOf('@supports (animation-timeline: view())')
    );

    expect(bio).toContain('class="timeline"');
    expect(bio).toContain('<style is:inline>');
    expect(bio).toContain('.timeline > li');
    expect(bio).toContain('@supports (animation-timeline: view())');
    expect(bio).not.toContain('animation-delay');
    expect(bio).toContain('animation-range: entry 0% entry 40%');
    expect(bio).toContain('animation-range: entry 5% entry 45%');
    expect(bio).toContain('animation-range: entry 10% entry 50%');
    expect(bio).toContain('animation-range: entry 15% entry 55%');
    expect(bio).toContain('.timeline > li:nth-child');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
    const bioGated = bio.slice(bio.indexOf('@supports (animation-timeline: view())'));
    expect(bioGated).toContain('animation: enter-soft 400ms');
    expect(bioGated).not.toContain('opacity: 0');

    expect(home).not.toContain('enter-soft');
    expect(home).not.toContain('animation-timeline');
    expect(home).toContain('class="proof-card"');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(global).not.toContain('enter-soft');
    expect(global).not.toContain('animation-timeline');
  });

  it('cascades Biography timeline rows via per-item animation-range, not animation-delay (#892)', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    const gated = bio.slice(bio.indexOf('@supports (animation-timeline: view())'));
    expect(gated).toContain('animation: enter-soft 400ms cubic-bezier(0.22, 1, 0.36, 1) both');
    expect(gated).toContain('animation-timeline: view()');
    expect(gated).not.toContain('animation-delay');
    expect(gated).toContain('animation-range: entry 0% entry 40%');
    expect(gated).toContain('animation-range: entry 5% entry 45%');
    expect(gated).toContain('animation-range: entry 10% entry 50%');
    expect(gated).toContain('animation-range: entry 15% entry 55%');
    expect(bio).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('keeps home IFS proof program window (#1090)', () => {
    const index = readFileSync('src/pages/index.astro', 'utf8');
    expect(index).toContain('class="proof-card"');
    expect(index).toContain('href="/work/ifs-design-system/"');
    expect(index).toContain('class="proof-eyebrow"');
    expect(index).toContain('class="proof-window"');
    expect(index).toContain(
      'Apr 2022 – Feb 2025 · Product Manager, Product Experience (Design System) · Gothenburg'
    );
    expect(index).toContain('class="proof-outcome"');
    expect(index).toContain('Up to 2x faster delivery');
    expect(index).toContain('Up to 30x ROI');
    expect(index).toContain('Read the case');
    expect(index).not.toContain('mailto:');
  });

  it('joins desktop open chat into one sheet, not bar + foldup (#781)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const desktopOpen = chat.slice(chat.indexOf('/* Desktop open = one sheet'));
    expect(chat).toContain('<style is:inline>');
    expect(desktopOpen).toContain('.chat-container.is-open .chat-form');
    expect(desktopOpen).toContain('.chat-container.is-docked .chat-form');
    expect(desktopOpen).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(desktopOpen).toContain('max-width: min(52rem, calc(100vw - 3rem))');
    expect(desktopOpen).toContain('border-radius: 0');
    expect(desktopOpen).toContain('box-shadow: none');
    expect(desktopOpen).toContain('backdrop-filter: blur(16px) saturate(180%)');
    expect(chat).toContain('.chat-form {\n    padding: 1rem;');
    expect(chat).toContain('border-radius: 1rem 1rem 0 0');
    expect(chat).toContain('.chat-container.is-docked:not(.is-open):not(.is-prominent)');
    expect(chat).toContain('.chat-window.hidden');
    const phone = chat.slice(chat.indexOf('@media (max-width: 49.99em)'));
    expect(phone).toContain('.chat-container.is-open:not(.is-prominent) .chat-form');
    expect(phone).toContain('border-radius: 0');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(chat).not.toContain('mailto:');
  });

  it('wires the named PostHog hire action and keeps LinkedIn (#782)', () => {
    const hire = readFileSync('src/utils/hire-analytics.ts', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    const contact = readFileSync('src/pages/contact.astro', 'utf8');
    expect(hire).toContain("'Contact card — Get in touch / LinkedIn hire'");
    expect(hire).toContain('window.posthog?.capture?.');
    expect(hire).toContain('Fail-open');
    expect(hire).toContain('linkedin.com');
    expect(hire).toContain('Get in touch');
    expect(hire).not.toContain('mailto:');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('data-hire-event="hire_cta_click"');
    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).toContain('Get in touch');
    expect(contact).not.toContain('mailto:');
  });

  it('puts IFS case proof chips before the essay on the first screen (#783)', () => {
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(ds).not.toContain('## Metrics');
    expect(ds.indexOf('**Up to 2x faster** feature delivery')).toBeGreaterThan(
      ds.indexOf('<strong>TL;DR:</strong>')
    );
    expect(ds.indexOf('**Up to 2x faster** feature delivery')).toBeLessThan(
      ds.indexOf('## Problem')
    );
    expect(ds.indexOf('**Up to 30x ROI**')).toBeLessThan(ds.indexOf('## Problem'));
    expect(ds.indexOf('**Zeroheight Design System Awards, runner-up**')).toBeLessThan(
      ds.indexOf('## Problem')
    );
    expect(ds).toContain('up to 2x');
    expect(ds).toContain('up to 30x');
    expect(ds).toContain('on the initial investment');
    expect(slug).toContain('ds-first-page');
    expect(slug).toContain('ds-first');
    expect(slug).toContain('@media (max-width: 49.99em)');
    expect(slug).toContain('.ds-first-page header');
    expect(slug).toContain('padding-bottom: 0.35rem');
    expect(slug).toMatch(/\.ds-first-page\s*\{[\s\S]*?gap:\s*0\.35rem/);
    expect(slug).toContain("entry.id !== 'ifs-design-system'");
    expect(slug).toContain('.ds-proof :global(ul)');
    expect(slug).toContain('flex-wrap: wrap');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('ds-first');
    expect(ds).not.toContain('mailto:');
    // #979: IFS hire is chrome ContactCTA only; no in-body Get in touch.
    expect(ds).not.toContain('Get in touch on LinkedIn');
  });

  it('tightens IFS case-local spacing on short desktop so chips clear the composer (#801)', () => {
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(slug).toContain('@media (min-width: 50em) and (max-height: 45em)');
    expect(slug).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 45em\)[\s\S]*?\.ds-first-page\s*\{[\s\S]*?gap:\s*0\.35rem/
    );
    expect(slug).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 45em\)[\s\S]*?\.ds-first-page header[\s\S]*?padding-bottom:\s*0\.35rem/
    );
    expect(slug).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 45em\)[\s\S]*?\.ds-first :global\(\.tldr-box\)[\s\S]*?margin-bottom:\s*0\.25rem/
    );
    expect(slug).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 45em\)[\s\S]*?\.ds-proof :global\(\.tldr-box \+ ul\)[\s\S]*?margin-top:\s*0\.25rem/
    );
    expect(ds).toContain('**Up to 2x faster** feature delivery');
    expect(ds).toContain('**Up to 30x ROI**');
    expect(ds).toContain('**Zeroheight Design System Awards, runner-up**');
    expect(slug).toContain('@media (max-width: 49.99em)');
    expect(slug).toMatch(/\.ds-first-page\s*\{[\s\S]*?gap:\s*0\.35rem/);
    expect(slug).toContain('padding-bottom: 0.35rem');
  });

  it('keeps What’s New This week / Last 30 days visitor glance and drops farm noise (#784)', () => {
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    const glance = readFileSync('src/utils/whats-new-glance.ts', 'utf8');
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(page).toContain('This week');
    expect(page).toContain('Last 30 days');
    expect(page).toContain('What you can see on this site lately.');
    expect(page).toContain('Full history on GitHub');
    expect(page).not.toContain('mailto:');
    expect(glance).toContain('DROP_PATTERN');
    expect(glance).toMatch(/\\bengine\\b/);
    expect(glance).toMatch(/\\bjules\\b/);
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).not.toContain('mailto:');
  });

  it('keeps home proof continue clear of the docked composer on short desktop (#812)', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain('class="proof-affordance"');
    expect(home).toContain('Read the case');
    expect(home).toContain('min-height: 44px');
    expect(home).toContain('min-width: 44px');
    expect(home).toContain('text-decoration: underline');
    expect(home).toContain('@media (min-width: 50em) and (max-height: 52em)');
    expect(home).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 52em\)[\s\S]*?\.hero-copy\s*\{[\s\S]*?gap:\s*0\.15rem/
    );
    expect(home).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 52em\)[\s\S]*?\.proof-card\s*\{[\s\S]*?gap:\s*0\.1rem/
    );
    expect(home).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 52em\)[\s\S]*?\.hero-copy :global\(\.title\)[\s\S]*?font-size:\s*var\(--text-4xl\)/
    );
    expect(home).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.hero-copy :global\(\.stack\.gap-4\)[\s\S]*?gap:\s*0\.5rem/
    );
    expect(home).toContain('padding-bottom: 36dvh');
    expect(home).toContain('class="cta-hint">LinkedIn</p>');
    expect(home).not.toContain('LinkedIn · replies from me');
    expect(home).not.toContain('mailto:');
    expect(home).toContain('https://www.linkedin.com/in/alehar/');
    expect(home).toContain('Get in touch');
    expect(home).toContain('Up to 2x faster delivery');
    expect(home).toContain('Took the design system from first version to IFS Cloud.');
    expect(home).not.toContain('Explore');
    expect(home).not.toContain('See my work');
    expect(home).not.toContain('padding: 1.5rem');
    expect(home).not.toContain('border-radius: 1.5rem');
    expect(home).not.toContain('box-shadow: var(--shadow-sm)');
  });

  it('tightens What’s New desktop Last-30 spacing so outcome lines clear the composer (#813)', () => {
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    const glance = readFileSync('src/utils/whats-new-glance.ts', 'utf8');
    expect(page).toContain('@media (min-width: 50em)');
    expect(page).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.last-30 \.clusters[\s\S]*?flex-direction:\s*row/
    );
    expect(page).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.last-30 \.clusters[\s\S]*?gap:\s*0\.65rem/
    );
    expect(page).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.this-week,\s*\.last-30[\s\S]*?padding:\s*0\.75rem 1\.15rem/
    );
    expect(page).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.this-week li,\s*\.last-30 li[\s\S]*?line-height:\s*1\.3/
    );
    expect(page).toContain('@media (max-width: 30em)');
    expect(page).toMatch(
      /@media \(max-width: 30em\)[\s\S]*?\.last-30 \.clusters[\s\S]*?gap:\s*0\.25rem/
    );
    expect(page).toContain('This week');
    expect(page).toContain('Last 30 days');
    expect(page).toContain('What you can see on this site lately.');
    expect(page).toContain('Full history on GitHub');
    expect(glance).toContain('DROP_PATTERN');
    expect(glance).toMatch(/\\bengine\\b/);
    expect(glance).toMatch(/\\bjules\\b/);
  });

  it('tightens What’s New narrow-viewport spacing so Last-30 lines clear the composer (#802)', () => {
    const page = readFileSync('src/pages/whats-new.astro', 'utf8');
    const glance = readFileSync('src/utils/whats-new-glance.ts', 'utf8');
    expect(page).toContain('@media (max-width: 30em)');
    expect(page).toMatch(/@media \(max-width: 30em\)[\s\S]*?\.glance\s*\{[\s\S]*?gap:\s*0\.3rem/);
    expect(page).toMatch(
      /@media \(max-width: 30em\)[\s\S]*?\.this-week,\s*\.last-30[\s\S]*?padding:\s*0\.4rem 0\.85rem/
    );
    expect(page).toMatch(
      /@media \(max-width: 30em\)[\s\S]*?\.last-30 \.clusters[\s\S]*?gap:\s*0\.25rem/
    );
    expect(page).toMatch(
      /@media \(max-width: 30em\)[\s\S]*?\.this-week li,\s*\.last-30 li[\s\S]*?line-height:\s*1\.25/
    );
    expect(page).toContain('This week');
    expect(page).toContain('Last 30 days');
    expect(page).toContain('What you can see on this site lately.');
    expect(page).toContain('Full history on GitHub');
    expect(page).toContain('@media (min-width: 50em)');
    expect(page).toContain('flex-direction: row');
    expect(glance).toContain('DROP_PATTERN');
    expect(glance).toMatch(/\\bengine\\b/);
    expect(glance).toMatch(/\\bjules\\b/);
    expect(glance).toContain('WEEK_MS');
    expect(glance).toContain('MONTH_MS');
  });

  it('shows a tappable Work back-link on phone so a case cold land can continue (#822)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
    expect(slug).toContain('class="back-link"');
    expect(slug).toContain('href="/work/"');
    expect(slug).toContain('<Icon icon="arrow-left" /> Work');
    expect(slug).toContain('display: inline-flex');
    expect(slug).toContain('min-height: 44px');
    expect(slug).toContain('min-width: 44px');
    expect(slug).not.toMatch(/\.back-link\s*\{[^}]*display:\s*none/);
    expect(slug).toContain('@media (min-width: 50em) and (max-height: 45em)');
    expect(slug).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 45em\)[\s\S]*?\.ds-first-page\s*\{[\s\S]*?gap:\s*0\.35rem/
    );
    expect(slug).toContain("import ContactCTA from '../../components/ContactCTA.astro';");
    expect(slug).not.toContain('mailto:');
    // #979: IFS hire is chrome ContactCTA only; no in-body Get in touch.
    expect(ds).not.toContain('Get in touch on LinkedIn');
    expect(ds).not.toContain('mailto:');
    expect(work).toContain('class="proof-card"');
    expect(work).toContain('href="/work/ifs-design-system/"');
    expect(work).toContain('Read the case');
    expect(work).toContain('proof-affordance');
    expect(work).toContain('work-first');
    expect(work).toContain('min-height: 44px');
    expect(work).toContain('min-width: 44px');
    expect(work).toContain('@media (max-width: 49.99em)');
    expect(work).toMatch(
      /@media \(max-width: 49\.99em\)[\s\S]*?\.work-first\s*\{[\s\S]*?gap:\s*0\.5rem/
    );
    expect(work).toMatch(
      /@media \(max-width: 49\.99em\)[\s\S]*?\.tldr-box\s*\{[\s\S]*?padding:\s*0\.5rem 0\.75rem/
    );
    expect(work).toMatch(
      /@media \(max-width: 49\.99em\)[\s\S]*?\.proof-card\s*\{[\s\S]*?padding:\s*0\.85rem/
    );
    expect(work).toContain('@media (min-width: 50em) and (max-height: 52em)');
    expect(work).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 52em\)[\s\S]*?\.work-first\s*\{[\s\S]*?gap:\s*0\.5rem/
    );
    expect(work).toMatch(
      /@media \(min-width: 50em\) and \(max-height: 52em\)[\s\S]*?\.proof-card\s*\{[\s\S]*?padding:\s*1\.25rem/
    );
    expect(work).toMatch(
      /@media \(min-width: 50em\)[\s\S]*?\.proof-card\s*\{[\s\S]*?padding:\s*1\.5rem/
    );
    expect(work).not.toContain('padding: 2.5rem');
    expect(work).toContain('<ContactCTA />'); // hire LinkedIn lives in chrome ContactCTA (#1104)
    expect(work).not.toContain('mailto:');
    expect(work).toContain("import ContactCTA from '../components/ContactCTA.astro';");
  });

  it('hides Live badge in open chat on desktop and mobile (quieter Live)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-live"');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toMatch(/is-open[\s\S]*#chat-live[\s\S]*display:\s*none/);
    expect(chat).toContain('id="status-announcer"');
    expect(chat).not.toContain('mailto:');
  });

  it('keeps master-thesis WebPage.name IFS role in JSON-LD schema', () => {
    const src = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    expect(src).toContain("entry.id === 'master-thesis'");
    expect(src).toContain(
      '"Chalmers master\'s thesis | Product Manager, Developer Experience at IFS"'
    );
    expect(src).toContain("'@type': 'WebPage'");
    expect(src).toContain("'@type': 'CreativeWork'");
    const creativeAt = src.indexOf("'@type': 'CreativeWork'");
    expect(creativeAt).toBeGreaterThan(0);
    const creativeBlock = src.slice(creativeAt, creativeAt + 200);
    expect(creativeBlock).toContain('name: entry.data.title');
  });

  it('keeps chat suggestion chips at 44px height with a visible focus ring', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).toContain('class="chat-suggestion"');
    expect(chat).toMatch(/\.chat-suggestion\s*\{[\s\S]*?min-height:\s*44px;/);
    expect(chat).toMatch(
      /\.chat-suggestion:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*2px;/
    );
    expect(chat).not.toContain('mailto:');
  });

  it('keeps nav social icon links with a visible focus ring', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toMatch(
      /\.social:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(nav).toContain("class:list={['social'");
    expect(nav).toContain('<span class="sr-only">{label}</span>');
    expect(nav).toContain('https://www.linkedin.com/in/alehar');
    expect(nav).not.toContain('mailto:');
  });

  it('locks home proof-card keyboard focus-visible ring', () => {
    const home = readFileSync('src/pages/index.astro', 'utf8');
    expect(home).toContain('class="proof-card"');
    expect(home).toContain('href="/work/ifs-design-system/"');
    expect(home).toMatch(
      /\.proof-card:focus-visible\s*\{[\s\S]*?outline:\s*2px solid var\(--accent-regular\)/
    );
    expect(home).toMatch(/\.proof-card:focus-visible\s*\{[\s\S]*?outline-offset:\s*4px/);
  });

  it('keeps /roadmap/ proof-affordance Read the case at 44px', () => {
    const roadmap = readFileSync('src/pages/roadmap.astro', 'utf8');
    expect(roadmap).toContain('class="proof-card"');
    expect(roadmap).toContain('href="/work/ifs-design-system/"');
    expect(roadmap).toContain('class="proof-affordance"');
    expect(roadmap).toContain('Read the case');
    expect(roadmap).toMatch(
      /\.proof-affordance\s*\{[\s\S]*?min-height:\s*44px[\s\S]*?min-width:\s*44px/
    );
  });

  it('code-splits posthog-js behind idle and key gate', () => {
    const ph = readFileSync('src/components/PostHog.astro', 'utf8');
    expect(ph).toContain("await import('posthog-js')");
    expect(ph).toContain('requestIdleCallback');
    expect(ph).toContain('PUBLIC_POSTHOG_KEY');
    expect(ph).toMatch(/if\s*\(\s*!posthogKey\s*\)\s*return/);
    expect(ph).not.toMatch(/from\s+['"]posthog-js['"]/);
  });

  it('keeps plain content links keyboard focus-visible outline', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(css).toContain('a:not([class]):focus-visible');
    expect(css).toMatch(
      /a:not\(\[class\]\):focus-visible\s*\{[\s\S]*?outline:\s*2px solid var\(--accent-regular\)/
    );
    expect(css).toMatch(/a:not\(\[class\]\):focus-visible\s*\{[\s\S]*?outline-offset:\s*4px/);
  });

  it('keeps Clear and Close chat 44px targets and focus-visible outline', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-clear"');
    expect(chat).toContain('aria-label="Clear conversation"');
    expect(chat).toContain('id="chat-close"');
    expect(chat).toContain('aria-label="Close chat"');
    expect(chat).toMatch(/\.chat-clear\s*\{[\s\S]*?min-height:\s*44px[\s\S]*?min-width:\s*44px/);
    expect(chat).toMatch(/\.chat-close\s*\{[\s\S]*?min-height:\s*44px[\s\S]*?min-width:\s*44px/);
    expect(chat).toMatch(
      /\.chat-clear:focus-visible,\s*\n\s*\.chat-close:focus-visible\s*\{[\s\S]*?outline:\s*2px solid var\(--accent-regular\)/
    );
    expect(chat).toMatch(
      /\.chat-clear:focus-visible,\s*\n\s*\.chat-close:focus-visible\s*\{[\s\S]*?outline-offset:\s*2px/
    );
  });

  it('keeps chat Send at 44px width with a visible focus ring', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-send"');
    expect(chat).toContain('class="chat-send"');
    expect(chat).toContain('aria-label="Send message"');
    expect(chat).toMatch(/\.chat-form\s+button\.chat-send\s*\{[\s\S]*?min-width:\s*44px;/);
    expect(chat).toMatch(
      /\.chat-form\s+button\.chat-send:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(chat).not.toContain('mailto:');
  });

  it('keeps header Nav LinkedIn href with trailing slash (#1112)', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toContain("href: 'https://www.linkedin.com/in/alehar/'");
    expect(nav).not.toContain("href: 'https://www.linkedin.com/in/alehar',");
    expect(nav).not.toContain('mailto:');
  });

  it('keeps Biography Get in touch in chrome, not under education (#1103)', () => {
    const page = readFileSync('src/pages/biography.astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const mainEnd = page.indexOf('</main>');
    const ctaAt = page.indexOf('<ContactCTA />');
    expect(mainEnd).toBeGreaterThan(-1);
    expect(ctaAt).toBeGreaterThan(mainEnd);
    expect(page).not.toMatch(/Get in touch on\s*\{?\s*'?\s*<a[^>]*linkedin\.com\/in\/alehar/);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });

  it('keeps Footer LinkedIn hire Contact card attrs (#1118)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('href="https://www.linkedin.com/in/alehar/"');
    expect(footer).toContain('data-hire-event="linkedin_click"');
    expect(footer).toContain('data-hire-surface="footer"');
    expect(footer).toContain('blog.ifs.com/author/alexander-harenstam/');
    expect(footer).toContain('https://github.com/alehar9320');
    // Blog + GitHub stay untagged as hire
    const blogBlock = footer.slice(
      footer.indexOf('blog.ifs.com'),
      footer.indexOf('https://github.com/alehar9320')
    );
    expect(blogBlock).not.toContain('data-hire-event');
    expect(footer).not.toContain('mailto:');
  });

  it('keeps Contact quiet hire as exact LinkedIn, no twin-mouth (#824)', () => {
    const contact = readFileSync('src/pages/contact.astro', 'utf8');
    expect(contact).toContain('<p class="cta-hint">LinkedIn</p>');
    expect(contact).not.toContain('LinkedIn · replies from me');
    expect(contact).not.toContain('replies from me');
    expect(contact).toContain('https://www.linkedin.com/in/alehar/');
    expect(contact).toContain('Get in touch');
    expect(contact).not.toContain('mailto:');
    expect(contact).toContain('min-height: 44px');
    expect(contact).toContain('min-width: 44px');
  });

  it('keeps one desktop chat width docked and open (#832)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const desktopOpen = chat.slice(chat.indexOf('/* Desktop open = one sheet'));
    expect(desktopOpen).toContain('.chat-container.is-docked .chat-form');
    expect(desktopOpen).toContain('.chat-container.is-open .chat-form');
    expect(desktopOpen).toContain('.chat-container.is-open .chat-window');
    expect(desktopOpen).toContain('width: min(52rem, calc(100vw - 3rem))');
    expect(desktopOpen).toContain('max-width: min(52rem, calc(100vw - 3rem))');
    expect(chat).not.toContain('max-width: none');
    expect(chat).not.toContain('transition:\n        width');
    expect(chat).toContain('max-height: 36dvh');
    expect(chat).not.toContain('height: 62dvh');
    expect(chat).not.toContain('mailto:');
  });
  it('self-hosts Public Sans + Rubik woff2 with no Google Fonts (#889)', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(head).not.toContain('fonts.googleapis.com');
    expect(head).not.toContain('fonts.gstatic.com');
    expect(head).toContain('rel="preload"');
    expect(head).toContain('as="font"');
    expect(head).toContain('type="font/woff2"');
    expect(head).toContain('href="/fonts/public-sans-400.woff2"');
    expect(head).toContain('href="/fonts/rubik-600.woff2"');
    expect(head).not.toContain('public-sans-400-italic');
    expect(head).not.toContain('public-sans-700');
    expect(head).not.toContain('rubik-500');
    expect(css).toContain('@font-face');
    expect(css).toContain("url('/fonts/public-sans-400.woff2')");
    expect(css).toContain("url('/fonts/public-sans-400-italic.woff2')");
    expect(css).toContain("url('/fonts/public-sans-700.woff2')");
    expect(css).toContain("url('/fonts/rubik-500.woff2')");
    expect(css).toContain("url('/fonts/rubik-600.woff2')");
    expect(css).toContain('font-display: swap');
    expect(css).toContain('size-adjust: 100%');
    expect(css).toContain("--font-body: 'Public Sans', var(--font-system);");
    expect(css).toContain('--font-brand: Rubik, var(--font-system);');
    expect(existsSync('public/fonts/public-sans-400.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-400-italic.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-700.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-500.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-600.woff2')).toBe(true);
  });

  it('loads a tiny chat avatar instead of portrait.png in the composer', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(chat).toContain('id="chat-form"');
    expect(chat).toContain('class="chat-header-avatar"');
    expect(chat).toContain('src="/assets/chat-avatar.webp"');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('alt=""');
    expect(chat).toContain('decoding="async"');
    expect(chat).not.toContain('src="/assets/portrait.png"');
    expect(chat).not.toContain('.avif');
    expect(chat).not.toMatch(/chat-header-avatar[\s\S]*loading="lazy"/);
    expect(existsSync('public/assets/chat-avatar.webp')).toBe(true);
    expect(readFileSync('public/assets/chat-avatar.webp').byteLength).toBeLessThanOrEqual(8192);
    expect(existsSync('public/assets/portrait.png')).toBe(true);
    expect(head).toContain("shareImage = 'https://me.alehar.workers.dev/assets/portrait.png'");
  });

  it('shows visible (opens in a new tab) on footer external target=_blank links (#1162)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const warning = '(opens in a new tab)';
    const anchors = [
      'https://www.google.com/maps/place/Stockholm/',
      'https://www.google.com/maps/place/Sweden/',
      'https://www.linkedin.com/in/alehar/',
      'https://blog.ifs.com/author/alexander-harenstam/',
      'https://github.com/alehar9320',
    ];
    for (const href of anchors) {
      const i = footer.indexOf(`href="${href}"`);
      expect(i).toBeGreaterThan(-1);
      const slice = footer.slice(i, i + 280);
      expect(slice).toContain('target="_blank"');
      expect(slice).toContain('noopener noreferrer');
      expect(slice).toContain(warning);
      expect(slice).not.toMatch(/class="[^"]*sr-only[^"]*"[^>]*>\s*\(opens in a new tab\)/);
    }
    expect(footer).not.toContain('mailto:');
  });

  it('wraps earlier-work title and dek in one continue (#1026)', () => {
    const page = readFileSync('src/pages/work.astro', 'utf8');
    // Title + blurb must share one anchor in the earlier map (not sibling <p> outside <a>).
    expect(page).toMatch(
      /earlier\.map[\s\S]*?<a[\s\S]*?\{project\.data\.title\}[\s\S]*?\{earlierBlurb\[project\.id\]\}[\s\S]*?<\/a>/
    );
    expect(page).toContain('ai-coding-copilots');
    expect(page).toContain('<ContactCTA />');
    expect(page).toContain('proof-card');
  });

  it('keeps theme toggle keyboard focus-visible and Toggle theme label', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    expect(nav).toContain("import ThemeToggle from './ThemeToggle.astro';");
    expect(nav).toContain('<ThemeToggle />');
    expect(nav).toContain('https://www.linkedin.com/in/alehar');
    expect(nav).not.toContain('mailto:');
    expect(toggle).toContain('aria-label="Toggle theme"');
    expect(toggle).toContain('<button type="button"');
    expect(toggle).toContain('button:focus-visible {');
    const focusAt = toggle.indexOf('button:focus-visible {');
    expect(focusAt).toBeGreaterThan(0);
    const focusBlock = toggle.slice(focusAt, toggle.indexOf('}', focusAt));
    expect(focusBlock).toContain('outline: 2px solid var(--accent-regular)');
    expect(focusBlock).toContain('outline-offset: -2px');
    expect(toggle).toContain("button.setAttribute('aria-pressed', String(dark))");
    expect(toggle).toContain(
      "button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`)"
    );
  });

  it('keeps footer text links with a visible focus ring', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toMatch(
      /footer a:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('href="/roadmap/"');
    expect(footer).toContain('href="/okr/"');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('gives thesis case a continue to IFS Design System after Outcome (#1022)', () => {
    const md = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const outcomeIdx = md.indexOf('## Outcome');
    const continueIdx = md.indexOf('class="case-continue"');
    expect(outcomeIdx).toBeGreaterThan(-1);
    expect(continueIdx).toBeGreaterThan(outcomeIdx);
    expect(md).not.toContain('mailto:');
  });

  it('gives analytics case a continue to IFS Design System (#1021)', () => {
    const md = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    expect((md.match(/## Problem/g) || []).length).toBe(1);
    expect((md.match(/## Approach/g) || []).length).toBe(1);
    expect((md.match(/## Outcome/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
  });

  it('keeps default third starter chip on Developer Experience not Industrial AI bet (#1056)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('sets page-aware starter chips from pathname map (#1012)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const suggestionButtons = chat.match(/class="chat-suggestion"/g) || [];
    expect(suggestionButtons.length).toBeGreaterThanOrEqual(3);
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('location.pathname');
    expect(chat).toContain("What's your path to DevEx at IFS?");
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('names open-chat header AI twin (#1055)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('<span class="chat-header-name">AI twin</span>');
    expect(chat).not.toContain('<span class="chat-header-name"></span>');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toContain('>Live</');
    expect(chat).not.toContain('Ask Alexander');
    expect(chat).not.toContain('mailto:');
  });

  it('quiets open-chat welcome p to AI honesty only (#1043)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('welcome-message');
    expect(chat).toContain("I'm an AI with his context. I can get things wrong.");
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*DevEx,/);
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).not.toContain('mailto:');
  });

  it('hides Live badge in open chat on mobile (quieter Live)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-live"');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toMatch(
      /@media\s*\(\s*max-width:\s*49\.99em\s*\)[\s\S]*#chat-live[\s\S]*display:\s*none/
    );
    expect(chat).toContain('id="status-announcer"');
    expect(chat).not.toContain('mailto:');
  });

  it('keeps site-title free of logo wobble chrome', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).not.toContain('enable_logo_wobble_v1');
    expect(nav).not.toContain('isLogoWobbleEnabled');
    expect(nav).not.toContain('logo-wobble');
    expect(nav).not.toContain('keyframes wobble');
    expect(nav).toContain('class="site-title"');
  });

  it('quiets this-site digital twin wording to AI (#1025)', () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).not.toMatch(/digital twin/i);
    expect(page).toContain(
      'The chat at the bottom is AI with his context. It can get things wrong. It is not him.'
    );
  });

  it('keeps MainHead default title as Alexander Härenstam | Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain(
      "title = 'Alexander Härenstam | Product Manager, Developer Experience at IFS'"
    );
    expect(head).toContain('<title>{title}</title>');
    expect(head).not.toContain('mailto:');
  });

  it("lets What's New in the this-site sentence open /whats-new/ same tab", () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).toContain('<a href="/whats-new/">What\'s New</a>');
    expect(page).toContain('is what you can see on this site lately.');
    const linkAt = page.indexOf('<a href="/whats-new/">What\'s New</a>');
    expect(linkAt).toBeGreaterThanOrEqual(0);
    const near = page.slice(Math.max(0, linkAt - 120), linkAt + 160);
    expect(near).not.toContain('min-height: 44px');
    expect(near).not.toContain('min-width: 44px');
    expect(near).not.toContain('target="_blank"');
    expect(page).not.toContain('mailto:');
    expect(page.indexOf('<ContactCTA />')).toBeGreaterThan(page.indexOf('</main>'));
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('gives #chat-input accessible name Message and keeps Send message', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const inputAt = chat.indexOf('id="chat-input"');
    expect(inputAt).toBeGreaterThanOrEqual(0);
    const near = chat.slice(Math.max(0, inputAt - 80), inputAt + 200);
    expect(near).toContain('<input');
    expect(near).toContain('type="text"');
    expect(near).toContain('placeholder="Message…"');
    expect(near).toContain('aria-label="Message"');
    expect(chat).toContain('id="chat-send"');
    expect(chat).toContain('aria-label="Send message"');
  });

  it('gives the IFS case one onward read to the copilots case (next-case)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    // Whitespace-tolerant: Prettier may wrap the link text onto its own line.
    const linkAt = slug.search(
      /href="\/work\/ai-coding-copilots\/"\s*>\s*Next:\s+Internal AI coding copilots/
    );
    const mainEnd = slug.indexOf('</main>');
    expect(linkAt).toBeGreaterThan(-1);
    expect(linkAt).toBeLessThan(mainEnd);
    expect(slug).toContain("entry.id === 'ifs-design-system' && (");
    expect(slug).toContain('class="next-case"');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('gives Biography copilots mention a continue to the copilots case', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(bio).toMatch(
      /<a href="\/work\/ai-coding-copilots\/"\s*>internal AI coding copilots<\/a\s*>/
    );
    expect(bio).toContain('href="/work/ifs-design-system/"');
    expect(bio).toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain('mailto:');
  });

  it('exposes window.posthog after idle init so hire Contact card can capture (#hire-ph)', () => {
    const ph = readFileSync('src/components/PostHog.astro', 'utf8');
    expect(ph).toContain("await import('posthog-js')");
    expect(ph).toContain('posthog.init(');
    expect(ph).toMatch(/window\.posthog\s*=\s*posthog/);
    expect(ph).toContain('PUBLIC_POSTHOG_KEY');
    expect(ph).toContain('requestIdleCallback');
    expect(ph).not.toMatch(/^import\s+.*from\s+['"]posthog-js['"]/m);
  });

  it('footer colophon has no visitor visit-count control (#1045)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('class="colophon"');
    expect(footer).toContain("What's New");
    expect(footer).toContain('This site');
    expect(footer).toContain("What's next");
    expect(footer).toContain('Site success');
    expect(footer).not.toContain('data-visit-stats');
    expect(footer).not.toContain('data-visit-count');
    expect(footer).not.toContain('visit-glance-panel');
    expect(footer).not.toContain('/api/visits');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('keeps nav text links with a visible focus ring', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toMatch(
      /\.link:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(nav).toContain('class="link"');
    expect(nav).toContain("href: '/work/'");
    expect(nav).toContain("href: '/biography/'");
    expect(nav).toContain("href: '/contact/'");
    expect(nav).not.toContain('mailto:');
  });

  it('keeps analytics case Get in touch in chrome/footer, not under the H1 (#929)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const headerStart = slug.indexOf('<header>');
    const headerEnd = slug.indexOf('</header>');
    expect(headerStart).toBeGreaterThan(-1);
    expect(headerEnd).toBeGreaterThan(headerStart);
    const header = slug.slice(headerStart, headerEnd);
    expect(header).toContain('<Hero');
    expect(header).not.toContain('<ContactCTA');
    expect(slug).toContain('<ContactCTA />');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(headerEnd);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });
});

describe('chat open stage clears the header nav (#939 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('desktop open stage top comes from --chat-stage-top with a 5rem fallback', () => {
    expect(chat).toMatch(
      /@media \(min-width: 50em\) \{\s*\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: var\(--chat-stage-top, 5rem\) 0 0 0;/
    );
    expect(chat).not.toContain('inset: 5rem 0 0 0;');
  });

  it('measures the header row bottom before the chat opens', () => {
    expect(chat).toContain("'nav .menu-header'");
    expect(chat).toContain("'#menu-content .nav-items'");
    expect(chat).toContain("'#menu-content .menu-footer'");
    expect(chat).toContain("chatContainer.style.setProperty('--chat-stage-top'");
    expect(chat).toContain('const CHAT_STAGE_MIN_PX = 80;');
    expect(chat).toMatch(/if \(expand\) \{\s*syncChatStageTop\(\);/);
  });

  it('keeps phone open chat full page', () => {
    expect(chat).toMatch(
      /@media \(max-width: 49\.99em\) \{[\s\S]*?\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: 0;\s*padding-top: 0;[\s\S]*?height: 100dvh;/
    );
  });
});

describe('hire hint is just LinkedIn everywhere (#990 / #761 Eden copy lock)', () => {
  // Tests legitimately keep the old copy in negative assertions, so skip them.
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('no file under src/ says replies from me', () => {
    const sources = listSourceFiles('src');
    expect(sources).toContain(join('src', 'components', 'ContactCTA.astro'));
    const offenders = sources.filter((path) =>
      /replies\s+from\s+me/i.test(readFileSync(path, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});

describe('chat open stage follows the header on scroll (#1633 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('recomputes the open stage top on a passive, rAF-throttled scroll listener', () => {
    expect(chat).toMatch(
      /if \(expand\) \{\s*syncChatStageTop\(\);\s*window\.addEventListener\('scroll', onChatStageScroll, \{ passive: true \}\);/
    );
    expect(chat).toMatch(
      /function onChatStageScroll\(\) \{\s*if \(chatStageScrollFrame\) return;\s*chatStageScrollFrame = requestAnimationFrame\(\(\) => \{\s*chatStageScrollFrame = 0;\s*syncChatStageTop\(\);/
    );
  });

  it('removes the scroll listener and cancels a pending frame when chat closes', () => {
    expect(chat).toMatch(
      /function unbindChatStageScroll\(\) \{\s*window\.removeEventListener\('scroll', onChatStageScroll\);\s*if \(chatStageScrollFrame\) \{\s*cancelAnimationFrame\(chatStageScrollFrame\);/
    );
    expect(chat).toMatch(/\} else \{\s*unbindChatStageScroll\(\);\s*\}\s*\};/);
  });
});

describe('/work/ hire door is the counted ContactCTA (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('ContactCTA on /work/ carries hire_cta_click / contact_cta', () => {
    expect(work).toContain('<ContactCTA />');
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('/work/ Earlier work ends on the normal section rhythm (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');

  it('drops the phone FAB-clearance bottom padding on .earlier (ContactCTA clears the FAB)', () => {
    const earlierRule = work.match(/\n {2}\.earlier \{[^}]*\}/)?.[0] ?? '';
    expect(earlierRule).toContain('display: flex;');
    expect(earlierRule).not.toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(earlierRule).toContain('padding-right: var(--chat-fab-clearance);');
  });
});

describe('IFS Design System case hire is counted from chrome only (#979)', () => {
  const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
  const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('has no in-body LinkedIn link; ContactCTA after </main> carries hire_cta_click / contact_cta', () => {
    expect(ds).not.toMatch(/<a [^>]*linkedin\.com/);
    expect(ds).not.toContain('Get in touch on LinkedIn');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(slug.indexOf('</main>'));
    expect(cta).toMatch(/\bhref="https:\/\/www\.linkedin\.com\/in\/alehar\/"/);
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('every hire surface the site emits is a known HireSurface', () => {
  const analytics = readFileSync('src/utils/hire-analytics.ts', 'utf8');
  const union = analytics.match(/export type HireSurface =([^;]+);/)?.[1] ?? '';
  const known = new Set([...union.matchAll(/(['"`])([^'"`]+)\1/g)].map((m) => m[2]));

  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('lists every data-hire-surface / surface / trackHireEvent value used in src/', () => {
    const used = new Set<string>();
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      // Single, double or backtick quotes.
      for (const re of [
        /data-hire-surface=(?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /\bsurface: (?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /trackHireEvent\(\s*(["'`])[^"'`]+\1\s*,\s*(?<q>["'`])(?<surface>[^"'`]+)\k<q>\s*\)/g,
      ]) {
        for (const m of text.matchAll(re)) used.add(m.groups!.surface);
      }
    }
    expect(known.size).toBeGreaterThan(0);
    expect(used).toContain('404');
    expect(used).toContain('fab');
    // Direction: every used value must be listed. Listed-but-unused is allowed
    // (case_study is legacy, kept for older PostHog data).
    expect([...used].filter((surface) => !known.has(surface))).toEqual([]);
    expect(known).toContain('case_study');
  });
});

describe('work case meta descriptions describe the case, not the hire CTA', () => {
  const caseFiles = readdirSync('src/content/work').filter((name) => name.endsWith('.md'));

  it.each(caseFiles)('%s has a case meta description without Get in touch, 1-160 chars', (name) => {
    const md = readFileSync(join('src/content/work', name), 'utf8');
    const frontmatter = md.split('---')[1] ?? '';
    const meta = frontmatter.match(/\nmetaDescription: >-\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    const description = frontmatter.match(/\ndescription: \|\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    expect(meta.length).toBeGreaterThan(0);
    expect(meta.length).toBeLessThanOrEqual(160);
    expect(meta).not.toMatch(/get in touch/i);
    expect(meta).not.toMatch(/several millions|used by millions/i);
    expect(description.length).toBeGreaterThan(0);
    expect(description).not.toMatch(/get in touch/i);
  });

  it('covers all five case pages', () => {
    expect(caseFiles).toHaveLength(5);
  });
});

describe('page and feed descriptions describe the page, not the hire CTA', () => {
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  // description= / description: / metaDescription: (quoted, template or YAML block)
  // plus RSS <description>. On-page CTA copy (ContactCTA heading, biography line)
  // is not a description and stays.
  const descriptionPatterns = [
    /\b(?:meta)?[dD]escription\s*[=:]\s*(?:\{`([^`]*)`\}|"([^"]*)"|'([^']*)'|`([^`]*)`|[|>]-?\n((?: {2}[^\n]*\n)+))/g,
    /<description>([\s\S]*?)<\/description>/g,
  ];

  it('no meta, JSON-LD, feed or frontmatter description in src/ says Get in touch on LinkedIn', () => {
    const hits: string[] = [];
    let scanned = 0;
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      for (const re of descriptionPatterns) {
        for (const m of text.matchAll(re)) {
          const value = m.slice(1).find((g) => g !== undefined) ?? '';
          scanned += 1;
          if (/get in touch on linkedin/i.test(value)) hits.push(`${path}: ${value.trim()}`);
        }
      }
    }
    expect(scanned).toBeGreaterThan(20);
    expect(hits).toEqual([]);
  });

  it('keeps LinkedIn hire copy in chrome ContactCTA, not in the Biography body (#1103)', () => {
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(cta).toContain('<h2>Get in touch on LinkedIn</h2>');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    const mainStart = bio.indexOf('<main');
    const mainEnd = bio.indexOf('</main>');
    expect(mainStart).toBeGreaterThan(-1);
    expect(mainEnd).toBeGreaterThan(mainStart);
    const bioMain = bio.slice(mainStart, mainEnd);
    expect(bioMain).not.toContain('Get in touch');
    expect(bioMain).not.toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain("Get in touch on{' '}");
    expect(bio.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('keeps mobile Menu button aria-controls pointing at menu-content', () => {
    const src = readFileSync('src/components/Nav.astro', 'utf8');
    expect(src).toContain('id="menu-content"');
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-controls="menu-content"[^>]*>/);
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-expanded="false"[^>]*>/);
    expect(src).toContain('<span class="sr-only">Menu</span>');
  });

  it('keeps theme toggle free of tactile press scale', () => {
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    const flags = readFileSync('src/content/flags/config.json', 'utf8');
    const config = readFileSync('src/content.config.ts', 'utf8');
    expect(toggle).not.toContain('enable_theme_toggle_tactile_v1');
    expect(toggle).not.toContain('isTactileEnabled');
    expect(toggle).not.toContain('tactile-v1');
    expect(toggle).not.toContain('scale(0.96)');
    expect(flags).not.toContain('enable_theme_toggle_tactile_v1');
    expect(config).not.toContain('enable_theme_toggle_tactile_v1');
  });

  it('quiets open-chat twin title to AI twin (#1016)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toMatch(/class="[^"]*\bwelcome-message\b/);
    expect(chat).toMatch(/<h2>AI twin<\/h2>/);
    expect(chat).not.toContain("<h2>Alexander's digital twin</h2>");
    expect(chat).toContain('id="chat-live-label"');
  });

  it('gives copilots case a continue to IFS Design System (#1017)', () => {
    const md = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const body = md.replace(/^---\n[\s\S]*?\n---\n/, '');
    expect(body).not.toBe(md);
    expect((body.match(/February 2025/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
    expect(md).not.toContain('Get in touch');
    expect(md).not.toContain('https://www.linkedin.com/in/alehar/');
    expect(md).not.toMatch(/case-continue[^>]*pill|class="[^"]*\bpill\b/);
  });

  it('biography M.Sc. continues to master-thesis case', () => {
    const page = readFileSync('src/pages/biography.astro', 'utf8');
    expect(page).toMatch(
      /<h3>\s*<a href=["']\/work\/master-thesis\/["']>\s*M\.Sc\. Management and Economics of Innovation\s*<\/a>\s*<\/h3>/
    );
    expect(page).toContain('href="/work/ifs-design-system/"');
    expect(page).toContain('linkedin.com/in/alehar');
    expect(page).not.toContain('mailto:');
    expect(page).toMatch(/\.timeline h3 a\s*\{[^}]*color:\s*inherit;/);
  });

  it('keeps /okr/ kr-bar forced-colors CanvasText and Highlight', () => {
    const okr = readFileSync('src/pages/okr.astro', 'utf8');
    expect(okr).toContain('@media (forced-colors: active)');
    expect(okr).toContain('.kr-bar');
    expect(okr).toContain('.kr-bar-fill');
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar\s*\{[\s\S]*?border:\s*1px solid CanvasText/
    );
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar-fill\s*\{[\s\S]*?background-color:\s*Highlight/
    );
  });
});

describe('product manifesto stays dark (Nick)', () => {
  it('keeps enable_product_manifesto false and /experimental/manifesto/ redirects to /404/', () => {
    const flags = JSON.parse(readFileSync('src/content/flags/config.json', 'utf8')) as {
      enable_product_manifesto: boolean;
    };
    expect(flags.enable_product_manifesto).toBe(false);

    const manifesto = readFileSync('src/pages/experimental/manifesto.astro', 'utf8');
    expect(manifesto).toContain(
      "if (!flags?.data.enable_product_manifesto) return Astro.redirect('/404/')"
    );
    expect(manifesto).toContain("Astro.redirect('/404/')");
  });

  it('keeps aurora on home only via showAurora (#1009)', () => {
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    const index = readFileSync('src/pages/index.astro', 'utf8');
    const work = readFileSync('src/pages/work.astro', 'utf8');
    expect(layout).toContain('showAurora');
    expect(layout).toMatch(/showAurora\s*=\s*false/);
    expect(layout).toMatch(/showAurora[\s\S]*class="aurora"|\{showAurora &&[\s\S]*aurora/);
    expect(index).toContain('showAurora={true}');
    expect(work).not.toContain('showAurora');
    expect(layout).toContain('prefers-reduced-motion');
    expect(layout).not.toContain('mailto:');
  });

  it('self-hosts Public Sans + Rubik woff2 with no Google Fonts (#889)', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(head).not.toContain('fonts.googleapis.com');
    expect(head).not.toContain('fonts.gstatic.com');
    expect(head).toContain('rel="preload"');
    expect(head).toContain('as="font"');
    expect(head).toContain('type="font/woff2"');
    expect(head).toContain('href="/fonts/public-sans-400.woff2"');
    expect(head).toContain('href="/fonts/rubik-600.woff2"');
    expect(head).not.toContain('public-sans-400-italic');
    expect(head).not.toContain('public-sans-700');
    expect(head).not.toContain('rubik-500');
    expect(css).toContain('@font-face');
    expect(css).toContain("url('/fonts/public-sans-400.woff2')");
    expect(css).toContain("url('/fonts/public-sans-400-italic.woff2')");
    expect(css).toContain("url('/fonts/public-sans-700.woff2')");
    expect(css).toContain("url('/fonts/rubik-500.woff2')");
    expect(css).toContain("url('/fonts/rubik-600.woff2')");
    expect(css).toContain('font-display: swap');
    expect(css).toContain('size-adjust: 100%');
    expect(css).toContain("--font-body: 'Public Sans', var(--font-system);");
    expect(css).toContain('--font-brand: Rubik, var(--font-system);');
    expect(existsSync('public/fonts/public-sans-400.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-400-italic.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-700.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-500.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-600.woff2')).toBe(true);
  });

  it('loads a tiny chat avatar instead of portrait.png in the composer', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(chat).toContain('id="chat-form"');
    expect(chat).toContain('class="chat-header-avatar"');
    expect(chat).toContain('src="/assets/chat-avatar.webp"');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('alt=""');
    expect(chat).toContain('decoding="async"');
    expect(chat).not.toContain('src="/assets/portrait.png"');
    expect(chat).not.toContain('.avif');
    expect(chat).not.toMatch(/chat-header-avatar[\s\S]*loading="lazy"/);
    expect(existsSync('public/assets/chat-avatar.webp')).toBe(true);
    expect(readFileSync('public/assets/chat-avatar.webp').byteLength).toBeLessThanOrEqual(8192);
    expect(existsSync('public/assets/portrait.png')).toBe(true);
    expect(head).toContain("shareImage = 'https://me.alehar.workers.dev/assets/portrait.png'");
  });

  it('shows visible (opens in a new tab) on footer external target=_blank links (#1162)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const warning = '(opens in a new tab)';
    const anchors = [
      'https://www.google.com/maps/place/Stockholm/',
      'https://www.google.com/maps/place/Sweden/',
      'https://www.linkedin.com/in/alehar/',
      'https://blog.ifs.com/author/alexander-harenstam/',
      'https://github.com/alehar9320',
    ];
    for (const href of anchors) {
      const i = footer.indexOf(`href="${href}"`);
      expect(i).toBeGreaterThan(-1);
      const slice = footer.slice(i, i + 280);
      expect(slice).toContain('target="_blank"');
      expect(slice).toContain('noopener noreferrer');
      expect(slice).toContain(warning);
      expect(slice).not.toMatch(/class="[^"]*sr-only[^"]*"[^>]*>\s*\(opens in a new tab\)/);
    }
    expect(footer).not.toContain('mailto:');
  });

  it('wraps earlier-work title and dek in one continue (#1026)', () => {
    const page = readFileSync('src/pages/work.astro', 'utf8');
    // Title + blurb must share one anchor in the earlier map (not sibling <p> outside <a>).
    expect(page).toMatch(
      /earlier\.map[\s\S]*?<a[\s\S]*?\{project\.data\.title\}[\s\S]*?\{earlierBlurb\[project\.id\]\}[\s\S]*?<\/a>/
    );
    expect(page).toContain('ai-coding-copilots');
    expect(page).toContain('<ContactCTA />');
    expect(page).toContain('proof-card');
  });

  it('keeps theme toggle keyboard focus-visible and Toggle theme label', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    expect(nav).toContain("import ThemeToggle from './ThemeToggle.astro';");
    expect(nav).toContain('<ThemeToggle />');
    expect(nav).toContain('https://www.linkedin.com/in/alehar');
    expect(nav).not.toContain('mailto:');
    expect(toggle).toContain('aria-label="Toggle theme"');
    expect(toggle).toContain('<button type="button"');
    expect(toggle).toContain('button:focus-visible {');
    const focusAt = toggle.indexOf('button:focus-visible {');
    expect(focusAt).toBeGreaterThan(0);
    const focusBlock = toggle.slice(focusAt, toggle.indexOf('}', focusAt));
    expect(focusBlock).toContain('outline: 2px solid var(--accent-regular)');
    expect(focusBlock).toContain('outline-offset: -2px');
    expect(toggle).toContain("button.setAttribute('aria-pressed', String(dark))");
    expect(toggle).toContain(
      "button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`)"
    );
  });

  it('keeps footer text links with a visible focus ring', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toMatch(
      /footer a:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('href="/roadmap/"');
    expect(footer).toContain('href="/okr/"');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('gives thesis case a continue to IFS Design System after Outcome (#1022)', () => {
    const md = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const outcomeIdx = md.indexOf('## Outcome');
    const continueIdx = md.indexOf('class="case-continue"');
    expect(outcomeIdx).toBeGreaterThan(-1);
    expect(continueIdx).toBeGreaterThan(outcomeIdx);
    expect(md).not.toContain('mailto:');
  });

  it('gives analytics case a continue to IFS Design System (#1021)', () => {
    const md = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    expect((md.match(/## Problem/g) || []).length).toBe(1);
    expect((md.match(/## Approach/g) || []).length).toBe(1);
    expect((md.match(/## Outcome/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
  });

  it('keeps default third starter chip on Developer Experience not Industrial AI bet (#1056)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('sets page-aware starter chips from pathname map (#1012)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const suggestionButtons = chat.match(/class="chat-suggestion"/g) || [];
    expect(suggestionButtons.length).toBeGreaterThanOrEqual(3);
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('location.pathname');
    expect(chat).toContain("What's your path to DevEx at IFS?");
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('names open-chat header AI twin (#1055)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('<span class="chat-header-name">AI twin</span>');
    expect(chat).not.toContain('<span class="chat-header-name"></span>');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toContain('>Live</');
    expect(chat).not.toContain('Ask Alexander');
    expect(chat).not.toContain('mailto:');
  });

  it('quiets open-chat welcome p to AI honesty only (#1043)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('welcome-message');
    expect(chat).toContain("I'm an AI with his context. I can get things wrong.");
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*DevEx,/);
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).not.toContain('mailto:');
  });

  it('hides Live badge in open chat on mobile (quieter Live)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-live"');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toMatch(
      /@media\s*\(\s*max-width:\s*49\.99em\s*\)[\s\S]*#chat-live[\s\S]*display:\s*none/
    );
    expect(chat).toContain('id="status-announcer"');
    expect(chat).not.toContain('mailto:');
  });

  it('keeps site-title free of logo wobble chrome', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).not.toContain('enable_logo_wobble_v1');
    expect(nav).not.toContain('isLogoWobbleEnabled');
    expect(nav).not.toContain('logo-wobble');
    expect(nav).not.toContain('keyframes wobble');
    expect(nav).toContain('class="site-title"');
  });

  it('quiets this-site digital twin wording to AI (#1025)', () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).not.toMatch(/digital twin/i);
    expect(page).toContain(
      'The chat at the bottom is AI with his context. It can get things wrong. It is not him.'
    );
  });

  it('keeps MainHead default title as Alexander Härenstam | Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain(
      "title = 'Alexander Härenstam | Product Manager, Developer Experience at IFS'"
    );
    expect(head).toContain('<title>{title}</title>');
    expect(head).not.toContain('mailto:');
  });

  it("lets What's New in the this-site sentence open /whats-new/ same tab", () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).toContain('<a href="/whats-new/">What\'s New</a>');
    expect(page).toContain('is what you can see on this site lately.');
    const linkAt = page.indexOf('<a href="/whats-new/">What\'s New</a>');
    expect(linkAt).toBeGreaterThanOrEqual(0);
    const near = page.slice(Math.max(0, linkAt - 120), linkAt + 160);
    expect(near).not.toContain('min-height: 44px');
    expect(near).not.toContain('min-width: 44px');
    expect(near).not.toContain('target="_blank"');
    expect(page).not.toContain('mailto:');
    expect(page.indexOf('<ContactCTA />')).toBeGreaterThan(page.indexOf('</main>'));
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('gives #chat-input accessible name Message and keeps Send message', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const inputAt = chat.indexOf('id="chat-input"');
    expect(inputAt).toBeGreaterThanOrEqual(0);
    const near = chat.slice(Math.max(0, inputAt - 80), inputAt + 200);
    expect(near).toContain('<input');
    expect(near).toContain('type="text"');
    expect(near).toContain('placeholder="Message…"');
    expect(near).toContain('aria-label="Message"');
    expect(chat).toContain('id="chat-send"');
    expect(chat).toContain('aria-label="Send message"');
  });

  it('gives the IFS case one onward read to the copilots case (next-case)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    // Whitespace-tolerant: Prettier may wrap the link text onto its own line.
    const linkAt = slug.search(
      /href="\/work\/ai-coding-copilots\/"\s*>\s*Next:\s+Internal AI coding copilots/
    );
    const mainEnd = slug.indexOf('</main>');
    expect(linkAt).toBeGreaterThan(-1);
    expect(linkAt).toBeLessThan(mainEnd);
    expect(slug).toContain("entry.id === 'ifs-design-system' && (");
    expect(slug).toContain('class="next-case"');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('gives Biography copilots mention a continue to the copilots case', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(bio).toMatch(
      /<a href="\/work\/ai-coding-copilots\/"\s*>internal AI coding copilots<\/a\s*>/
    );
    expect(bio).toContain('href="/work/ifs-design-system/"');
    expect(bio).toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain('mailto:');
  });

  it('exposes window.posthog after idle init so hire Contact card can capture (#hire-ph)', () => {
    const ph = readFileSync('src/components/PostHog.astro', 'utf8');
    expect(ph).toContain("await import('posthog-js')");
    expect(ph).toContain('posthog.init(');
    expect(ph).toMatch(/window\.posthog\s*=\s*posthog/);
    expect(ph).toContain('PUBLIC_POSTHOG_KEY');
    expect(ph).toContain('requestIdleCallback');
    expect(ph).not.toMatch(/^import\s+.*from\s+['"]posthog-js['"]/m);
  });

  it('footer colophon has no visitor visit-count control (#1045)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('class="colophon"');
    expect(footer).toContain("What's New");
    expect(footer).toContain('This site');
    expect(footer).toContain("What's next");
    expect(footer).toContain('Site success');
    expect(footer).not.toContain('data-visit-stats');
    expect(footer).not.toContain('data-visit-count');
    expect(footer).not.toContain('visit-glance-panel');
    expect(footer).not.toContain('/api/visits');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('keeps nav text links with a visible focus ring', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toMatch(
      /\.link:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(nav).toContain('class="link"');
    expect(nav).toContain("href: '/work/'");
    expect(nav).toContain("href: '/biography/'");
    expect(nav).toContain("href: '/contact/'");
    expect(nav).not.toContain('mailto:');
  });

  it('keeps analytics case Get in touch in chrome/footer, not under the H1 (#929)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const headerStart = slug.indexOf('<header>');
    const headerEnd = slug.indexOf('</header>');
    expect(headerStart).toBeGreaterThan(-1);
    expect(headerEnd).toBeGreaterThan(headerStart);
    const header = slug.slice(headerStart, headerEnd);
    expect(header).toContain('<Hero');
    expect(header).not.toContain('<ContactCTA');
    expect(slug).toContain('<ContactCTA />');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(headerEnd);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });
});

describe('chat open stage clears the header nav (#939 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('desktop open stage top comes from --chat-stage-top with a 5rem fallback', () => {
    expect(chat).toMatch(
      /@media \(min-width: 50em\) \{\s*\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: var\(--chat-stage-top, 5rem\) 0 0 0;/
    );
    expect(chat).not.toContain('inset: 5rem 0 0 0;');
  });

  it('measures the header row bottom before the chat opens', () => {
    expect(chat).toContain("'nav .menu-header'");
    expect(chat).toContain("'#menu-content .nav-items'");
    expect(chat).toContain("'#menu-content .menu-footer'");
    expect(chat).toContain("chatContainer.style.setProperty('--chat-stage-top'");
    expect(chat).toContain('const CHAT_STAGE_MIN_PX = 80;');
    expect(chat).toMatch(/if \(expand\) \{\s*syncChatStageTop\(\);/);
  });

  it('keeps phone open chat full page', () => {
    expect(chat).toMatch(
      /@media \(max-width: 49\.99em\) \{[\s\S]*?\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: 0;\s*padding-top: 0;[\s\S]*?height: 100dvh;/
    );
  });
});

describe('hire hint is just LinkedIn everywhere (#990 / #761 Eden copy lock)', () => {
  // Tests legitimately keep the old copy in negative assertions, so skip them.
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('no file under src/ says replies from me', () => {
    const sources = listSourceFiles('src');
    expect(sources).toContain(join('src', 'components', 'ContactCTA.astro'));
    const offenders = sources.filter((path) =>
      /replies\s+from\s+me/i.test(readFileSync(path, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});

describe('chat open stage follows the header on scroll (#1633 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('recomputes the open stage top on a passive, rAF-throttled scroll listener', () => {
    expect(chat).toMatch(
      /if \(expand\) \{\s*syncChatStageTop\(\);\s*window\.addEventListener\('scroll', onChatStageScroll, \{ passive: true \}\);/
    );
    expect(chat).toMatch(
      /function onChatStageScroll\(\) \{\s*if \(chatStageScrollFrame\) return;\s*chatStageScrollFrame = requestAnimationFrame\(\(\) => \{\s*chatStageScrollFrame = 0;\s*syncChatStageTop\(\);/
    );
  });

  it('removes the scroll listener and cancels a pending frame when chat closes', () => {
    expect(chat).toMatch(
      /function unbindChatStageScroll\(\) \{\s*window\.removeEventListener\('scroll', onChatStageScroll\);\s*if \(chatStageScrollFrame\) \{\s*cancelAnimationFrame\(chatStageScrollFrame\);/
    );
    expect(chat).toMatch(/\} else \{\s*unbindChatStageScroll\(\);\s*\}\s*\};/);
  });
});

describe('/work/ hire door is the counted ContactCTA (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('ContactCTA on /work/ carries hire_cta_click / contact_cta', () => {
    expect(work).toContain('<ContactCTA />');
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('/work/ Earlier work ends on the normal section rhythm (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');

  it('drops the phone FAB-clearance bottom padding on .earlier (ContactCTA clears the FAB)', () => {
    const earlierRule = work.match(/\n {2}\.earlier \{[^}]*\}/)?.[0] ?? '';
    expect(earlierRule).toContain('display: flex;');
    expect(earlierRule).not.toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(earlierRule).toContain('padding-right: var(--chat-fab-clearance);');
  });
});

describe('IFS Design System case hire is counted from chrome only (#979)', () => {
  const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
  const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('has no in-body LinkedIn link; ContactCTA after </main> carries hire_cta_click / contact_cta', () => {
    expect(ds).not.toMatch(/<a [^>]*linkedin\.com/);
    expect(ds).not.toContain('Get in touch on LinkedIn');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(slug.indexOf('</main>'));
    expect(cta).toMatch(/\bhref="https:\/\/www\.linkedin\.com\/in\/alehar\/"/);
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('every hire surface the site emits is a known HireSurface', () => {
  const analytics = readFileSync('src/utils/hire-analytics.ts', 'utf8');
  const union = analytics.match(/export type HireSurface =([^;]+);/)?.[1] ?? '';
  const known = new Set([...union.matchAll(/(['"`])([^'"`]+)\1/g)].map((m) => m[2]));

  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('lists every data-hire-surface / surface / trackHireEvent value used in src/', () => {
    const used = new Set<string>();
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      // Single, double or backtick quotes.
      for (const re of [
        /data-hire-surface=(?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /\bsurface: (?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /trackHireEvent\(\s*(["'`])[^"'`]+\1\s*,\s*(?<q>["'`])(?<surface>[^"'`]+)\k<q>\s*\)/g,
      ]) {
        for (const m of text.matchAll(re)) used.add(m.groups!.surface);
      }
    }
    expect(known.size).toBeGreaterThan(0);
    expect(used).toContain('404');
    expect(used).toContain('fab');
    // Direction: every used value must be listed. Listed-but-unused is allowed
    // (case_study is legacy, kept for older PostHog data).
    expect([...used].filter((surface) => !known.has(surface))).toEqual([]);
    expect(known).toContain('case_study');
  });
});

describe('work case meta descriptions describe the case, not the hire CTA', () => {
  const caseFiles = readdirSync('src/content/work').filter((name) => name.endsWith('.md'));

  it.each(caseFiles)('%s has a case meta description without Get in touch, 1-160 chars', (name) => {
    const md = readFileSync(join('src/content/work', name), 'utf8');
    const frontmatter = md.split('---')[1] ?? '';
    const meta = frontmatter.match(/\nmetaDescription: >-\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    const description = frontmatter.match(/\ndescription: \|\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    expect(meta.length).toBeGreaterThan(0);
    expect(meta.length).toBeLessThanOrEqual(160);
    expect(meta).not.toMatch(/get in touch/i);
    expect(meta).not.toMatch(/several millions|used by millions/i);
    expect(description.length).toBeGreaterThan(0);
    expect(description).not.toMatch(/get in touch/i);
  });

  it('covers all five case pages', () => {
    expect(caseFiles).toHaveLength(5);
  });
});

describe('page and feed descriptions describe the page, not the hire CTA', () => {
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  // description= / description: / metaDescription: (quoted, template or YAML block)
  // plus RSS <description>. On-page CTA copy (ContactCTA heading, biography line)
  // is not a description and stays.
  const descriptionPatterns = [
    /\b(?:meta)?[dD]escription\s*[=:]\s*(?:\{`([^`]*)`\}|"([^"]*)"|'([^']*)'|`([^`]*)`|[|>]-?\n((?: {2}[^\n]*\n)+))/g,
    /<description>([\s\S]*?)<\/description>/g,
  ];

  it('no meta, JSON-LD, feed or frontmatter description in src/ says Get in touch on LinkedIn', () => {
    const hits: string[] = [];
    let scanned = 0;
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      for (const re of descriptionPatterns) {
        for (const m of text.matchAll(re)) {
          const value = m.slice(1).find((g) => g !== undefined) ?? '';
          scanned += 1;
          if (/get in touch on linkedin/i.test(value)) hits.push(`${path}: ${value.trim()}`);
        }
      }
    }
    expect(scanned).toBeGreaterThan(20);
    expect(hits).toEqual([]);
  });

  it('keeps LinkedIn hire copy in chrome ContactCTA, not in the Biography body (#1103)', () => {
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(cta).toContain('<h2>Get in touch on LinkedIn</h2>');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    const mainStart = bio.indexOf('<main');
    const mainEnd = bio.indexOf('</main>');
    expect(mainStart).toBeGreaterThan(-1);
    expect(mainEnd).toBeGreaterThan(mainStart);
    const bioMain = bio.slice(mainStart, mainEnd);
    expect(bioMain).not.toContain('Get in touch');
    expect(bioMain).not.toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain("Get in touch on{' '}");
    expect(bio.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('keeps mobile Menu button aria-controls pointing at menu-content', () => {
    const src = readFileSync('src/components/Nav.astro', 'utf8');
    expect(src).toContain('id="menu-content"');
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-controls="menu-content"[^>]*>/);
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-expanded="false"[^>]*>/);
    expect(src).toContain('<span class="sr-only">Menu</span>');
  });

  it('keeps theme toggle free of tactile press scale', () => {
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    const flags = readFileSync('src/content/flags/config.json', 'utf8');
    const config = readFileSync('src/content.config.ts', 'utf8');
    expect(toggle).not.toContain('enable_theme_toggle_tactile_v1');
    expect(toggle).not.toContain('isTactileEnabled');
    expect(toggle).not.toContain('tactile-v1');
    expect(toggle).not.toContain('scale(0.96)');
    expect(flags).not.toContain('enable_theme_toggle_tactile_v1');
    expect(config).not.toContain('enable_theme_toggle_tactile_v1');
  });

  it('quiets open-chat twin title to AI twin (#1016)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toMatch(/class="[^"]*\bwelcome-message\b/);
    expect(chat).toMatch(/<h2>AI twin<\/h2>/);
    expect(chat).not.toContain("<h2>Alexander's digital twin</h2>");
    expect(chat).toContain('id="chat-live-label"');
  });

  it('gives copilots case a continue to IFS Design System (#1017)', () => {
    const md = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const body = md.replace(/^---\n[\s\S]*?\n---\n/, '');
    expect(body).not.toBe(md);
    expect((body.match(/February 2025/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
    expect(md).not.toContain('Get in touch');
    expect(md).not.toContain('https://www.linkedin.com/in/alehar/');
    expect(md).not.toMatch(/case-continue[^>]*pill|class="[^"]*\bpill\b/);
  });

  it('biography M.Sc. continues to master-thesis case', () => {
    const page = readFileSync('src/pages/biography.astro', 'utf8');
    expect(page).toMatch(
      /<h3>\s*<a href=["']\/work\/master-thesis\/["']>\s*M\.Sc\. Management and Economics of Innovation\s*<\/a>\s*<\/h3>/
    );
    expect(page).toContain('href="/work/ifs-design-system/"');
    expect(page).toContain('linkedin.com/in/alehar');
    expect(page).not.toContain('mailto:');
    expect(page).toMatch(/\.timeline h3 a\s*\{[^}]*color:\s*inherit;/);
  });

  it('keeps /okr/ kr-bar forced-colors CanvasText and Highlight', () => {
    const okr = readFileSync('src/pages/okr.astro', 'utf8');
    expect(okr).toContain('@media (forced-colors: active)');
    expect(okr).toContain('.kr-bar');
    expect(okr).toContain('.kr-bar-fill');
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar\s*\{[\s\S]*?border:\s*1px solid CanvasText/
    );
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar-fill\s*\{[\s\S]*?background-color:\s*Highlight/
    );
  });
});

describe('product manifesto stays dark (Nick)', () => {
  it('keeps enable_product_manifesto false and /experimental/manifesto/ redirects to /404/', () => {
    const flags = JSON.parse(readFileSync('src/content/flags/config.json', 'utf8')) as {
      enable_product_manifesto: boolean;
    };
    expect(flags.enable_product_manifesto).toBe(false);

    const manifesto = readFileSync('src/pages/experimental/manifesto.astro', 'utf8');
    expect(manifesto).toContain(
      "if (!flags?.data.enable_product_manifesto) return Astro.redirect('/404/')"
    );
    expect(manifesto).toContain("Astro.redirect('/404/')");
  });

  it('gives lint-and-test CI contents:read and keeps release contents:write', () => {
    const yaml = readFileSync('.github/workflows/ci.yml', 'utf8');
    const jobsAt = yaml.indexOf('\njobs:');
    expect(jobsAt).toBeGreaterThan(0);
    const root = yaml.slice(0, jobsAt);
    expect(root).toContain('\nconcurrency:\n');
    expect(root).toMatch(/\npermissions:\n  contents: read\n/);
    expect(root).not.toMatch(/contents:\s*write/);
    const releaseAt = yaml.indexOf('\n  release:');
    expect(releaseAt).toBeGreaterThan(jobsAt);
    const release = yaml.slice(releaseAt);
    expect(release).toContain('\n    name: Release Metadata\n');
    expect(release).toMatch(/\n    permissions:\n      contents: write\n/);
  });

  it('self-hosts Public Sans + Rubik woff2 with no Google Fonts (#889)', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(head).not.toContain('fonts.googleapis.com');
    expect(head).not.toContain('fonts.gstatic.com');
    expect(head).toContain('rel="preload"');
    expect(head).toContain('as="font"');
    expect(head).toContain('type="font/woff2"');
    expect(head).toContain('href="/fonts/public-sans-400.woff2"');
    expect(head).toContain('href="/fonts/rubik-600.woff2"');
    expect(head).not.toContain('public-sans-400-italic');
    expect(head).not.toContain('public-sans-700');
    expect(head).not.toContain('rubik-500');
    expect(css).toContain('@font-face');
    expect(css).toContain("url('/fonts/public-sans-400.woff2')");
    expect(css).toContain("url('/fonts/public-sans-400-italic.woff2')");
    expect(css).toContain("url('/fonts/public-sans-700.woff2')");
    expect(css).toContain("url('/fonts/rubik-500.woff2')");
    expect(css).toContain("url('/fonts/rubik-600.woff2')");
    expect(css).toContain('font-display: swap');
    expect(css).toContain('size-adjust: 100%');
    expect(css).toContain("--font-body: 'Public Sans', var(--font-system);");
    expect(css).toContain('--font-brand: Rubik, var(--font-system);');
    expect(existsSync('public/fonts/public-sans-400.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-400-italic.woff2')).toBe(true);
    expect(existsSync('public/fonts/public-sans-700.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-500.woff2')).toBe(true);
    expect(existsSync('public/fonts/rubik-600.woff2')).toBe(true);
  });

  it('loads a tiny chat avatar instead of portrait.png in the composer', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(chat).toContain('id="chat-form"');
    expect(chat).toContain('class="chat-header-avatar"');
    expect(chat).toContain('src="/assets/chat-avatar.webp"');
    expect(chat).toContain('width="40"');
    expect(chat).toContain('height="40"');
    expect(chat).toContain('alt=""');
    expect(chat).toContain('decoding="async"');
    expect(chat).not.toContain('src="/assets/portrait.png"');
    expect(chat).not.toContain('.avif');
    expect(chat).not.toMatch(/chat-header-avatar[\s\S]*loading="lazy"/);
    expect(existsSync('public/assets/chat-avatar.webp')).toBe(true);
    expect(readFileSync('public/assets/chat-avatar.webp').byteLength).toBeLessThanOrEqual(8192);
    expect(existsSync('public/assets/portrait.png')).toBe(true);
    expect(head).toContain("shareImage = 'https://me.alehar.workers.dev/assets/portrait.png'");
  });

  it('shows visible (opens in a new tab) on footer external target=_blank links (#1162)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    const warning = '(opens in a new tab)';
    const anchors = [
      'https://www.google.com/maps/place/Stockholm/',
      'https://www.google.com/maps/place/Sweden/',
      'https://www.linkedin.com/in/alehar/',
      'https://blog.ifs.com/author/alexander-harenstam/',
      'https://github.com/alehar9320',
    ];
    for (const href of anchors) {
      const i = footer.indexOf(`href="${href}"`);
      expect(i).toBeGreaterThan(-1);
      const slice = footer.slice(i, i + 280);
      expect(slice).toContain('target="_blank"');
      expect(slice).toContain('noopener noreferrer');
      expect(slice).toContain(warning);
      expect(slice).not.toMatch(/class="[^"]*sr-only[^"]*"[^>]*>\s*\(opens in a new tab\)/);
    }
    expect(footer).not.toContain('mailto:');
  });

  it('wraps earlier-work title and dek in one continue (#1026)', () => {
    const page = readFileSync('src/pages/work.astro', 'utf8');
    // Title + blurb must share one anchor in the earlier map (not sibling <p> outside <a>).
    expect(page).toMatch(
      /earlier\.map[\s\S]*?<a[\s\S]*?\{project\.data\.title\}[\s\S]*?\{earlierBlurb\[project\.id\]\}[\s\S]*?<\/a>/
    );
    expect(page).toContain('ai-coding-copilots');
    expect(page).toContain('<ContactCTA />');
    expect(page).toContain('proof-card');
  });

  it('keeps theme toggle keyboard focus-visible and Toggle theme label', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    expect(nav).toContain("import ThemeToggle from './ThemeToggle.astro';");
    expect(nav).toContain('<ThemeToggle />');
    expect(nav).toContain('https://www.linkedin.com/in/alehar');
    expect(nav).not.toContain('mailto:');
    expect(toggle).toContain('aria-label="Toggle theme"');
    expect(toggle).toContain('<button type="button"');
    expect(toggle).toContain('button:focus-visible {');
    const focusAt = toggle.indexOf('button:focus-visible {');
    expect(focusAt).toBeGreaterThan(0);
    const focusBlock = toggle.slice(focusAt, toggle.indexOf('}', focusAt));
    expect(focusBlock).toContain('outline: 2px solid var(--accent-regular)');
    expect(focusBlock).toContain('outline-offset: -2px');
    expect(toggle).toContain("button.setAttribute('aria-pressed', String(dark))");
    expect(toggle).toContain(
      "button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`)"
    );
  });

  it('keeps footer text links with a visible focus ring', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toMatch(
      /footer a:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(footer).toContain('href="/whats-new/"');
    expect(footer).toContain('href="/this-site/"');
    expect(footer).toContain('href="/roadmap/"');
    expect(footer).toContain('href="/okr/"');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('gives thesis case a continue to IFS Design System after Outcome (#1022)', () => {
    const md = readFileSync('src/content/work/master-thesis.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const outcomeIdx = md.indexOf('## Outcome');
    const continueIdx = md.indexOf('class="case-continue"');
    expect(outcomeIdx).toBeGreaterThan(-1);
    expect(continueIdx).toBeGreaterThan(outcomeIdx);
    expect(md).not.toContain('mailto:');
  });

  it('gives analytics case a continue to IFS Design System (#1021)', () => {
    const md = readFileSync('src/content/work/user-behavior-analytics.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    expect((md.match(/## Problem/g) || []).length).toBe(1);
    expect((md.match(/## Approach/g) || []).length).toBe(1);
    expect((md.match(/## Outcome/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
  });

  it('keeps default third starter chip on Developer Experience not Industrial AI bet (#1056)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('sets page-aware starter chips from pathname map (#1012)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const suggestionButtons = chat.match(/class="chat-suggestion"/g) || [];
    expect(suggestionButtons.length).toBeGreaterThanOrEqual(3);
    expect(chat).toContain('What did the IFS Design System change?');
    expect(chat).toContain('How do you work as a PM?');
    expect(chat).toContain("What's Developer Experience at IFS?");
    expect(chat).not.toContain("What's the Industrial AI bet?");
    expect(chat).toContain('location.pathname');
    expect(chat).toContain("What's your path to DevEx at IFS?");
    expect(chat).toContain('How do I get in touch on LinkedIn?');
    expect(chat).not.toContain('mailto:');
  });

  it('names open-chat header AI twin (#1055)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('<span class="chat-header-name">AI twin</span>');
    expect(chat).not.toContain('<span class="chat-header-name"></span>');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toContain('>Live</');
    expect(chat).not.toContain('Ask Alexander');
    expect(chat).not.toContain('mailto:');
  });

  it('quiets open-chat welcome p to AI honesty only (#1043)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('welcome-message');
    expect(chat).toContain("I'm an AI with his context. I can get things wrong.");
    expect(chat).not.toContain('DevEx, Industrial AI, or background.');
    expect(chat).not.toMatch(/<p>\s*DevEx,/);
    expect(chat).toContain('id="chat-suggestions"');
    expect(chat).not.toContain('mailto:');
  });

  it('hides Live badge in open chat on mobile (quieter Live)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toContain('id="chat-live"');
    expect(chat).toContain('id="chat-live-label"');
    expect(chat).toMatch(
      /@media\s*\(\s*max-width:\s*49\.99em\s*\)[\s\S]*#chat-live[\s\S]*display:\s*none/
    );
    expect(chat).toContain('id="status-announcer"');
    expect(chat).not.toContain('mailto:');
  });

  it('keeps site-title free of logo wobble chrome', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).not.toContain('enable_logo_wobble_v1');
    expect(nav).not.toContain('isLogoWobbleEnabled');
    expect(nav).not.toContain('logo-wobble');
    expect(nav).not.toContain('keyframes wobble');
    expect(nav).toContain('class="site-title"');
  });

  it('quiets this-site digital twin wording to AI (#1025)', () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).not.toMatch(/digital twin/i);
    expect(page).toContain(
      'The chat at the bottom is AI with his context. It can get things wrong. It is not him.'
    );
  });

  it('keeps MainHead default title as Alexander Härenstam | Product Manager, Developer Experience at IFS', () => {
    const head = readFileSync('src/components/MainHead.astro', 'utf8');
    expect(head).toContain(
      "title = 'Alexander Härenstam | Product Manager, Developer Experience at IFS'"
    );
    expect(head).toContain('<title>{title}</title>');
    expect(head).not.toContain('mailto:');
  });

  it("lets What's New in the this-site sentence open /whats-new/ same tab", () => {
    const page = readFileSync('src/pages/this-site.astro', 'utf8');
    expect(page).toContain('<a href="/whats-new/">What\'s New</a>');
    expect(page).toContain('is what you can see on this site lately.');
    const linkAt = page.indexOf('<a href="/whats-new/">What\'s New</a>');
    expect(linkAt).toBeGreaterThanOrEqual(0);
    const near = page.slice(Math.max(0, linkAt - 120), linkAt + 160);
    expect(near).not.toContain('min-height: 44px');
    expect(near).not.toContain('min-width: 44px');
    expect(near).not.toContain('target="_blank"');
    expect(page).not.toContain('mailto:');
    expect(page.indexOf('<ContactCTA />')).toBeGreaterThan(page.indexOf('</main>'));
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
  });

  it('gives #chat-input accessible name Message and keeps Send message', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    const inputAt = chat.indexOf('id="chat-input"');
    expect(inputAt).toBeGreaterThanOrEqual(0);
    const near = chat.slice(Math.max(0, inputAt - 80), inputAt + 200);
    expect(near).toContain('<input');
    expect(near).toContain('type="text"');
    expect(near).toContain('placeholder="Message…"');
    expect(near).toContain('aria-label="Message"');
    expect(chat).toContain('id="chat-send"');
    expect(chat).toContain('aria-label="Send message"');
  });

  it('gives the IFS case one onward read to the copilots case (next-case)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    // Whitespace-tolerant: Prettier may wrap the link text onto its own line.
    const linkAt = slug.search(
      /href="\/work\/ai-coding-copilots\/"\s*>\s*Next:\s+Internal AI coding copilots/
    );
    const mainEnd = slug.indexOf('</main>');
    expect(linkAt).toBeGreaterThan(-1);
    expect(linkAt).toBeLessThan(mainEnd);
    expect(slug).toContain("entry.id === 'ifs-design-system' && (");
    expect(slug).toContain('class="next-case"');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('gives Biography copilots mention a continue to the copilots case', () => {
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(bio).toMatch(
      /<a href="\/work\/ai-coding-copilots\/"\s*>internal AI coding copilots<\/a\s*>/
    );
    expect(bio).toContain('href="/work/ifs-design-system/"');
    expect(bio).toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain('mailto:');
  });

  it('exposes window.posthog after idle init so hire Contact card can capture (#hire-ph)', () => {
    const ph = readFileSync('src/components/PostHog.astro', 'utf8');
    expect(ph).toContain("await import('posthog-js')");
    expect(ph).toContain('posthog.init(');
    expect(ph).toMatch(/window\.posthog\s*=\s*posthog/);
    expect(ph).toContain('PUBLIC_POSTHOG_KEY');
    expect(ph).toContain('requestIdleCallback');
    expect(ph).not.toMatch(/^import\s+.*from\s+['"]posthog-js['"]/m);
  });

  it('footer colophon has no visitor visit-count control (#1045)', () => {
    const footer = readFileSync('src/components/Footer.astro', 'utf8');
    expect(footer).toContain('class="colophon"');
    expect(footer).toContain("What's New");
    expect(footer).toContain('This site');
    expect(footer).toContain("What's next");
    expect(footer).toContain('Site success');
    expect(footer).not.toContain('data-visit-stats');
    expect(footer).not.toContain('data-visit-count');
    expect(footer).not.toContain('visit-glance-panel');
    expect(footer).not.toContain('/api/visits');
    expect(footer).toContain('https://www.linkedin.com/in/alehar/');
    expect(footer).not.toContain('mailto:');
  });

  it('keeps nav text links with a visible focus ring', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf8');
    expect(nav).toMatch(
      /\.link:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--accent-regular\);[\s\S]*?outline-offset:\s*4px;/
    );
    expect(nav).toContain('class="link"');
    expect(nav).toContain("href: '/work/'");
    expect(nav).toContain("href: '/biography/'");
    expect(nav).toContain("href: '/contact/'");
    expect(nav).not.toContain('mailto:');
  });

  it('keeps analytics case Get in touch in chrome/footer, not under the H1 (#929)', () => {
    const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const headerStart = slug.indexOf('<header>');
    const headerEnd = slug.indexOf('</header>');
    expect(headerStart).toBeGreaterThan(-1);
    expect(headerEnd).toBeGreaterThan(headerStart);
    const header = slug.slice(headerStart, headerEnd);
    expect(header).toContain('<Hero');
    expect(header).not.toContain('<ContactCTA');
    expect(slug).toContain('<ContactCTA />');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(headerEnd);
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    expect(cta).not.toContain('mailto:');
  });
});

describe('chat open stage clears the header nav (#939 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('desktop open stage top comes from --chat-stage-top with a 5rem fallback', () => {
    expect(chat).toMatch(
      /@media \(min-width: 50em\) \{\s*\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: var\(--chat-stage-top, 5rem\) 0 0 0;/
    );
    expect(chat).not.toContain('inset: 5rem 0 0 0;');
  });

  it('measures the header row bottom before the chat opens', () => {
    expect(chat).toContain("'nav .menu-header'");
    expect(chat).toContain("'#menu-content .nav-items'");
    expect(chat).toContain("'#menu-content .menu-footer'");
    expect(chat).toContain("chatContainer.style.setProperty('--chat-stage-top'");
    expect(chat).toContain('const CHAT_STAGE_MIN_PX = 80;');
    expect(chat).toMatch(/if \(expand\) \{\s*syncChatStageTop\(\);/);
  });

  it('keeps phone open chat full page', () => {
    expect(chat).toMatch(
      /@media \(max-width: 49\.99em\) \{[\s\S]*?\.chat-container\.is-open:not\(\.is-prominent\) \{\s*inset: 0;\s*padding-top: 0;[\s\S]*?height: 100dvh;/
    );
  });
});

describe('hire hint is just LinkedIn everywhere (#990 / #761 Eden copy lock)', () => {
  // Tests legitimately keep the old copy in negative assertions, so skip them.
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('no file under src/ says replies from me', () => {
    const sources = listSourceFiles('src');
    expect(sources).toContain(join('src', 'components', 'ContactCTA.astro'));
    const offenders = sources.filter((path) =>
      /replies\s+from\s+me/i.test(readFileSync(path, 'utf8'))
    );
    expect(offenders).toEqual([]);
  });
});

describe('chat open stage follows the header on scroll (#1633 follow-up)', () => {
  const chat = readFileSync('src/components/Chat.astro', 'utf8');

  it('recomputes the open stage top on a passive, rAF-throttled scroll listener', () => {
    expect(chat).toMatch(
      /if \(expand\) \{\s*syncChatStageTop\(\);\s*window\.addEventListener\('scroll', onChatStageScroll, \{ passive: true \}\);/
    );
    expect(chat).toMatch(
      /function onChatStageScroll\(\) \{\s*if \(chatStageScrollFrame\) return;\s*chatStageScrollFrame = requestAnimationFrame\(\(\) => \{\s*chatStageScrollFrame = 0;\s*syncChatStageTop\(\);/
    );
  });

  it('removes the scroll listener and cancels a pending frame when chat closes', () => {
    expect(chat).toMatch(
      /function unbindChatStageScroll\(\) \{\s*window\.removeEventListener\('scroll', onChatStageScroll\);\s*if \(chatStageScrollFrame\) \{\s*cancelAnimationFrame\(chatStageScrollFrame\);/
    );
    expect(chat).toMatch(/\} else \{\s*unbindChatStageScroll\(\);\s*\}\s*\};/);
  });
});

describe('/work/ hire door is the counted ContactCTA (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('ContactCTA on /work/ carries hire_cta_click / contact_cta', () => {
    expect(work).toContain('<ContactCTA />');
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('/work/ Earlier work ends on the normal section rhythm (#1109 follow-up)', () => {
  const work = readFileSync('src/pages/work.astro', 'utf8');

  it('drops the phone FAB-clearance bottom padding on .earlier (ContactCTA clears the FAB)', () => {
    const earlierRule = work.match(/\n {2}\.earlier \{[^}]*\}/)?.[0] ?? '';
    expect(earlierRule).toContain('display: flex;');
    expect(earlierRule).not.toContain('padding-bottom: var(--chat-fab-clearance)');
    expect(earlierRule).toContain('padding-right: var(--chat-fab-clearance);');
  });
});

describe('IFS Design System case hire is counted from chrome only (#979)', () => {
  const ds = readFileSync('src/content/work/ifs-design-system.md', 'utf8');
  const slug = readFileSync('src/pages/work/[...slug].astro', 'utf8');
  const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');

  it('has no in-body LinkedIn link; ContactCTA after </main> carries hire_cta_click / contact_cta', () => {
    expect(ds).not.toMatch(/<a [^>]*linkedin\.com/);
    expect(ds).not.toContain('Get in touch on LinkedIn');
    expect(slug.indexOf('<ContactCTA />')).toBeGreaterThan(slug.indexOf('</main>'));
    expect(cta).toMatch(/\bhref="https:\/\/www\.linkedin\.com\/in\/alehar\/"/);
    expect(cta).toContain('data-hire-event="hire_cta_click"');
    expect(cta).toContain('data-hire-surface="contact_cta"');
  });
});

describe('every hire surface the site emits is a known HireSurface', () => {
  const analytics = readFileSync('src/utils/hire-analytics.ts', 'utf8');
  const union = analytics.match(/export type HireSurface =([^;]+);/)?.[1] ?? '';
  const known = new Set([...union.matchAll(/(['"`])([^'"`]+)\1/g)].map((m) => m[2]));

  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  it('lists every data-hire-surface / surface / trackHireEvent value used in src/', () => {
    const used = new Set<string>();
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      // Single, double or backtick quotes.
      for (const re of [
        /data-hire-surface=(?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /\bsurface: (?<q>["'`])(?<surface>[^"'`]+)\k<q>/g,
        /trackHireEvent\(\s*(["'`])[^"'`]+\1\s*,\s*(?<q>["'`])(?<surface>[^"'`]+)\k<q>\s*\)/g,
      ]) {
        for (const m of text.matchAll(re)) used.add(m.groups!.surface);
      }
    }
    expect(known.size).toBeGreaterThan(0);
    expect(used).toContain('404');
    expect(used).toContain('fab');
    // Direction: every used value must be listed. Listed-but-unused is allowed
    // (case_study is legacy, kept for older PostHog data).
    expect([...used].filter((surface) => !known.has(surface))).toEqual([]);
    expect(known).toContain('case_study');
  });
});

describe('work case meta descriptions describe the case, not the hire CTA', () => {
  const caseFiles = readdirSync('src/content/work').filter((name) => name.endsWith('.md'));

  it.each(caseFiles)('%s has a case meta description without Get in touch, 1-160 chars', (name) => {
    const md = readFileSync(join('src/content/work', name), 'utf8');
    const frontmatter = md.split('---')[1] ?? '';
    const meta = frontmatter.match(/\nmetaDescription: >-\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    const description = frontmatter.match(/\ndescription: \|\n {2}([^\n]+)\n/)?.[1]?.trim() ?? '';
    expect(meta.length).toBeGreaterThan(0);
    expect(meta.length).toBeLessThanOrEqual(160);
    expect(meta).not.toMatch(/get in touch/i);
    expect(meta).not.toMatch(/several millions|used by millions/i);
    expect(description.length).toBeGreaterThan(0);
    expect(description).not.toMatch(/get in touch/i);
  });

  it('covers all five case pages', () => {
    expect(caseFiles).toHaveLength(5);
  });
});

describe('page and feed descriptions describe the page, not the hire CTA', () => {
  const isTestPath = (path: string) =>
    path.split(/[\\/]/).includes('__tests__') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(path);

  const listSourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (isTestPath(path)) return [];
      return entry.isDirectory() ? listSourceFiles(path) : [path];
    });

  // description= / description: / metaDescription: (quoted, template or YAML block)
  // plus RSS <description>. On-page CTA copy (ContactCTA heading, biography line)
  // is not a description and stays.
  const descriptionPatterns = [
    /\b(?:meta)?[dD]escription\s*[=:]\s*(?:\{`([^`]*)`\}|"([^"]*)"|'([^']*)'|`([^`]*)`|[|>]-?\n((?: {2}[^\n]*\n)+))/g,
    /<description>([\s\S]*?)<\/description>/g,
  ];

  it('no meta, JSON-LD, feed or frontmatter description in src/ says Get in touch on LinkedIn', () => {
    const hits: string[] = [];
    let scanned = 0;
    for (const path of listSourceFiles('src')) {
      const text = readFileSync(path, 'utf8');
      for (const re of descriptionPatterns) {
        for (const m of text.matchAll(re)) {
          const value = m.slice(1).find((g) => g !== undefined) ?? '';
          scanned += 1;
          if (/get in touch on linkedin/i.test(value)) hits.push(`${path}: ${value.trim()}`);
        }
      }
    }
    expect(scanned).toBeGreaterThan(20);
    expect(hits).toEqual([]);
  });

  it('keeps LinkedIn hire copy in chrome ContactCTA, not in the Biography body (#1103)', () => {
    const cta = readFileSync('src/components/ContactCTA.astro', 'utf8');
    const bio = readFileSync('src/pages/biography.astro', 'utf8');
    expect(cta).toContain('<h2>Get in touch on LinkedIn</h2>');
    expect(cta).toContain('https://www.linkedin.com/in/alehar/');
    const mainStart = bio.indexOf('<main');
    const mainEnd = bio.indexOf('</main>');
    expect(mainStart).toBeGreaterThan(-1);
    expect(mainEnd).toBeGreaterThan(mainStart);
    const bioMain = bio.slice(mainStart, mainEnd);
    expect(bioMain).not.toContain('Get in touch');
    expect(bioMain).not.toContain('linkedin.com/in/alehar');
    expect(bio).not.toContain("Get in touch on{' '}");
    expect(bio.indexOf('<ContactCTA />')).toBeGreaterThan(mainEnd);
  });

  it('keeps mobile Menu button aria-controls pointing at menu-content', () => {
    const src = readFileSync('src/components/Nav.astro', 'utf8');
    expect(src).toContain('id="menu-content"');
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-controls="menu-content"[^>]*>/);
    expect(src).toMatch(/<button class="menu-button"[^>]*aria-expanded="false"[^>]*>/);
    expect(src).toContain('<span class="sr-only">Menu</span>');
  });

  it('keeps theme toggle free of tactile press scale', () => {
    const toggle = readFileSync('src/components/ThemeToggle.astro', 'utf8');
    const flags = readFileSync('src/content/flags/config.json', 'utf8');
    const config = readFileSync('src/content.config.ts', 'utf8');
    expect(toggle).not.toContain('enable_theme_toggle_tactile_v1');
    expect(toggle).not.toContain('isTactileEnabled');
    expect(toggle).not.toContain('tactile-v1');
    expect(toggle).not.toContain('scale(0.96)');
    expect(flags).not.toContain('enable_theme_toggle_tactile_v1');
    expect(config).not.toContain('enable_theme_toggle_tactile_v1');
  });

  it('quiets open-chat twin title to AI twin (#1016)', () => {
    const chat = readFileSync('src/components/Chat.astro', 'utf8');
    expect(chat).toMatch(/class="[^"]*\bwelcome-message\b/);
    expect(chat).toMatch(/<h2>AI twin<\/h2>/);
    expect(chat).not.toContain("<h2>Alexander's digital twin</h2>");
    expect(chat).toContain('id="chat-live-label"');
  });

  it('gives copilots case a continue to IFS Design System (#1017)', () => {
    const md = readFileSync('src/content/work/ai-coding-copilots.md', 'utf8');
    expect(md).toContain(
      '<p class="case-continue"><a href="/work/ifs-design-system/">Continue to the IFS Design System case</a></p>'
    );
    const body = md.replace(/^---\n[\s\S]*?\n---\n/, '');
    expect(body).not.toBe(md);
    expect((body.match(/February 2025/g) || []).length).toBe(1);
    expect(md).not.toContain('mailto:');
    expect(md).not.toContain('Get in touch');
    expect(md).not.toContain('https://www.linkedin.com/in/alehar/');
    expect(md).not.toMatch(/case-continue[^>]*pill|class="[^"]*\bpill\b/);
  });

  it('biography M.Sc. continues to master-thesis case', () => {
    const page = readFileSync('src/pages/biography.astro', 'utf8');
    expect(page).toMatch(
      /<h3>\s*<a href=["']\/work\/master-thesis\/["']>\s*M\.Sc\. Management and Economics of Innovation\s*<\/a>\s*<\/h3>/
    );
    expect(page).toContain('href="/work/ifs-design-system/"');
    expect(page).toContain('linkedin.com/in/alehar');
    expect(page).not.toContain('mailto:');
    expect(page).toMatch(/\.timeline h3 a\s*\{[^}]*color:\s*inherit;/);
  });

  it('keeps /okr/ kr-bar forced-colors CanvasText and Highlight', () => {
    const okr = readFileSync('src/pages/okr.astro', 'utf8');
    expect(okr).toContain('@media (forced-colors: active)');
    expect(okr).toContain('.kr-bar');
    expect(okr).toContain('.kr-bar-fill');
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar\s*\{[\s\S]*?border:\s*1px solid CanvasText/
    );
    expect(okr).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?\.kr-bar-fill\s*\{[\s\S]*?background-color:\s*Highlight/
    );
  });
});

describe('product manifesto stays dark (Nick)', () => {
  it('keeps enable_product_manifesto false and /experimental/manifesto/ redirects to /404/', () => {
    const flags = JSON.parse(readFileSync('src/content/flags/config.json', 'utf8')) as {
      enable_product_manifesto: boolean;
    };
    expect(flags.enable_product_manifesto).toBe(false);

    const manifesto = readFileSync('src/pages/experimental/manifesto.astro', 'utf8');
    expect(manifesto).toContain(
      "if (!flags?.data.enable_product_manifesto) return Astro.redirect('/404/')"
    );
    expect(manifesto).toContain("Astro.redirect('/404/')");
  });
});
