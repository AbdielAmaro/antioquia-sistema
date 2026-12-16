const fs=require('fs');
const p='C:/Users/Braulio Amaro/antioquia-sistema/js/app.js';
let s=fs.readFileSync(p,'utf8');
function rep(old, neu, label){ if(!s.includes(old)){ console.log('MISS:'+label); return; } s=s.replace(old,neu); console.log('OK:'+label); }

rep(`  function openHorarioForm(id) {
    const h = id ? DB.horarios.find(x => x.id === id) : null;
    const materiaOptions = DB.materias
      .slice().sort((a,b)=>a.semestre-b.semestre || a.nombre.localeCompare(b.nombre))
      .map(m => ({ value: m.id, label: \`\${m.clave} - \${m.nombre} (\${semestreLabel(m.semestre)})\` }));
    const dayOptions = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => ({ value: d, label: d }));
    openGenericForm({
      title: h ? 'Editar horario' : 'Nuevo horario',
      sub: 'Asigna día, hora y aula a una materia.',
      submitLabel: h ? 'Guardar cambios' : 'Agregar horario',
      fields: [
        { name: 'materiaId', label: 'Materia', value: h?.materiaId || (materiaOptions[0]?.value || ''), type: 'select', options: materiaOptions, full: true },
        { name: 'dia', label: 'Día', value: h?.dia || 'Lunes', type: 'select', options: dayOptions },
        { name: 'aula', label: 'Aula', value: h?.aula || '', required: true, placeholder: 'Ej. Aula 1' },
        { name: 'horaInicio', label: 'Hora inicio', value: h?.horaInicio || '08:00', type: 'time', required: true },
        { name: 'horaFin', label: 'Hora fin', value: h?.horaFin || '10:00', type: 'time', required: true },
        { name: 'semestre', label: 'Semestre', value: h?.semestre || 1, type: 'number', required: true, hint: 'Debe coincidir con el semestre de la materia.' },
      ],
      onSubmit: (data) => {
        if (!data.materiaId || !data.dia || !data.horaInicio || !data.horaFin) { showToast('Faltan datos', 'Completa todos los campos.', 'error'); return false; }
        if (data.horaInicio >= data.horaFin) { showToast('Horario inválido', 'La hora de inicio debe ser menor a la hora de fin.', 'error'); return false; }
        const payload = { ...data, semestre: Number(data.semestre) };
        if (h) Object.assign(h, payload);
        else DB.horarios.push({ id: uid('h'), ...payload });
        saveDB();
        showToast('Horario guardado', 'El horario se guardó correctamente.', 'success');
        renderHorarios();
        renderDashboard();
        return true;
      }
    });
  }

  function deleteHorario(id) {
    const h = DB.horarios.find(x => x.id === id);
    if (!h) return;
    if (!confirmAction('¿Eliminar este horario?')) return;
    DB.horarios = DB.horarios.filter(x => x.id !== id);
    saveDB();
    showToast('Horario eliminado', 'El horario fue eliminado.', 'success');
    renderHorarios();
  }`,
`  function openHorarioForm(id) {
    const h = id ? DB.horarios.find(x => x.id === id) : null;
    const materiaOptions = DB.materias
      .slice().sort((a,b)=>a.semestre-b.semestre || a.nombre.localeCompare(b.nombre))
      .map(m => ({ value: m.id, label: \`\${m.clave} - \${m.nombre} (\${semestreLabel(m.semestre)})\` }));
    const dayOptions = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => ({ value: d, label: d }));
    openGenericForm({
      title: h ? 'Editar horario' : 'Nuevo horario',
      sub: 'Asigna día, hora y aula a una materia.',
      submitLabel: h ? 'Guardar cambios' : 'Agregar horario',
      fields: [
        { name: 'materiaId', label: 'Materia', value: h?.materiaId || (materiaOptions[0]?.value || ''), type: 'select', options: materiaOptions, full: true },
        { name: 'dia', label: 'Día', value: h?.dia || 'Lunes', type: 'select', options: dayOptions },
        { name: 'aula', label: 'Aula', value: h?.aula || '', required: true, placeholder: 'Ej. Aula 1' },
        { name: 'horaInicio', label: 'Hora inicio', value: h?.horaInicio || '08:00', type: 'time', required: true },
        { name: 'horaFin', label: 'Hora fin', value: h?.horaFin || '10:00', type: 'time', required: true },
        { name: 'semestre', label: 'Semestre', value: h?.semestre || 1, type: 'number', required: true, hint: 'Debe coincidir con el semestre de la materia.' },
      ],
      onSubmit: async (data) => {
        if (!data.materiaId || !data.dia || !data.horaInicio || !data.horaFin) { showToast('Faltan datos', 'Completa todos los campos.', 'error'); return false; }
        if (data.horaInicio >= data.horaFin) { showToast('Horario inválido', 'La hora de inicio debe ser menor a la hora de fin.', 'error'); return false; }
        const payload = { materiaId: Number(data.materiaId), dia:data.dia, horaInicio:data.horaInicio, horaFin:data.horaFin, aula:data.aula, semestre: Number(data.semestre) };
        if (SERVER_MODE) {
          await api('save_horario', { id: h ? h.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (h) Object.assign(h, payload);
          else DB.horarios.push({ id: uid('h'), ...payload });
          saveDB();
        }
        showToast('Horario guardado', 'El horario se guardó correctamente.', 'success');
        renderHorarios(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteHorario(id) {
    const h = DB.horarios.find(x => x.id === id);
    if (!h) return;
    if (!confirmAction('¿Eliminar este horario?')) return;
    if (SERVER_MODE) {
      await api('delete_horario', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.horarios = DB.horarios.filter(x => x.id !== id);
      saveDB();
    }
    showToast('Horario eliminado', 'El horario fue eliminado.', 'success');
    renderHorarios();
  }`, 'horario');

