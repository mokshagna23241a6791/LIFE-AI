export const DOMAINS = Object.freeze({
 general: { title: 'Everyday life', steps: ['Define the result you want in one measurable sentence.', 'List your available resources, constraints and missing facts.', 'Choose one practical next step and a realistic deadline.', 'Review the result and adjust your approach.'], metric: 'One measurable objective and a completed next action' },
 business: { title: 'Business', steps: ['Gather synthetic or non-sensitive sales, cost and customer information.', 'Separate fixed costs, variable costs and revenue; calculate contribution margin.', 'Select one improvement hypothesis and define a measurable test.', 'Compare results with a baseline before increasing spending.'], metric: 'Contribution margin and results of one controlled experiment' },
 finance: { title: 'Money', steps: ['Record income, essential expenses and upcoming commitments.', 'Calculate available cash after necessary expenses.', 'Compare alternative budgets using the calculator and identify trade-offs.', 'Review the plan against actual spending; consult a qualified professional for regulated decisions.'], metric: 'Monthly income minus total expenses' },
 fashion: { title: 'Style', steps: ['List the occasion, budget, preferences and clothes already available.', 'Assemble two or three outfits from your existing wardrobe.', 'Check comfort, garment measurements and dress requirements before choosing.', 'Only consider new purchases that fill an identified wardrobe gap.'], metric: 'Usable outfit combinations within budget' },
 food: { title: 'Food', steps: ['List ingredients, dietary requirements, available cooking time and budget.', 'Prioritise ingredients that are safe to use and approaching expiry.', 'Select feasible meals and compare shopping requirements.', 'Check portion sizes, allergen information and food safety before cooking.'], metric: 'Meals planned using available ingredients within budget' },
 learning: { title: 'Learning', steps: ['Select a specific concept or skill and define an independent assessment.', 'Attempt an initial exercise without AI assistance.', 'Practise with explanations and progressively reduced hints.', 'Repeat an equivalent assessment without assistance and compare your results.'], metric: 'Independent assessment performance' },
 career: { title: 'Career', steps: ['Choose a target role and gather current job descriptions independently.', 'Map required skills against skills you can demonstrate.', 'Complete a realistic practice task and record evidence of your work.', 'Compare the outcome against a consistent rubric and repeat.'], metric: 'Number of demonstrated role-specific skills' },
 consumer: { title: 'Consumer', steps: ['Collect purchase date, order details and relevant policy information without sharing sensitive identifiers.', 'Verify the applicable warranty or return policy using the official source.', 'Organise a factual timeline and prepare a polite request for a resolution.', 'Track responses and use appropriate official escalation channels if necessary.'], metric: 'A complete evidence record and next verified step' }
});
export class InputError extends Error {}
export function validateInput(value) {
 if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError('Send an object with a problem description.');
 if (typeof value.problem !== 'string') throw new InputError('Enter a problem description.');
 const problem = value.problem.trim();
 if (!problem || problem.length > 2000) throw new InputError('Use between 1 and 2,000 characters.');
 const domain = value.domain ?? 'general';
 if (typeof domain !== 'string' || !Object.hasOwn(DOMAINS, domain)) throw new InputError('Choose a valid workspace.');
 return { problem, domain };
}
export function preview(value) {
 const { problem, domain } = validateInput(value);
 const item = DOMAINS[domain];
 return { objective: `Create an actionable plan for: ${problem}`, domain, steps: [...item.steps], metric: item.metric, limitations: ['This is a local, rule-based template, not a live AI assessment.', 'No external information was checked and no action was performed.', 'Verify assumptions and seek qualified assistance for high-stakes decisions.'], demo: true, provider: 'local' };
}
const str = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
export function validateResult(result, domain) {
 if (!result || !str(result.objective, 2400) || !str(result.metric, 500) || !Array.isArray(result.steps) || result.steps.length < 1 || result.steps.length > 8 || !result.steps.every(s => str(s, 600)) || !Array.isArray(result.limitations) || result.limitations.length < 1 || result.limitations.length > 8 || !result.limitations.every(s => str(s, 600))) throw new Error('Invalid provider output');
 return { objective: result.objective.trim(), steps: result.steps.map(s=>s.trim()), metric: result.metric.trim(), limitations: [...result.limitations.map(s=>s.trim()), 'AI-generated plan: verify independently. No external sources were checked or actions performed.'], domain, demo: false, provider: 'openai' };
}
// Exact integer paise arithmetic; avoid binary floating point in financial results.
export function calculateBudget(values) {
 if (!values || typeof values !== 'object' || Array.isArray(values)) throw new InputError('Enter budget values.');
 const paise = (v) => { if (typeof v !== 'string' || !/^\d{1,8}(?:\.\d{1,2})?$/.test(v)) throw new InputError('Enter non-negative amounts with up to 2 decimal places.'); const [a,b=''] = v.split('.'); return Number(a)*100+Number(b.padEnd(2,'0')); };
 const income=paise(values.income), fixed=paise(values.fixed), variable=paise(values.variable), saving=paise(values.saving);
 const expenses=fixed+variable; return {income,expenses,saving,available:income-expenses-saving, unit:'paise'};
}
