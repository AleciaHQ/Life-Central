import { useRows } from '../lib/useRows';

const RECIPES: [string, string[]][] = [
  ['Egg fried rice', ['Eggs', 'Rice', 'Onions', 'Carrots']], ['Chicken and rice', ['Chicken', 'Rice', 'Garlic', 'Onions']], ['French toast', ['Eggs', 'Bread', 'Milk']],
  ['Tomato pasta', ['Pasta', 'Tomatoes', 'Garlic']], ['Cheesy omelette', ['Eggs', 'Cheese', 'Tomatoes']], ['Fish and potatoes', ['Fish', 'Potatoes', 'Butter']],
  ['Vegetable stir-fry', ['Greens', 'Carrots', 'Onions', 'Rice']], ['Banana smoothie', ['Bananas', 'Milk', 'Honey']], ['Grilled cheese', ['Bread', 'Cheese', 'Butter']],
  ['Chicken soup', ['Chicken', 'Potatoes', 'Carrots', 'Onions']], ['Bacon sandwich', ['Bacon', 'Bread', 'Tomatoes']], ['Corn and potato chowder', ['Corn', 'Potatoes', 'Milk']],
];

export function Meals() {
  const items = useRows<{ name: string; low: boolean }>('pantry').rows;
  const have = new Set(items.filter((i) => !i.low).map((i) => i.name));
  const ideas = RECIPES.map(([name, needs]) => ({ name, needs, missing: needs.filter((n) => !have.has(n)) }))
    .filter((r) => r.needs.length - r.missing.length >= 2).sort((a, b) => a.missing.length - b.missing.length).slice(0, 5);
  return (
    <section>
      <h2>🍽️ Meal ideas</h2>
      <p className="muted">From the items on your Home list that are not marked low.</p>
      {!ideas.length && <p>Choose what you have under Running low on Home, and ideas will appear.</p>}
      <ul>{ideas.map((r) => <li key={r.name}><span><b>{r.name}</b><br /><small className="muted">{r.needs.join(', ')}</small></span><small>{r.missing.length ? `Need: ${r.missing.join(', ')}` : 'You have it all'}</small></li>)}</ul>
    </section>
  );
}
