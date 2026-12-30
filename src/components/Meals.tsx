import { useRows } from '../lib/useRows';

const RECIPES: [string, string[]][] = [
  ['Egg fried rice', ['Eggs', 'Rice', 'Onions', 'Carrots']], ['Chicken and rice', ['Chicken', 'Rice', 'Garlic', 'Onions']], ['French toast', ['Eggs', 'Bread', 'Milk']],
  ['Tomato pasta', ['Pasta', 'Tomatoes', 'Garlic']], ['Cheesy omelette', ['Eggs', 'Cheese', 'Tomatoes']], ['Fish and potatoes', ['Fish', 'Potatoes', 'Butter']],
  ['Vegetable stir-fry', ['Greens', 'Carrots', 'Onions', 'Rice']], ['Banana smoothie', ['Bananas', 'Milk', 'Honey']], ['Grilled cheese', ['Bread', 'Cheese', 'Butter']],
  ['Chicken soup', ['Chicken', 'Potatoes', 'Carrots', 'Onions']], ['Bacon sandwich', ['Bacon', 'Bread', 'Tomatoes']], ['Corn and potato chowder', ['Corn', 'Potatoes', 'Milk']],
];

const STEPS: Record<string, string> = {
  'Egg fried rice': 'Fry onion and carrot, push aside, scramble the eggs, add cooked rice and season.',
  'Chicken and rice': 'Season and brown the chicken, add onion, garlic, rice and water, cover and simmer until cooked through.',
  'French toast': 'Whisk egg and milk, dip the bread and fry both sides until golden.',
  'Tomato pasta': 'Boil the pasta. Cook garlic and chopped tomatoes into a sauce and toss together.',
  'Cheesy omelette': 'Beat the eggs, pour into a hot pan, add tomato and cheese, then fold.',
  'Fish and potatoes': 'Boil or roast the potatoes. Pan-fry the fish in butter until it flakes.',
  'Vegetable stir-fry': 'Stir-fry onion and carrot, add greens briefly and serve over rice.',
  'Banana smoothie': 'Blend banana, milk and a little honey.',
  'Grilled cheese': 'Butter the bread, fill with cheese and toast both sides on low heat.',
  'Chicken soup': 'Simmer chicken with onion, carrot and potato until tender and cooked through.',
  'Bacon sandwich': 'Cook the bacon until crisp and layer with tomato on bread.',
  'Corn and potato chowder': 'Simmer diced potato until soft, add corn and milk and warm gently.',
};

export function Meals() {
  const items = useRows<{ name: string; low: boolean }>('pantry').rows;
  const have = new Set(items.filter((i) => !i.low).map((i) => i.name));
  const ideas = RECIPES.map(([name, needs]) => ({ name, needs, missing: needs.filter((n) => !have.has(n)) }))
    .sort((a, b) => a.missing.length - b.missing.length).slice(0, 6);
  return (
    <section>
      <h2>🍽️ Meal ideas</h2>
      <p className="muted">From the items on your Home list that are not marked low.</p>
      {ideas.map((r) => <details key={r.name}><summary><b>{r.name}</b> <small className="muted">{r.missing.length ? `need ${r.missing.join(', ')}` : 'you have it all'}</small></summary><p>{r.needs.join(', ')}</p><p>{STEPS[r.name]}</p></details>)}
    </section>
  );
}
