import { Records, type Row } from '../components/Records';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';

const jmd = (n: number) => new Intl.NumberFormat('en-JM', { style: 'currency', currency: 'JMD' }).format(n);
const sum = (rows: Row[]) => rows.reduce((a, r) => a + Number(r.amount), 0);

export function Finance() {
  const budgets = useRows<Row>('budgets').rows;
  const overview = (rows: Row[]) => {
    const month = rows.filter((r) => r.entry_date.startsWith(todayISO().slice(0, 7)));
    const income = sum(month.filter((r) => r.kind === 'Income'));
    const spent = month.filter((r) => r.kind === 'Expense');
    return (
      <>
        <p>This month: {jmd(income)} in, {jmd(sum(spent))} out, {jmd(income - sum(spent))} left.</p>
        {budgets.map((b) => {
          const planned = income * b.percent / 100;
          const used = sum(spent.filter((r) => r.category.toLowerCase() === b.category.toLowerCase()));
          return <p key={b.id}>{b.category} ({b.percent}%): {jmd(used)} of {jmd(planned)}<progress value={used} max={planned || 1} /></p>;
        })}
      </>
    );
  };
  return (
    <>
      <h1>Finance</h1>
      <Records table="money" title="Income and expenses" summary={overview} fields={[['kind', 'Type', ['Income', 'Expense']], ['category', 'Category', 'text', true], ['amount', 'Amount (JMD)', 'number', true], ['entry_date', 'Date', 'date', true], ['note', 'Note', 'text']]} />
      <Records table="budgets" title="Budget percentages (reload to update totals)" fields={[['category', 'Category', 'text', true], ['percent', 'Percent of income', 'number', true]]} />
      <Records table="savings" title="Savings" fields={[['name', 'Goal', 'text', true], ['target', 'Target', 'number', true], ['balance', 'Saved so far', 'number'], ['target_date', 'Target date', 'date']]}
        summary={(rows) => rows.map((r) => <p key={r.id}>{r.name}: {jmd(r.balance)} of {jmd(r.target)}<progress value={r.balance} max={r.target} /></p>)} />
      <Records table="debts" title="Loans and debts" fields={[['name', 'Name', 'text', true], ['balance', 'Balance', 'number', true], ['payment', 'Payment', 'number'], ['due_date', 'Next due date', 'date'], ['interest', 'Interest %', 'number']]} />
      <Records table="bills" title="Bills and subscriptions" fields={[['name', 'Bill', 'text', true], ['amount', 'Amount', 'number', true], ['due_date', 'Due date', 'date'], ['frequency', 'Repeats', ['Monthly', 'Weekly', 'Yearly', 'Once']], ['status', 'Status', ['Unpaid', 'Paid']]]} />
    </>
  );
}
