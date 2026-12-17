// Página de contacto: por ahora solo valida; más adelante se conectará a un servicio de envío.
import './layout.js';

const form = document.getElementById('contact-form');
const mensaje = document.getElementById('form-msg');
form.addEventListener('submit', evento => {
  evento.preventDefault();
  let valido = true;
  form.querySelectorAll('input, textarea').forEach(campo => {
    const vacio = campo.value.trim() === '';
    const correoMal = campo.type === 'email' && !/^\S+@\S+\.\S+$/.test(campo.value);
    campo.classList.toggle('invalid', vacio || correoMal);
    campo.setAttribute('aria-invalid', vacio || correoMal);
    if (vacio || correoMal) valido = false;
  });
  mensaje.textContent = valido ? '¡Gracias! Te responderemos pronto. (Demostración: el mensaje no se envía a ningún sitio.)' : 'Revisa los campos marcados en rojo.';
  mensaje.className = 'form__msg ' + (valido ? 'ok' : 'error');
  if (valido) form.reset();
});
