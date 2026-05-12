import { useAuth } from '../../context/AuthContext';
import { useBank } from '../../context/BankContext';

const fmt = n => new Intl.NumberFormat('fr-CM', { style:'currency', currency:'XAF', maximumFractionDigits:0 }).format(n);
const TYPE_COLORS = { deposit:'#27ae60', withdrawal:'#e74c3c', transfer:'#f39c12' };
const TYPE_LABELS = { deposit:'Dépôt', withdrawal:'Retrait', transfer:'Transfert' };

export default function ClientTransactions() {
  const { user } = useAuth();
  const { accounts, transactions } = useBank();

  const myAccountIds = accounts.filter(a => a.userId === user?.id).map(a => a.id);
  const myTxns = [...transactions.filter(t => myAccountIds.includes(t.accountId))]
    .sort((a,b) => new Date(b.date) - new Date(a.date));

  return (
    <div style={{ padding:'32px', fontFamily:'var(--font-body)' }}>
      <h1 style={{ margin:'0 0 4px', fontFamily:'var(--font-display)', fontSize:'26px', color:'var(--text-primary)' }}>Historique</h1>
      <p style={{ margin:'0 0 28px', color:'var(--text-muted)', fontSize:'14px' }}>{myTxns.length} transaction(s)</p>

      <div style={{ background:'var(--surface)', borderRadius:'14px', boxShadow:'var(--shadow)', overflow:'hidden' }}>
        {myTxns.length === 0 ? (
          <p style={{ padding:'40px', textAlign:'center', color:'var(--text-muted)' }}>Aucune transaction</p>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'var(--bg)' }}>
                {['Date','Description','Type','Montant','Solde après'].map(h => (
                  <th key={h} style={{ padding:'13px 16px', textAlign:'left', fontSize:'12px', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {myTxns.map((t, i) => (
                <tr key={t.id} style={{ borderTop: i===0 ? 'none' : '1px solid var(--border)' }}>
                  <td style={{ padding:'13px 16px', fontSize:'13px', color:'var(--text-muted)' }}>
                    {new Date(t.date).toLocaleDateString('fr-FR')}
                  </td>
                  <td style={{ padding:'13px 16px', fontSize:'14px', fontWeight:500, color:'var(--text-primary)' }}>{t.description}</td>
                  <td style={{ padding:'13px 16px' }}>
                    <span style={{ fontSize:'11px', fontWeight:700, padding:'3px 10px', borderRadius:'20px', background:`${TYPE_COLORS[t.type]}20`, color:TYPE_COLORS[t.type] }}>
                      {TYPE_LABELS[t.type]}
                    </span>
                  </td>
                  <td style={{ padding:'13px 16px', fontSize:'14px', fontWeight:700, color:TYPE_COLORS[t.type] }}>
                    {t.type === 'withdrawal' ? '-' : '+'}{fmt(t.amount)}
                  </td>
                  <td style={{ padding:'13px 16px', fontSize:'13px', color:'var(--text-secondary)' }}>
                    {fmt(t.balanceAfter)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}