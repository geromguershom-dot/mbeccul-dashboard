import { useState } from 'react';
import { useBank } from '../context/BankContext';

const ROLE_COLORS = { admin:'#e74c3c', manager:'#2ecc71', client:'#3498db' };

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

const emptyForm = { name:'', email:'', password:'', role:'client', branchId:'' };

export default function Users() {
  const { users, branches, createUser, updateUser, deleteUser } = useBank();
  const [filter, setFilter]           = useState('all');
  const [showModal, setShowModal]     = useState(false);
  const [editTarget, setEditTarget]   = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = filter === 'all' ? users : users.filter(u => u.role === filter);

  const openCreate = () => { setForm(emptyForm); setEditTarget(null); setShowModal(true); };
  const openEdit   = u  => { setForm({ name:u.name, email:u.email, password:u.password||'', role:u.role, branchId:u.branchId||'' }); setEditTarget(u); setShowModal(true); };

  const handleSave = () => {
    if (!form.name || !form.email) return;
    if (editTarget) updateUser({ ...editTarget, ...form });
    else createUser(form);
    setShowModal(false);
  };

  const inputStyle = { width:'100%', padding:'10px 12px', border:'1.5px solid var(--border)', borderRadius:'8px', fontSize:'14px', background:'var(--bg)', color:'var(--text-primary)', boxSizing:'border-box' };

  return (
    <div style={{ padding:'32px', fontFamily:'var(--font-body)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
        <div>
          <h1 style={{ margin:0, fontFamily:'var(--font-display)', fontSize:'26px', color:'var(--text-primary)' }}>Utilisateurs</h1>
          <p style={{ margin:'4px 0 0', color:'var(--text-muted)', fontSize:'14px' }}>{users.length} utilisateur(s)</p>
        </div>
        <button onClick={openCreate} style={{ background:'var(--navy)', color:'#fff', border:'none', borderRadius:'10px', padding:'11px 20px', fontSize:'14px', fontWeight:600, cursor:'pointer' }}>
          + Nouvel Utilisateur
        </button>
      </div>

      {/* Filtres par rôle */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'20px' }}>
        {['all','admin','manager','client'].map(r => (
          <button key={r} onClick={() => setFilter(r)} style={{
            padding:'7px 16px', borderRadius:'20px', border:'1.5px solid', fontSize:'13px', fontWeight:600, cursor:'pointer',
            borderColor: filter===r ? 'var(--navy)' : 'var(--border)',
            background:  filter===r ? 'var(--navy)' : 'transparent',
            color:       filter===r ? '#fff' : 'var(--text-secondary)',
          }}>
            {r === 'all' ? 'Tous' : r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ background:'var(--surface)', borderRadius:'14px', boxShadow:'var(--shadow)', overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:'var(--bg)' }}>
              {['Nom','Email','Rôle','Branche','Actions'].map(h => (
                <th key={h} style={{ padding:'13px 16px', textAlign:'left', fontSize:'12px', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => {
              const branch = branches.find(b => b.id === u.branchId);
              return (
                <tr key={u.id} style={{ borderTop: i===0 ? 'none' : '1px solid var(--border)' }}>
                  <td style={{ padding:'13px 16px', fontSize:'14px', fontWeight:600, color:'var(--text-primary)' }}>{u.name}</td>
                  <td style={{ padding:'13px 16px', fontSize:'13px', color:'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding:'13px 16px' }}>
                    <span style={{ fontSize:'11px', fontWeight:700, padding:'3px 10px', borderRadius:'20px', background:`${ROLE_COLORS[u.role]}20`, color:ROLE_COLORS[u.role] }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding:'13px 16px', fontSize:'13px', color:'var(--text-secondary)' }}>{branch ? branch.name : '—'}</td>
                  <td style={{ padding:'13px 16px' }}>
                    <div style={{ display:'flex', gap:'6px' }}>
                      <button onClick={() => openEdit(u)} style={{ padding:'5px 12px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'6px', fontSize:'12px', cursor:'pointer', color:'var(--text-primary)' }}>Modifier</button>
                      <button onClick={() => setConfirmDelete(u.id)} style={{ padding:'5px 12px', background:'rgba(231,76,60,0.08)', border:'1px solid rgba(231,76,60,0.2)', borderRadius:'6px', fontSize:'12px', cursor:'pointer', color:'#e74c3c' }}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editTarget ? 'Modifier utilisateur' : 'Nouvel utilisateur'} onClose={() => setShowModal(false)}>
          {[['name','Nom'],['email','Email'],['password','Mot de passe']].map(([field, label]) => (
            <div key={field} style={{ marginBottom:'14px' }}>
              <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>{label}</label>
              <input type={field==='password'?'password':'text'} value={form[field]} onChange={e => setForm({...form, [field]:e.target.value})} style={inputStyle} />
            </div>
          ))}
          <div style={{ marginBottom:'14px' }}>
            <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>Rôle</label>
            <select value={form.role} onChange={e => setForm({...form, role:e.target.value})} style={inputStyle}>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="client">Client</option>
            </select>
          </div>
          <div style={{ marginBottom:'20px' }}>
            <label style={{ fontSize:'12px', fontWeight:600, color:'var(--text-secondary)', display:'block', marginBottom:'5px' }}>Branche</label>
            <select value={form.branchId} onChange={e => setForm({...form, branchId:e.target.value})} style={inputStyle}>
              <option value="">-- Aucune --</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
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
          <p style={{ color:'var(--text-secondary)', marginBottom:'20px' }}>Êtes-vous sûr de vouloir supprimer cet utilisateur ?</p>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
            <button onClick={() => setConfirmDelete(null)} style={{ padding:'10px 20px', border:'1px solid var(--border)', borderRadius:'8px', background:'none', cursor:'pointer', color:'var(--text-primary)' }}>Annuler</button>
            <button onClick={() => { deleteUser(confirmDelete); setConfirmDelete(null); }} style={{ padding:'10px 20px', background:'#e74c3c', color:'#fff', border:'none', borderRadius:'8px', fontWeight:600, cursor:'pointer' }}>Supprimer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}