import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Send, 
  Mail, 
  CheckCircle2, 
  ExternalLink, 
  Loader2, 
  AlertCircle,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Zap,
  Check
} from 'lucide-react';

export default function EmailPreviewModal() {
  const { 
    previewEmailProject, 
    setPreviewEmailProject, 
    openClientPortal, 
    sendActualReminder,
    currentFreelancer
  } = useApp();

  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [showNoteField, setShowNoteField] = useState(false);
  const [emailStyle, setEmailStyle] = useState('personal'); // 'personal' | 'card'

  useEffect(() => {
    if (previewEmailProject) {
      const cleanTitle = previewEmailProject.title.replace(/[„“"']/g, '').trim();
      const fName = previewEmailProject.freelancerName || currentFreelancer?.nick || 'Freelancer';
      setCustomSubject(`${fName}: ${cleanTitle} – pending project assets`);
      setCustomMessage('');
      setShowNoteField(false);
      setSendSuccess(false);
      setErrorMessage('');
      setEmailStyle('personal');
    }
  }, [previewEmailProject]);

  // Close modal on Escape key press (WCAG 2.1.2)
  useEffect(() => {
    if (!previewEmailProject) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewEmailProject]);

  if (!previewEmailProject) return null;

  const missingItems = previewEmailProject.items.filter((i) => !i.isCompleted);
  const clientEmail = previewEmailProject.clientEmail;
  const freelancerName = previewEmailProject.freelancerName || currentFreelancer?.nick || 'Freelancer';
  const slug = previewEmailProject.slug || '';
  const currentOrigin = typeof window !== 'undefined' && !window.location.origin.includes('localhost') && !window.location.origin.includes('127.0.0.1')
    ? window.location.origin
    : 'https://usedropbrief.xyz';
  const targetPortalUrl = `${currentOrigin}/?p=${slug}`;

  const handleSendReminder = async () => {
    setIsSending(true);
    setErrorMessage('');
    setSendSuccess(false);

    try {
      await sendActualReminder(previewEmailProject.id, {
        customMessage,
        customSubject,
        emailStyle
      });
      setSendSuccess(true);
    } catch (err) {
      console.error('Failed to send reminder:', err);
      setErrorMessage(err.message || 'Failed to send email reminder.');
    } finally {
      setIsSending(false);
    }
  };

  const cycleSubject = () => {
    const cleanTitle = previewEmailProject.title.replace(/[„“"']/g, '').trim();
    const presets = [
      `${freelancerName}: ${cleanTitle} – pending project assets`,
      `Assets required for: ${cleanTitle}`,
      `Checklist update for project ${cleanTitle}`,
      `Quick brief follow-up – ${cleanTitle} (${freelancerName})`
    ];
    const currentIndex = presets.indexOf(customSubject);
    const nextIndex = (currentIndex + 1) % presets.length;
    setCustomSubject(presets[nextIndex]);
  };

  const handleClose = () => {
    setPreviewEmailProject(null);
    setSendSuccess(false);
    setErrorMessage('');
  };

  return (
    <div 
      className="modal-overlay email-preview-overlay"
      style={{ zIndex: 110 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div 
        className="auth-modal-card animate-fade-in email-preview-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-preview-modal-title"
        style={{
          width: '100%',
          maxWidth: '700px',
          maxHeight: '94dvh',
          display: 'flex',
          flexDirection: 'column',
          background: '#ffffff',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 25px 70px rgba(15, 23, 42, 0.2)',
          overflow: 'hidden'
        }}
      >
        {/* Modal Header */}
        <div className="email-preview-pad" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          padding: '18px 24px',
          borderBottom: '1px solid var(--border-hairline)',
          background: 'var(--bg-base)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 0 15px rgba(56, 189, 248, 0.4)'
            }}>
              <Zap size={18} color="#ffffff" aria-hidden="true" />
            </div>
            <div>
              <h2 id="email-preview-modal-title" style={{ fontSize: '1rem', color: 'var(--text-primary)', margin: 0, fontWeight: 700 }}>
                Send Reminder
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Direct notification &bull; High inbox deliverability
              </span>
            </div>
          </div>

          <button 
            id="btn-close-email-modal"
            onClick={handleClose}
            aria-label="Close reminder modal"
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: 'var(--radius-full)', padding: '6px' }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Resend Guarantee Banner */}
        <div style={{
          padding: '12px 24px',
          background: 'rgba(56, 189, 248, 0.08)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem', color: '#7dd3fc' }}>
            <ShieldCheck size={16} color="#38bdf8" />
            <span><strong>Verified Delivery:</strong> Automated email sent directly to client inbox</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Style:</span>
            <button
              type="button"
              onClick={() => setEmailStyle('personal')}
              className={`btn btn-sm btn-pill ${emailStyle === 'personal' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.75rem', padding: '3px 10px', height: 'auto' }}
            >
              ✉️ Personal
            </button>
            <button
              type="button"
              onClick={() => setEmailStyle('card')}
              className={`btn btn-sm btn-pill ${emailStyle === 'card' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.75rem', padding: '3px 10px', height: 'auto' }}
            >
              🎨 Card
            </button>
          </div>
        </div>

        {/* Email Controls */}
        <div style={{ 
          padding: '14px 24px', 
          borderBottom: '1px solid var(--border-subtle)', 
          fontSize: '0.825rem', 
          color: 'var(--text-muted)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div>
              <strong>Sender:</strong> DropBrief Notifications
            </div>
            <div style={{ wordBreak: 'break-word' }}>
              <strong>Recipient:</strong> {previewEmailProject.clientName} &lt;<span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{clientEmail}</span>&gt;
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <strong>Subject Line:</strong>
              </label>
              <button
                type="button"
                onClick={cycleSubject}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-primary)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Sparkles size={11} /> Change phrasing
              </button>
            </div>
            <input 
              type="text"
              className="input"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              style={{ fontSize: '0.85rem', padding: '6px 12px' }}
            />
          </div>

          <div>
            {!showNoteField ? (
              <button 
                type="button"
                onClick={() => setShowNoteField(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-primary)',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <MessageSquare size={13} /> + Add personal note to email
              </button>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>
                  Personal note for client:
                </label>
                <textarea
                  className="textarea"
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="e.g. Hi Peter, I reviewed the brief and we just need a few remaining items..."
                  style={{ fontSize: '0.825rem', resize: 'vertical' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Email Rendered Preview (Scrollable) */}
        <div style={{ 
          padding: '18px 24px', 
          overflowY: 'auto', 
          flex: 1, 
          background: 'var(--bg-base)' 
        }}>
          
          {emailStyle === 'personal' ? (
            /* Direct Conversational Email Style */
            <div style={{ 
              background: '#ffffff', 
              color: '#1e293b', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid #e2e8f0',
              padding: '24px 26px',
              fontSize: '0.88rem',
              lineHeight: 1.6,
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
            }}>
              <p style={{ margin: '0 0 12px 0' }}>
                Hi {previewEmailProject.clientName},
              </p>

              <p style={{ margin: '0 0 12px 0' }}>
                I am reaching out regarding project <strong>{previewEmailProject.title}</strong>. To keep our timeline moving forward smoothly, we need the following deliverables from you:
              </p>

              {customMessage.trim() && (
                <div style={{
                  margin: '12px 0 14px 0',
                  padding: '10px 14px',
                  background: '#f8fafc',
                  borderLeft: '3px solid #2563eb',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase' }}>
                    Note from {freelancerName}:
                  </div>
                  {customMessage}
                </div>
              )}

              <ul style={{ margin: '0 0 14px 0', paddingLeft: '20px' }}>
                {missingItems.map((item) => (
                  <li key={item.id} style={{ marginBottom: '5px', fontSize: '0.85rem' }}>
                    <strong>{item.title}</strong>
                    {item.description ? <span style={{ color: '#475569' }}> &ndash; {item.description}</span> : ''}
                  </li>
                ))}
              </ul>

              {previewEmailProject.deadline && (
                <p style={{ margin: '0 0 14px 0', fontSize: '0.85rem', color: '#475569' }}>
                  Target deadline: <strong>{previewEmailProject.deadline}</strong>
                </p>
              )}

              <p style={{ margin: '14px 0', fontSize: '0.88rem' }}>
                You can easily upload these files directly via your secure project link:<br />
                <a href={targetPortalUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'underline', fontWeight: 600, wordBreak: 'break-all' }}>
                  {targetPortalUrl}
                </a>
              </p>

              <p style={{ margin: '0 0 14px 0', fontSize: '0.85rem' }}>
                If you have any questions about any of the items, feel free to reply directly to this email.
              </p>

              <p style={{ margin: '18px 0 0 0', fontSize: '0.88rem' }}>
                Best regards,<br />
                <strong>{freelancerName}</strong>
              </p>

              <div style={{ marginTop: '24px', paddingTop: '10px', borderTop: '1px solid #f1f5f9', fontSize: '0.75rem', color: '#94a3b8' }}>
                Delivered via DropBrief &bull; Secure Client Portal
              </div>
            </div>
          ) : (
            /* Card Style */
            <div style={{ 
              background: '#ffffff', 
              color: '#1e293b', 
              borderRadius: 'var(--radius-lg)',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
              overflow: 'hidden'
            }}>
              <div style={{ 
                padding: '18px 24px', 
                borderBottom: '1px solid #f1f5f9',
                background: '#ffffff'
              }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  {freelancerName}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Project: <strong>{previewEmailProject.title}</strong>
                </div>
              </div>

              <div style={{ padding: '22px 24px' }}>
                <p style={{ fontSize: '0.9rem', color: '#1e293b', margin: '0 0 12px 0' }}>
                  Hi {previewEmailProject.clientName},
                </p>
                <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.5, margin: '0 0 16px 0' }}>
                  to keep work on <strong>{previewEmailProject.title}</strong> on schedule, we need to collect the following items:
                </p>

                {customMessage.trim() && (
                  <div style={{
                    margin: '0 0 16px 0',
                    padding: '10px 14px',
                    background: '#f8fafc',
                    borderLeft: '3px solid #4f46e5',
                    fontSize: '0.85rem'
                  }}>
                    {customMessage}
                  </div>
                )}

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '18px' }}>
                  {missingItems.map((item, idx) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#334155', marginBottom: idx !== missingItems.length - 1 ? '8px' : '0' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4f46e5', flexShrink: 0 }}></div>
                      <span><strong>{item.title}</strong>{item.description ? ` (${item.description})` : ''}</span>
                    </div>
                  ))}
                </div>

                <div style={{ margin: '18px 0 12px' }}>
                  <div style={{ display: 'inline-block', background: '#4f46e5', color: '#ffffff', fontWeight: 700, fontSize: '0.9rem', padding: '10px 24px', borderRadius: 'var(--radius-md)' }}>
                    Upload Project Assets
                  </div>
                </div>

                <div style={{ fontSize: '0.78rem', color: '#64748b', wordBreak: 'break-all', marginTop: '12px' }}>
                  Direct link: <span style={{ color: '#4f46e5', textDecoration: 'underline' }}>{targetPortalUrl}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', background: '#f8fafc', padding: '12px 24px', fontSize: '0.75rem', color: '#94a3b8' }}>
                Sender: {freelancerName} &bull; via DropBrief
              </div>
            </div>
          )}

          {/* Feedback messages */}
          {sendSuccess && (
            <div style={{
              marginTop: '16px',
              padding: '14px 18px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid var(--success-border)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '0.9rem'
            }}>
              <CheckCircle2 size={20} />
              <div>
                <strong>Email successfully sent!</strong> Reminder sent to <u>{clientEmail}</u>.
              </div>
            </div>
          )}

          {errorMessage && (
            <div style={{
              marginTop: '16px',
              padding: '14px 18px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid var(--danger-border)',
              color: '#f87171',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              fontSize: '0.88rem'
            }}>
              <AlertCircle size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <strong>Sending failed:</strong> {errorMessage}
              </div>
            </div>
          )}

        </div>

        {/* Modal Action Footer */}
        <div className="email-preview-footer" style={{ 
          padding: '16px 24px', 
          borderTop: '1px solid var(--border-hairline)', 
          background: 'var(--bg-base)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <button 
            type="button"
            onClick={handleClose} 
            className="btn btn-secondary btn-sm btn-pill"
          >
            {sendSuccess ? 'Done, close' : 'Close'}
          </button>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                handleClose();
                openClientPortal(previewEmailProject.slug);
              }}
              className="btn btn-secondary btn-sm btn-pill"
              title="Open portal as viewed by client"
            >
              <ExternalLink size={14} />
              Open Portal
            </button>

            <button
              id="btn-send-resend-reminder"
              type="button"
              onClick={handleSendReminder}
              disabled={isSending || sendSuccess}
              className="btn btn-primary btn-sm btn-pill"
              style={{
                boxShadow: sendSuccess ? 'none' : 'var(--accent-glow)',
                background: sendSuccess ? 'var(--success)' : undefined
              }}
            >
              {isSending ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Sending Reminder...
                </>
              ) : sendSuccess ? (
                <>
                  <Check size={15} />
                  Sent!
                </>
              ) : (
                <>
                  <Send size={15} />
                  Send Reminder
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
