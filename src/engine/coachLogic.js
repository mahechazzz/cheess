/**
 * Lógica reactiva de los 4 entrenadores de IA en español.
 * Devuelve { mood, message } según la clasificación de la jugada y el contexto de la partida.
 */

const MESSAGES = {
  brilliant: [
    '¡Brillante! Sacrificio magistral. ¡El queso real te aplaude!',
    '¡Jugada de genio! Encontraste un golpe táctico espectacular.',
    '¡Guau! Eso fue puro instinto de Gran Maestro.',
  ],
  great: [
    '¡Excelente jugada! Mantienes toda la presión sobre tu rival.',
    'Muy precisa. Estás dominando el tablero con claridad.',
    '¡Gran decisión! Tu posición mejora notablemente.',
  ],
  best: [
    '¡La mejor jugada! Exactamente lo que yo recomendaría.',
    'Perfecto. Sigue calculando con esa calma.',
    '¡Impecable! Ese movimiento maximiza tus piezas.',
  ],
  good: [
    'Buena jugada. Mantienes una posición sólida.',
    'Correcto. Sigue desarrollando tus piezas con armonía.',
    'Bien hecho. Paso a paso se gana la partida.',
  ],
  book: [
    'Jugada teórica de libro. ¡Buen conocimiento de apertura!',
    'Clásico y seguro. Esta apertura ha sido jugada por campeones.',
    'Teoría sólida. Ahora prepárate para el medio juego.',
  ],
  inaccuracy: [
    'Pequeña imprecisión. Revisa si había una casilla más activa.',
    'No está mal, pero había una continuación un poco más fuerte.',
    'Cuidado: estás cediendo un poquito de iniciativa.',
  ],
  mistake: [
    '¡Ups! Ese movimiento permite contrajuego. Mira las amenazas rivales.',
    'Error táctico. Antes de mover, comprueba jaques y capturas.',
    'Momento crítico: se escapó una pieza o una casilla clave.',
  ],
  blunder: [
    '¡Ay, no! Grave error. Esa jugada cambia la ventaja de golpe.',
    '¡Alerta de queso! Verifica qué pieza quedó indefensa.',
    'Tranquilo, de los errores se aprende. ¡Busca una buena defensa!',
  ],
  start: [
    '¡Hola! Concéntrate en controlar el centro y enrocar pronto.',
    '¡Listos para jugar! Recuerda: desarrolla caballos y alfiles primero.',
    '¡Éxitos en esta partida! Tómate tu tiempo en cada decisión.',
  ],
  win: [
    '¡Victoria merecida! Jugaste con gran determinación.',
    '¡Jaque mate o triunfo total! Vamos a revisar tus mejores jugadas.',
  ],
  loss: [
    'Buena lucha. Abre el Modo Revisión para descubrir cómo mejorar.',
    'Cada derrota es una lección. ¡La revancha será tuya!',
  ],
  draw: [
    'Tablas muy disputadas. ¡Buen equilibrio de ambos lados!',
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getCoachReaction({ badgeKey, isGameOver, result, isPlayerMove, isCheck, moveNumber }) {
  if (isGameOver) {
    if (result === 'win') return { mood: 'happy', message: pick(MESSAGES.win) };
    if (result === 'loss') return { mood: 'worried', message: pick(MESSAGES.loss) };
    return { mood: 'thinking', message: pick(MESSAGES.draw) };
  }

  if (!moveNumber || moveNumber === 0) {
    return { mood: 'happy', message: pick(MESSAGES.start) };
  }

  if (!isPlayerMove) {
    if (isCheck) {
      return { mood: 'surprised', message: '¡Cuidado, estás en jaque! Protege a tu rey de inmediato.' };
    }
    return { mood: 'thinking', message: 'Tu rival respondió. Observa qué casilla o pieza ataca ahora.' };
  }

  switch (badgeKey) {
    case 'brilliant':
      return { mood: 'surprised', message: pick(MESSAGES.brilliant) };
    case 'great':
    case 'best':
      return { mood: 'happy', message: pick(MESSAGES[badgeKey]) };
    case 'good':
    case 'book':
      return { mood: 'happy', message: pick(MESSAGES[badgeKey]) };
    case 'inaccuracy':
      return { mood: 'thinking', message: pick(MESSAGES.inaccuracy) };
    case 'mistake':
      return { mood: 'worried', message: pick(MESSAGES.mistake) };
    case 'blunder':
      return { mood: 'surprised', message: pick(MESSAGES.blunder) };
    default:
      return { mood: 'thinking', message: pick(MESSAGES.good) };
  }
}
