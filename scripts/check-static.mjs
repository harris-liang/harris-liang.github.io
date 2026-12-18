import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = resolve('dist/client');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
assert(html.includes('Haodong Liang'), 'Missing homepage content');
const about = html.split('<section id="about"')[1]?.split('</section>')[0];
assert(about, 'Missing About section');
const identity = about.split('<div class="biography">')[0];
const contacts = identity.split('<div class="contact-links">')[1]?.split('</div>')[0];
assert(contacts && !contacts.includes('↗'), 'Contact links should use icons without arrows');
assert.deepEqual([...contacts.matchAll(/<svg[^>]*aria-hidden="true"[^>]*>.*?<\/svg>([^<]+)<\/a>/gs)].map(match => match[1]), ['Email', 'Google Scholar', 'LinkedIn', 'GitHub'], 'Keep a labeled icon for each contact');
assert.equal([...html.matchAll(/href="\/Haodong-Liang-CV\.pdf/g)].length, 1, 'Keep only one CV link');
assert(html.includes('class="header-cv" href="/Haodong-Liang-CV.pdf'), 'Keep the CV link in the header');
assert(!identity.includes('University of California, Davis'), 'Remove the school eyebrow from the identity block');
assert(/class="role"[^>]*>Ph\.D\. Candidate<br\s*\/?\s*>Electrical &amp; Computer Engineering<\/p><p class="location">3174 Kemper Hall<br\s*\/?\s*>Davis, California<\/p>/.test(identity), 'Place the office address directly below the Ph.D. role');
assert.equal([...about.matchAll(/class="location"/g)].length, 1, 'Show the office address only once');
assert(about.includes('Welcome to my homepage!'), 'Keep the homepage greeting');
assert(about.includes('Ph.D. candidate at UC Davis ECE'), 'Missing ECE affiliation in the biography');
assert(about.includes('solve new tasks through in-context learning') && about.includes('developing reliable AI agents'), 'Missing research interests in the biography');
const opportunity = identity.split('<aside class="opportunity"')[1]?.split('</aside>')[0];
assert(identity.indexOf('class="opportunity"') > identity.indexOf('class="contact-links"'), 'Place the internship announcement below the contact links');
assert(opportunity?.includes('Open to work') && opportunity.includes('<span class="whitespace-nowrap">research internship</span> opportunities for Summer 2027'), 'Keep research internship together in the announcement');
assert(!html.includes('Get in touch') && !opportunity.includes('<a '), 'Use the email link above the announcement');
const research = html.split('<section id="research"')[1]?.split('</section>')[0];
assert(research, 'Missing Research section');
const projects = new Map([...research.matchAll(/<h3>([^<]+)<\/h3>.*?<div class="research-copy"><p>(.*?)<\/p>/gs)].map(([, heading, copy]) => [heading, copy]));
const icl = projects.get('In-context learning');
assert(icl?.startsWith('How can a pretrained Transformer learn from context to solve new tasks at inference time, without updating its parameters?') && icl.includes('through the lens of statistical estimation and sequential decision-making.'), 'Missing in-context learning question or task scope');
assert(icl.includes('a looped Transformer can approximate two-stage least squares to address endogeneity using instrumental variables'), 'Missing regression contribution');
assert(icl.includes('In our latest work, we investigate how Transformers can act as agents and implement policy improvement algorithms through closed-loop interaction with the environment'), 'Missing reinforcement-learning contribution');
for (const [project, id, venue] of [
  ['In-context learning', '2410.01265', 'ICLR 2025'],
  ['In-context learning', '2605.05755', 'NeurIPS 2026'],
  ['Fine-tuning &amp; forgetting', '2610.02437', 'ICLR 2027'],
  ['Differential privacy', '2509.22794', 'ICLR 2026'],
]) {
  assert(projects.get(project)?.includes(` (<a href="https://arxiv.org/abs/${id}" target="_blank" rel="noopener noreferrer">${venue}</a>).`), `Missing sentence-end citation for ${venue}`);
}
assert(!/Read the paper|Related publications|class="text-link"/.test(research), 'Remove standalone links below research projects');
assert(projects.get('Differential privacy').includes('We address endogeneity under privacy constraints'), 'Missing collaborative privacy wording');
assert(/<h4>Reviewer<\/h4><p>ICML \(2027\), ICLR \(2026, 2027\), NeurIPS \(2026\)<br\s*\/?\s*>IEEE Transactions on Information Theory<\/p>/.test(html), 'List the three conferences together and the journal on its own line');
assert(/<h4>Teaching Assistant<\/h4><p>EEC 266 Information Theory and Coding \(Fall 2025\)<br\s*\/?\s*>EEC 018 Digital System Design \(Spring 2025\)<br\s*\/?\s*>EEC 161 Applied Probability \(Spring 2024\)<\/p>/.test(html), 'Teaching Assistant must list the three requested courses in order');
assert(html.includes('2023–2028 (expected)'), 'Missing updated Ph.D. education dates');
assert(!html.includes('2023–present'), 'Remove the previous Ph.D. education date range');
assert(!html.includes('paper-description'), 'Publication descriptions must be removed');
assert(!html.includes('github.com/lanagarmire/ASGARD'), 'Publication Code link must be removed');
assert(!html.includes('<footer'), 'Bottom contact block must be removed');
assert.equal([...html.matchAll(/class="publication"/g)].length, 5, 'Preserve all five publications');
const publications = html.split('<section id="publications"')[1]?.split('</section>')[0];
assert(publications?.includes('href="https://arxiv.org/abs/2610.02437"'), 'Include the SFT/RFT arXiv paper in publications');
assert.equal([...publications.matchAll(/<h3><a href=/g)].length, 5, 'Link all five publication titles');
assert.equal([...publications.matchAll(/<a /g)].length, 5, 'Keep only the title link for each publication');
assert(html.includes('<title>Haodong Liang'), 'Missing page title');
assert(/<meta name="description" content="[^"]*in-context learning, reinforcement learning, and continual learning in Transformers\."/.test(html), 'Missing research summary in the page description');
assert(!html.includes('chatgpt.site'), 'Old hosting origin appears in exported HTML');
assert(!html.includes('localhost:'), 'Local preview origin appears in exported HTML');
for (const [url, name] of [
  ['https://faculty.engineering.ucdavis.edu/lai/', 'Lifeng Lai'],
  ['https://sites.google.com/view/kriznakumar/home', 'Krishnakumar Balasubramanian'],
]) {
  assert(html.includes(`href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`), `Missing verified advisor homepage link: ${name}`);
}
const iclDiagram = readFileSync(resolve(root, 'icl-concept-paper.svg'), 'utf8');
for (const label of ['Context', 'apple → fruit', 'bird → animal', 'carrot → ?', 'vegetable']) {
  assert(iclDiagram.includes(`>${label}</text>`), `Missing ICL diagram label: ${label}`);
}
assert(!iclDiagram.includes('Examples'), 'Replace Examples with Context in the ICL diagram');
assert(!iclDiagram.includes('>No parameter updates</text>'), 'Remove the parameter-update label inside the ICL diagram');
assert(!iclDiagram.includes('doubling task'), 'Remove the old numeric ICL example');
for (const subject of ['apple', 'bird', 'carrot']) {
  const illustration = `illustrations/icl-${subject}.png`;
  assert(html.includes(`src="/${illustration}" alt="" aria-hidden="true"`), `Missing decorative ICL illustration: ${subject}`);
  const png = readFileSync(resolve(root, illustration));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Invalid PNG illustration: ${subject}`);
}
assert(existsSync(resolve(root, 'illustrations/ATTRIBUTION.txt')), 'Preserve illustration attribution');
assert(existsSync(resolve(root, 'illustrations/LICENSE-GRAPHICS.txt')), 'Preserve illustration license');
const privacyDiagram = readFileSync(resolve(root, 'privacy-concept-paper.svg'), 'utf8');
for (const label of ['D', 'D′', 'a', 'b', 'M(D)', 'M(D′)', 'One record', 'changes']) {
  assert(privacyDiagram.includes(`>${label}</text>`), `Missing privacy diagram label: ${label}`);
}
assert.equal([...privacyDiagram.matchAll(/>M<\/text>/g)].length, 2, 'Show the same mechanism for both neighboring datasets');
assert(/id="distribution-d"[^>]*fill="none"/.test(privacyDiagram), 'Preserve the solid distribution outline');
assert(/id="distribution-d-prime"[^>]*stroke-dasharray="5 4"/.test(privacyDiagram), 'Preserve the dashed distribution outline');
assert(privacyDiagram.includes('not just their visual overlap'), 'Preserve the conceptual caveat in the privacy description');

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
const urls = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map(match => match[1]);
let checked = 0;
for (const url of urls) {
  if (url.startsWith('#')) {
    assert(ids.has(url.slice(1)), `Missing anchor target: ${url}`);
    continue;
  }
  if (!url.startsWith('/') || url.startsWith('//')) continue;
  const pathname = decodeURIComponent(url.split(/[?#]/)[0]);
  const target = resolve(root, '.' + pathname);
  assert(target.startsWith(root + sep) || target === root, `Path escapes static output: ${url}`);
  assert(existsSync(target), `Missing local asset: ${url}`);
  checked++;
}
for (const name of ['Haodong-Liang-CV.pdf', 'haodong-liang-portrait.png', 'favicon.svg', 'icl-concept-paper.svg', 'privacy-concept-paper.svg', '.nojekyll']) {
  assert(existsSync(resolve(root, name)), `Missing required file: ${name}`);
}
assert(!existsSync(resolve(root, '.openai')), 'Hosting configuration must not be published');
assert(!existsSync(resolve(root, 'photo.png')), 'Original untracked photo must not be published');
console.log(`Static homepage verified: ${checked} asset references, ${ids.size} anchors, approved content and required downloads.`);
