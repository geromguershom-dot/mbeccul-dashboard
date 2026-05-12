import { useAuth } from '../../context/AuthContext';
import { useBank } from '../../context/BankContext';

const fmt = n => new Intl.NumberFormat('fr-CM', { style:'currency', currency:'XAF', maximumFractionDigits:0 }).format(n);
const TYPE_LABELS = { savings:'Épargne', current:'Courant', fixed:'Dépôt fixe' };

export default function ClientAccounts() {
  const { user } = useAuth();
  const { accounts, branches } = useBank();
  const myAccounts = accounts.filter(a => a.userId === user?.id);

  return (
    <div style={{ padding:'32px', fontFamily:'var(--font-body)' }}>
      <h1 style={{ margin:'0 0 4px', fontFamily:'var(--font-display)', fontSize:'26px', color:'var(--text-primary)' }}>Mes Comptes</h1>
      <p style={{ margin:'0 0 28px', color:'var(--text-muted)', fontSize:'14px' }}>{myAccounts.length} compte(s)</p>

      {myAccounts.length === 0 ? (
        <div style={{ background:'var(--surface)', borderRadius:'14px', padding:'40px', textAlign:'center', color:'var(--text-muted)' }}>
          Aucun compte associé à votre profil.
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'20px' }}>
          {myAccounts.map(a => {
            const branch = branches?.find(b => b.id === a.branchId);
            return (
              <div key={a.id} style={{ background:'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', borderRadius:'16px', padding:'24px', color:'#fff', boxShadow:'var(--shadow)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
                  <div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.6)', letterSpacing:'1px', textTransform:'uppercase' }}>
                      {TYPE_LABELS[a.accountType] || a.accountType}
                    </div>
                    <div style={{ fontSize:'14px', fontWeight:600, marginTop:'4px' }}>{a.memberNumber}</div>
                  </div>
                  <span style={{ fontSize:'11px', fontWeight:700, padding:'3px 10px', borderRadius:'20px', background: a.status==='active' ? 'rgba(46,204,113,0.3)' : 'rgba(231,76,60,0.3)', color:'#fff' }}>
                    {a.status === 'active' ? 'Actif' : 'Dormant'}
                  </span>
                </div>
                <div style={{ fontSize:'28px', fontWeight:700, marginBottom:'16px' }}>{fmt(a.balance)}</div>
                {branch && <div style={{ fontSize:'12px', color:'rgba(255,255,255,0.6)' }}>📍 {branch.name}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}