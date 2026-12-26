// Compra manual de VEXA Pro: sin pasarela automática. El cliente pide la
// compra por correo, se le confirma cómo pagar y, tras confirmar el pago,
// recibe su clave personal por correo. Nada se cobra dentro de la app.

export const PRECIO_VEXA_PRO = '14,99 €';

const CORREO_COMPRA = 'afajardoes99@gmail.com';

const ASUNTO = 'Quiero comprar VEXA Pro';

const CUERPO = [
  'Hola,',
  '',
  'Quiero comprar VEXA Pro (14,99 €, pago único de por vida).',
  '',
  'Mi nombre:',
  'Correo donde quiero recibir mi clave:',
  '',
  'Decidme cómo hago el pago. Gracias.',
].join('\n');

export const ENLACE_CORREO_COMPRA = `mailto:${CORREO_COMPRA}?subject=${encodeURIComponent(
  ASUNTO
)}&body=${encodeURIComponent(CUERPO)}`;

export default function ComprarVexaPro({ compacto = false }: { compacto?: boolean }) {
  return (
    <div
      style={{
        border: '2px solid var(--azul)',
        background: '#f2f7ff',
        borderRadius: 14,
        padding: compacto ? '12px 14px' : '14px 16px',
        margin: '12px 0',
        color: 'var(--texto, #1c2733)',
      }}
    >
      <div style={{ fontSize: compacto ? 17 : 19, fontWeight: 800 }}>
        Comprar VEXA Pro — {PRECIO_VEXA_PRO} de por vida
      </div>
      <p style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.45 }}>
        Pago único, sin suscripción. Tu clave es personal y sirve para un solo
        dispositivo. Toca el botón y se abrirá un correo ya escrito: solo
        tienes que poner tu nombre y el correo donde quieres recibir la clave.
        Te confirmaremos cómo pagar y, tras confirmar el pago, recibirás tu
        clave por correo con los pasos de activación.
      </p>
      <a
        className="btn"
        href={ENLACE_CORREO_COMPRA}
        style={{
          minHeight: 58,
          height: 'auto',
          fontSize: 18,
          fontWeight: 800,
          textDecoration: 'none',
          boxSizing: 'border-box',
          padding: '12px 16px',
          textAlign: 'center',
        }}
      >
        ✉️ Quiero comprar VEXA Pro
      </a>
      <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.4 }}>
        ¿Ya tienes tu clave? Actívala en <b>Ajustes → 🔑 Activar VEXA Pro</b>.
      </p>
    </div>
  );
}
