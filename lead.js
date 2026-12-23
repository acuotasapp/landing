/* Formularios de contacto (compradores y comercios): arman el mensaje y abren WhatsApp.
   Número con código de país, solo dígitos. Ej.: 50761234567. Vacío = los formularios no envían nada. */
const WHATSAPP = '';

document.querySelectorAll('form[data-lead]').forEach(form => {
  const msg = form.querySelector('.sol__msg');
  const campos = [...form.querySelectorAll('input, select')];
  form.addEventListener('submit', e => {
    e.preventDefault();
    const malos = campos.filter(c => {
      const ok = c.checkValidity(), er = document.getElementById(c.id + '-e');
      c.setAttribute('aria-invalid', String(!ok));
      if (er) er.hidden = ok;
      return !ok;
    });
    msg.hidden = false;
    msg.dataset.t = 'err';
    if (malos.length) { msg.textContent = 'Revisa los campos marcados.'; malos[0].focus(); return; }
    if (!WHATSAPP) { msg.textContent = 'Todavía no podemos recibir tus datos por aquí. Inténtalo más tarde.'; return; }
    const lineas = campos.filter(c => c.value.trim()).map(c => c.labels[0].textContent + ': ' + (c.selectedOptions ? c.selectedOptions[0].text : c.value.trim()));
    const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent([form.dataset.lead, ...lineas].join('\n'));
    window.open(url, '_blank', 'noopener');
    delete msg.dataset.t;
    form.classList.add('is-sent');
    msg.innerHTML = 'Abrimos WhatsApp con tus datos listos. Solo toca enviar. <a target="_blank" rel="noopener">¿No se abrió? Ábrelo aquí</a>';
    msg.querySelector('a').href = url;
  });
});

/* Un enlace con data-tipo deja escogido ese tipo en el formulario. */
document.querySelectorAll('a[data-tipo]').forEach(a => a.addEventListener('click', () => { document.getElementById('s-tipo').value = a.dataset.tipo; }));
