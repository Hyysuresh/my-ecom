'use client';

interface CardPreviewProps {
  cardNumber: string;
  cardName: string;
  cardExpiry: string;
  cardCvv: string;
}

export default function CardPreview({
  cardNumber,
  cardName,
  cardExpiry,
  cardCvv
}: CardPreviewProps) {
  return (
    <div 
      style={{
        aspectRatio: '1.58/1',
        borderRadius: '12px',
        color: '#fff',
        padding: '20px',
        background: 'linear-gradient(135deg, #c0254a 0%, #3f000b 100%)',
        boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
        position: 'relative',
        overflow: 'hidden',
        maxWidth: '320px',
        margin: '0 auto'
      }}
    >
      <p style={{ fontSize: '9px', letterSpacing: '2px', color: '#ffffffb3', textTransform: 'uppercase' }}>
        Surmuk Privilege Card
      </p>
      <p style={{ fontFamily: 'monospace', fontSize: '16px', letterSpacing: '3px', margin: '24px 0 16px', color: '#FAF9F5' }}>
        {cardNumber || '•••• •••• •••• ••••'}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p style={{ fontSize: '8px', color: '#ffffff99', textTransform: 'uppercase' }}>Card Holder</p>
          <p style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
            {cardName || 'Your Name'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div>
            <p style={{ fontSize: '8px', color: '#ffffff99', textTransform: 'uppercase' }}>Expiry</p>
            <p style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: 600 }}>
              {cardExpiry || 'MM/YY'}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '8px', color: '#ffffff99', textTransform: 'uppercase' }}>CVV</p>
            <p style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: 600 }}>
              {cardCvv ? '•••' : '•••'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
