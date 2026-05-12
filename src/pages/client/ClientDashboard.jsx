import { useAuth } from '../../context/AuthContext';
import { useBank } from '../../context/BankContext';

const fmt = n => new Intl.NumberFormat('fr-CM', { style:'currency', currency:'XAF', maximumFractionDigits:0 }).format(n);

export default function ClientDashboard() {
  const { user } = useAuth();
  const { accounts, transactions } = useBank();

  const myAccounts   = accounts.filter(a => a.userId === user?.id);
  const myAccountIds = myAccounts.map(a => a.id);
  const myTxns       = transactions.filter(t => myAccountIds.includes(t.accountId));
  const totalBalance = myAccounts.reduce((s,a) => s + a.balance, 0);
  const recentTxns   = [...myTxns].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const TYPE_COLORS = { deposit:'#27ae60', withdrawal:'#e74c3c', transfer:'#f39c12' };
  const TYPE_LABELS = { deposit:'Dépôt', withdrawal:'Retrait', transfer:'Transfert' };

  return (
    <div style={{ padding:'32px', fontFamily:'var(--font-body)' }}>
      <h1 style={{ margin:'0 0 4px', fontFamily:'var(--font-display)', fontSize:'26px', color:'var(--text-primary)' }}>
        Bonjour, {user?.name} 👋
      </h1>
      <p style={{ margin:'0 0 28px', color:'var(--text-muted)', fontSize:'14px' }}>Voici un aperçu de vos comptes</p>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'16px', marginBottom:'28px' }}>
        {[
          { label:'Solde Total',   value:fmt(totalBalance), color:'var(--navy)' },
          { label:'Mes Comptes',   value:myAccounts.length, color:'#2ecc71'     },
          { label:'Transactions',  value:myTxns.length,     color:'#3498db'     },
        ].map(s => (
          <div key={s.label} style={{ background:'var(--surface)', borderRadius:'12px', padding:'20px', boxShadow:'var(--shadow)', border:'1px solid var(--border)' }}>
            <div style={{ fontSize:'13px', color:'var(--text-muted)', marginBottom:'8px' }}>{s.label}</div>
            <div style={{ fontSize:'22px', fontWeight:700, color:s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Dernières transactions */}
      <div style={{ background:'var(--surface)', borderRadius:'14px', padding:'22px', boxShadow:'var(--shadow)', border:'1px solid var(--border)' }}>
        <h3 style={{ margin:'0 0 16px', fontFamily:'var(--font-display)', fontSize:'16px', color:'var(--text-primary)' }}>Dernières transactions</h3>
        {recentTxns.length === 0 ? (
          <p style={{ color:'var(--text-muted)', fontSize:'14px', textAlign:'center', padding:'20px 0' }}>Aucune transaction</p>
        ) : recentTxns.map((t, i) => (
          <div key={t.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderTop: i===0 ? 'none' : '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize:'14px', fontWeight:600, color:'var(--text-primary)' }}>{t.description}</div>
              <div style={{ fontSize:'12px', color:'var(--text-muted)' }}>{new Date(t.date).toLocaleDateString('fr-FR')}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:'15px', fontWeight:700, color:TYPE_COLORS[t.type] }}>
                {t.type === 'withdrawal' ? '-' : '+'}{fmt(t.amount)}
              </div>
              <span style={{ fontSize:'11px', fontWeight:600, padding:'2px 8px', borderRadius:'20px', background:`${TYPE_COLORS[t.type]}20`, color:TYPE_COLORS[t.type] }}>
                {TYPE_LABELS[t.type]}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}