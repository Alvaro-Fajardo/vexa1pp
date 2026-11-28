import { Registro, eur, fechaTxt, parse } from './store';

export function horaAlarmaRegistro(r: Registro): string {
  if (r.hora && /^\d{1,2}:\d{2}$/.test(r.hora.trim())) {
    const [h, m] = r.hora.trim().split(':');
    return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
  }
  return '09:00';
}

export function etiquetaAlarmaMovil(r: Registro): string {
  return `Activar alarma en mi móvil con fecha ${fechaTxt(r.fecha)} y hora ${horaAlarmaRegistro(r)}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatearFechaHoraICS(fechaIso: string, horaStr: string, sumarMinutos = 0): string {
  const { y, m, d } = parse(fechaIso);
  const [hh, mm] = horaStr.split(':').map(Number);
  const dt = new Date(y, m - 1, d, hh || 9, mm || 0, 0);
  if (sumarMinutos) {
    dt.setMinutes(dt.getMinutes() + sumarMinutos);
  }
  return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(
    dt.getHours()
  )}${pad2(dt.getMinutes())}00`;
}

function formatearUTC(d: Date): string {
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(
    d.getUTCDate()
  )}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
}

function escaparTextoICS(txt: string): string {
  return txt
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function generarContenidoICS(r: Registro): string {
  const hora = horaAlarmaRegistro(r);
  const dtStart = formatearFechaHoraICS(r.fecha, hora, 0);
  const dtEnd = formatearFechaHoraICS(r.fecha, hora, 30);
  const dtStamp = formatearUTC(new Date());

  const titulo = r.esCita
    ? r.concepto
    : `Vencimiento: ${r.concepto} (${eur(r.importe)})`;

  const detalles = [
    `Categoría: ${r.categoria}`,
    r.miembro ? `Asignado a: ${r.miembro}` : '',
    r.vehiculo ? `Vehículo: ${r.vehiculo}` : '',
    !r.esCita ? `Importe: ${eur(r.importe)}` : '',
    r.tipoSalud ? `Salud: ${r.tipoSalud}` : '',
    r.tipoIntervencion ? `Intervención: ${r.tipoIntervencion}` : '',
    r.taller ? `Taller / Proveedor: ${r.taller}` : '',
    r.observacionesSalud ? `Observaciones: ${r.observacionesSalud}` : '',
    r.nota ? `Nota: ${r.nota}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const lugar = r.taller || r.nota || '';

  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vexa//Agenda y Vencimientos//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${r.id}-${dtStart}@vexa.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escaparTextoICS(titulo)}`,
    `DESCRIPTION:${escaparTextoICS(detalles)}`,
    ...(lugar ? [`LOCATION:${escaparTextoICS(lugar)}`] : []),
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escaparTextoICS(`Mañana: ${titulo}`)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escaparTextoICS(`En 1 hora: ${titulo}`)}`,
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lineas.join('\r\n');
}

export function descargarAlarmaICS(r: Registro): void {
  const ics = generarContenidoICS(r);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const limpio = r.concepto
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñ]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vexa-${limpio || 'recordatorio'}-${r.fecha}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