rep(`  function openAnuncioForm(id) {
    const a = id ? DB.anuncios.find(x => x.id === id) : null;
    openGenericForm({
      title: a ? 'Editar anuncio' : 'Nuevo anuncio',
      sub: 'Publica avisos, fechas de inscripción, ofertas académicas y comunicados.',
      submitLabel: a ? 'Guardar cambios' : 'Publicar anuncio',
      fields: [
        { name: 'titulo', label: 'Título', value: a?.titulo || '', required: true, full: true },
        { name: 'tipo', label: 'Tipo', value: a?.tipo || 'aviso', type: 'select', options: [
          { value: 'inscripcion', label: 'Inscripción' },
          { value: 'fecha', label: 'Fecha importante' },
          { value: 'aviso', label: 'Aviso' },
          { value: 'evento', label: 'Evento' },
        ]},
        { name: 'fecha', label: 'Fecha', value: a?.fecha || todayISO(), type: 'date', required: true },
        { name: 'contenido', label: 'Contenido', value: a?.contenido || '', type: 'textarea', required: true, full: true },
        { name: 'publicado', label: 'Estado', value: (a?.publicado ?? true) ? '1' : '0', type: 'select', options: [{value:'1', label:'Publicado'}, {value:'0', label:'Borrador'}] },
      ],
      onSubmit: (data) => {
        if (!data.titulo || !data.contenido) { showToast('Faltan datos', 'Título y contenido son obligatorios.', 'error'); return false; }
        const payload = { ...data, publicado: data.publicado === '1' };
        if (a) Object.assign(a, payload);
        else DB.anuncios.push({ id: uid('a'), ...payload });
        saveDB();
        showToast('Anuncio guardado', 'El anuncio se guardó correctamente.', 'success');
        renderAnuncios();
        renderPublicAnnouncements();
        renderDashboard();
        return true;
      }
    });
  }

  function deleteAnuncio(id) {
    if (!confirmAction('¿Eliminar este anuncio?')) return;
    DB.anuncios = DB.anuncios.filter(a => a.id !== id);
    saveDB();
    showToast('Anuncio eliminado', 'El anuncio fue eliminado.', 'success');
    renderAnuncios();
    renderPublicAnnouncements();
  }

  function toggleAnuncio(id) {
    const a = DB.anuncios.find(x => x.id === id);
    if (!a) return;
    a.publicado = !a.publicado;
    saveDB();
    renderAnuncios();
    renderPublicAnnouncements();
  }`,
`  function openAnuncioForm(id) {
    const a = id ? DB.anuncios.find(x => x.id === id) : null;
    openGenericForm({
      title: a ? 'Editar anuncio' : 'Nuevo anuncio',
      sub: 'Publica avisos, fechas de inscripción, ofertas académicas y comunicados.',
      submitLabel: a ? 'Guardar cambios' : 'Publicar anuncio',
      fields: [
        { name: 'titulo', label: 'Título', value: a?.titulo || '', required: true, full: true },
        { name: 'tipo', label: 'Tipo', value: a?.tipo || 'aviso', type: 'select', options: [
          { value: 'inscripcion', label: 'Inscripción' },
          { value: 'fecha', label: 'Fecha importante' },
          { value: 'aviso', label: 'Aviso' },
          { value: 'evento', label: 'Evento' },
        ]},
        { name: 'fecha', label: 'Fecha', value: a?.fecha || todayISO(), type: 'date', required: true },
        { name: 'contenido', label: 'Contenido', value: a?.contenido || '', type: 'textarea', required: true, full: true },
        { name: 'publicado', label: 'Estado', value: (a?.publicado ?? true) ? '1' : '0', type: 'select', options: [{value:'1', label:'Publicado'}, {value:'0', label:'Borrador'}] },
      ],
      onSubmit: async (data) => {
        if (!data.titulo || !data.contenido) { showToast('Faltan datos', 'Título y contenido son obligatorios.', 'error'); return false; }
        const payload = { titulo:data.titulo, tipo:data.tipo, fecha:data.fecha, contenido:data.contenido, publicado: data.publicado === '1' };
        if (SERVER_MODE) {
          await api('save_anuncio', { id: a ? a.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (a) Object.assign(a, payload);
          else DB.anuncios.push({ id: uid('a'), ...payload });
          saveDB();
        }
        showToast('Anuncio guardado', 'El anuncio se guardó correctamente.', 'success');
        renderAnuncios(); renderPublicAnnouncements(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteAnuncio(id) {
    if (!confirmAction('¿Eliminar este anuncio?')) return;
    if (SERVER_MODE) {
      await api('delete_anuncio', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.anuncios = DB.anuncios.filter(a => a.id !== id);
      saveDB();
    }
    showToast('Anuncio eliminado', 'El anuncio fue eliminado.', 'success');
    renderAnuncios(); renderPublicAnnouncements();
  }

  async function toggleAnuncio(id) {
    if (SERVER_MODE) {
      await api('toggle_anuncio', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      const a = DB.anuncios.find(x => x.id === id);
      if (!a) return;
      a.publicado = !a.publicado;
      saveDB();
    }
    renderAnuncios(); renderPublicAnnouncements();
  }`, 'anuncio');

fs.writeFileSync(p,s,'utf8');
console.log('saved');
