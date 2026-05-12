import { useState } from 'react';
import { useBank } from '../context/BankContext';

const fmt = n => new Intl.NumberFormat('fr-CM', { style:'currency', currency:'XAF', maximumFractionDigits:0 }).format(n);

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'var(--surface)', borderRadius:'14px', padding:'28px', width:'460px', maxWidth:'95vw', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
          <h3 style={{ margin:0, fontFamily:'var(--font-display)', fontSize:'18px', color:'var(--text-primary)' }}>{title}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'20px', color:'var(--text-muted)', cursor:'pointer' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const emptyForm = { name:'', location:'', phone:'', managerId:'', status:'active' };

export default function Branches() {
  const { branches, accounts, users, createBranch, updateBranch, deleteBranch } = useBank();
  const managers = users.filter(u => u.role === 'manager');
  const [showModal, setShowModal]     = useState(false);
  const [editTarget, setEditTarget]   = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const openCreate = () => { setForm(emptyForm); setEditTarget(null); setShowModal(true); };
  const openEdit   = b  => { setForm({ name:b.name, location:b.location, phone:b.phone, managerId:b.managerId||'', status:b.status }); setEditTarget(b); setShowModal(true); };

  const handleSave = () => {
    if (!form.name || !form.location) return;
    if (editTarget) updateBranch({ ...editTarget, ...form });
    else createBranch(form);
    setShowModal(false);
  };

  const branchStats = bid => ({
    accounts: accounts.filter(a => a.branchId === bid).length,
    balance:  accounts.filter(a => a.branchId === bid).reduce((s,a) => s + a.balance, 0),
  });

  const inputStyle = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--border)', borderRadius:'8px', fontSize:'14px', background:'var(--bg)', color:'var(--text-primary)', boxSizing:'border-box' };

  return (
    <div style={{ padding:'32px', fontFamily:'var(--font-body)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'28px' }}>
        <div>
          <h1 style={{ margin:0, fontFamily:'var(--font-display)', fontSize:'26px', color:'var(--text-primary)' }}>Branches</h1>
          <p style={{ margin:'4px 0 0', color:'var(--text-muted)', fontSize:'14px' }}>{branches.length} branche(s)</p>
        </div>
        <button onClick={openCreate} style={{ background:'var(--navy)', color:'#fff', border:'none', borderRadius:'10px', padding:'11px 20px', fontSize:'14px', fontWeight:600, cursor:'pointer' }}>
          + Nouvelle Branche
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'20px' }}>
        {branches.map(b => {
          const stats   = branchStats(b.id);
          const manager = users.find(u => u.id === b.managerId);
          return (
            <div key={b.id} style={{ background:'var(--surface)', borderRadius:'14px', padding:'22px', boxShadow:'var(--shadow)', border:'1px solid var(--border)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'14px' }}>
                <div>
                  <h3 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'var(--text-primary)' }}>{b.name}</h3>
                  <p style={{ margin:'4px 0 0', fontSize:'13px', color:'var(--text-muted)' }}>{b.location}</p>
                </div>
                <span style={{ fontSize:'11px', fontWeight:700, padding:'3px 10px', borderRadius:'20px', background: b.status==='active' ? 'rgba(46,204,113,0.1)' : 'rgba(231,76,60,0.1)', color: b.status==='active' ? '#27ae60' : '#e74c3c' }}>
                  {b.status === 'active' ? 'Actif' : 'Inactif'}
                </span>
              </div>
              <div style={{ fontSize:'13px', color:'var(--text-secondary)', marginBottom:'6px' }}>📞 {b.phone}</div>
              {manager && <div style={{ fontSize:'13px', color:'var(--text-secondary)', marginBottom:'14px' }}>👤 {manager.name}</div>}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'16px' }}>
                <div style={{ background:'var(--bg)', borderRadius:'8px', padding:'10px', textAlign:'center' }}>
                  <div style={{ fontSize:'20px', fontWeight:700, color:'var(--navy)' }}>{stats.accounts}</div>
                  <div style={{ fontSize:'11px', color:'var(--text-muted)' }}>Comptes</div>
                </div>
                <div style={{ background:'var(--bg)', borderRadius:'8px', padding:'10px', textAlign:'center' }}>
                  <div style={{ fontSize:'13px', fontWeight:700, color:'var(--navy)' }}>{fmt(stats.balance)}</div>
                  <div style={{ fontSize:'11px', color:'var(--text-muted)' }}>Solde total</div>
                </div>
              </div>
              <div style={{ display:'flex', gap:'8px' }}>
                <button onClick={() => openEdit(b)} style={{ flex:1, background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'8px', padding:'8px', fontSize:'13px', cursor:'pointer', color:'var(--text-primary)' }}>Modifier</button>
                <button onClick={() => setConfirmDelete(b.id)} style={{ flex:1, background:'rgba(231,76,60,0.08)', border:'1px solid rgba(231,76,60,0.2)', borderRadius:'8px', padding:'8px', fontSize:'13px', cursor:'pointer', color:'#e74c3c' }}>Supprimer</button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title={editTarget ? 'Modifier la branche' : 'Nouvelle branche'} onClose={() => setShowModal(false)}>
          {[['name','Nom'],['location','Localisation'],['phone','Téléphone']].map(([field, label]) => (
            <div key={field} style={{ marginBottom:'14px' }}>
              <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>{label}</label>
              <input value={form[field]} onChange={e => setForm({...form, [field]:e.target.value})} style={inputStyle} />
            </div>
          ))}
          <div style={{ marginBottom:'14px' }}>
            <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>Manager</label>
            <select value={form.managerId} onChange={e => setForm({...form, managerId:e.target.value})} style={inputStyle}>
              <option value="">-- Aucun --</option>
              {managers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div style={{ marginBottom:'20px' }}>
            <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>Statut</label>
            <select value={form.status} onChange={e => setForm({...form, status:e.target.value})} style={inputStyle}>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
            <button onClick={() => setShowModal(false)} style={{ padding:'10px 20px', border:'1px solid var(--border)', borderRadius:'8px', background:'none', cursor:'pointer', color:'var(--text-primary)' }}>Annuler</button>
            <button onClick={handleSave} style={{ padding:'10px 20px', background:'var(--navy)', color:'#fff', border:'none', borderRadius:'8px', fontWeight:600, cursor:'pointer' }}>Enregistrer</button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Confirmer la suppression" onClose={() => setConfirmDelete(null)}>
          <p style={{ color:'var(--text-secondary)', marginBottom:'20px' }}>Êtes-vous sûr de vouloir supprimer cette branche ?</p>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
            <button onClick={() => setConfirmDelete(null)} style={{ padding:'10px 20px', border:'1px solid var(--border)', borderRadius:'8px', background:'none', cursor:'pointer', color:'var(--text-primary)' }}>Annuler</button>
            <button onClick={() => { deleteBranch(confirmDelete); setConfirmDelete(null); }} style={{ padding:'10px 20px', background:'#e74c3c', color:'#fff', border:'none', borderRadius:'8px', fontWeight:600, cursor:'pointer' }}>Supprimer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}