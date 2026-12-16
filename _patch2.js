const fs=require('fs');
const p='C:/Users/Braulio Amaro/antioquia-sistema/js/app.js';
let s=fs.readFileSync(p,'utf8');
function rep(old, neu, label){ if(!s.includes(old)){ console.log('MISS:'+label); return; } s=s.replace(old,neu); console.log('OK:'+label); }

rep(`  function openMaestroForm(id) {
    const m = id ? getUser(id) : null;
    openGenericForm({
      title: m ? 'Editar maestro' : 'Nuevo maestro',
      sub: 'Registra los datos del maestro. Podrás asignarle materias después.',
      submitLabel: m ? 'Guardar cambios' : 'Crear maestro',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: m?.nombre || '', required: true },
        { name: 'matricula', label: 'ID de maestro', value: m?.matricula || '', required: true, placeholder: 'Ej. M-2026-03' },
        { name: 'email', label: 'Correo institucional', value: m?.email || '', type: 'email', required: true },
        { name: 'password', label: 'Contraseña', value: m?.password || '', type: 'text', required: true },
        { name: 'especialidad', label: 'Especialidad', value: m?.especialidad || '', required: true },
        { name: 'telefono', label: 'Teléfono', value: m?.telefono || '' },
        { name: 'direccion', label: 'Dirección', value: m?.direccion || '', full: true },
      ],
      onSubmit: (data) => {
        if (!data.nombre || !data.email || !data.password) { showToast('Faltan datos', 'Completa los campos obligatorios.', 'error'); return false; }
        if (m) Object.assign(m, { ...data, role: 'maestro', activo: true });
        else DB.users.push({ id: uid('u'), role: 'maestro', activo: true, ...data });
        saveDB();
        showToast('Maestro guardado', 'La información del maestro se guardó correctamente.', 'success');
        renderMaestros();
        renderDashboard();
        return true;
      }
    });
  }

  function deleteMaestro(id) {
    const m = getUser(id);
    if (!m) return;
    if (!confirmAction(\`¿Eliminar al maestro "\${m.nombre}"? Las materias asignadas quedarán sin maestro.\`)) return;
    DB.users = DB.users.filter(u => u.id !== id);
    DB.materias.forEach(mat => { if (mat.maestroId === id) mat.maestroId = ''; });
    saveDB();
    showToast('Maestro eliminado', 'El maestro fue eliminado.', 'success');
    renderMaestros();
    renderMaterias();
    renderDashboard();
  }`,
`  function openMaestroForm(id) {
    const m = id ? getUser(id) : null;
    openGenericForm({
      title: m ? 'Editar maestro' : 'Nuevo maestro',
      sub: 'Registra los datos del maestro. Podrás asignarle materias después.',
      submitLabel: m ? 'Guardar cambios' : 'Crear maestro',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: m?.nombre || '', required: true },
        { name: 'matricula', label: 'ID de maestro', value: m?.matricula || '', required: true, placeholder: 'Ej. M-2026-03' },
        { name: 'email', label: 'Correo institucional', value: m?.email || '', type: 'email', required: true },
        { name: 'password', label: m ? 'Nueva contraseña (opcional)' : 'Contraseña', value: '', type: 'text', required: !m, hint: m ? 'Déjala en blanco para no cambiarla.' : 'El maestro usará esta contraseña para entrar.' },
        { name: 'especialidad', label: 'Especialidad', value: m?.especialidad || '', required: true },
        { name: 'telefono', label: 'Teléfono', value: m?.telefono || '' },
        { name: 'direccion', label: 'Dirección', value: m?.direccion || '', full: true },
      ],
      onSubmit: async (data) => {
        if (!data.nombre || !data.email || (!m && !data.password)) { showToast('Faltan datos', 'Completa los campos obligatorios.', 'error'); return false; }
        if (SERVER_MODE) {
          await api('save_user', { id: m ? m.id : null, role:'maestro', nombre:data.nombre, matricula:data.matricula, email:data.email, password:data.password, especialidad:data.especialidad, telefono:data.telefono, direccion:data.direccion, activo:true }, 'POST');
          await loadServerBootstrap();
        } else {
          if (m) { const patch={...data, role:'maestro', activo:true}; if(!data.password) delete patch.password; Object.assign(m, patch); }
          else DB.users.push({ id: uid('u'), role: 'maestro', activo: true, ...data });
          saveDB();
        }
        showToast('Maestro guardado', 'La información del maestro se guardó correctamente.', 'success');
        renderMaestros(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteMaestro(id) {
    const m = getUser(id);
    if (!m) return;
    if (!confirmAction(\`¿Eliminar al maestro "\${m.nombre}"? Las materias asignadas quedarán sin maestro.\`)) return;
    if (SERVER_MODE) {
      await api('delete_user', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.users = DB.users.filter(u => u.id !== id);
      DB.materias.forEach(mat => { if (mat.maestroId === id) mat.maestroId = ''; });
      saveDB();
    }
    showToast('Maestro eliminado', 'El maestro fue eliminado.', 'success');
    renderMaestros(); renderMaterias(); renderDashboard();
  }`, 'maestro');

rep(`  function openMateriaForm(id) {
    const m = id ? getMateria(id) : null;
    const maestroOptions = [{ value: '', label: 'Sin asignar' }, ...getMaestros().map(x => ({ value: x.id, label: x.nombre }))];
    openGenericForm({
      title: m ? 'Editar materia' : 'Nueva materia',
      sub: 'Define la materia y asígnala a un maestro y semestre.',
      submitLabel: m ? 'Guardar cambios' : 'Crear materia',
      fields: [
        { name: 'clave', label: 'Clave', value: m?.clave || '', required: true, placeholder: 'Ej. BIB-301' },
        { name: 'nombre', label: 'Nombre de la materia', value: m?.nombre || '', required: true, full: true },
        { name: 'semestre', label: 'Semestre', value: m?.semestre || 1, type: 'number', required: true },
        { name: 'creditos', label: 'Créditos', value: m?.creditos || 3, type: 'number', required: true },
        { name: 'maestroId', label: 'Maestro asignado', value: m?.maestroId || '', type: 'select', options: maestroOptions, full: true },
      ],
      onSubmit: (data) => {
        if (!data.clave || !data.nombre) { showToast('Faltan datos', 'Clave y nombre son obligatorios.', 'error'); return false; }
        const payload = { ...data, semestre: Number(data.semestre), creditos: Number(data.creditos) };
        if (m) Object.assign(m, payload);
        else DB.materias.push({ id: uid('m'), ...payload });
        saveDB();
        showToast('Materia guardada', 'La materia se guardó correctamente.', 'success');
        renderMaterias();
        renderDashboard();
        return true;
      }
    });
  }

  function deleteMateria(id) {
    const m = getMateria(id);
    if (!m) return;
    if (!confirmAction(\`¿Eliminar la materia "\${m.nombre}"? También se eliminarán horarios y calificaciones asociadas.\`)) return;
    DB.materias = DB.materias.filter(x => x.id !== id);
    DB.horarios = DB.horarios.filter(h => h.materiaId !== id);
    DB.calificaciones = DB.calificaciones.filter(g => g.materiaId !== id);
    delete DB.rubricas[id];
    saveDB();
    showToast('Materia eliminada', 'La materia fue eliminada.', 'success');
    renderMaterias();
    renderHorarios();
    renderDashboard();
  }`,
`  function openMateriaForm(id) {
    const m = id ? getMateria(id) : null;
    const maestroOptions = [{ value: '', label: 'Sin asignar' }, ...getMaestros().map(x => ({ value: x.id, label: x.nombre }))];
    openGenericForm({
      title: m ? 'Editar materia' : 'Nueva materia',
      sub: 'Define la materia y asígnala a un maestro y semestre.',
      submitLabel: m ? 'Guardar cambios' : 'Crear materia',
      fields: [
        { name: 'clave', label: 'Clave', value: m?.clave || '', required: true, placeholder: 'Ej. BIB-301' },
        { name: 'nombre', label: 'Nombre de la materia', value: m?.nombre || '', required: true, full: true },
        { name: 'semestre', label: 'Semestre', value: m?.semestre || 1, type: 'number', required: true },
        { name: 'creditos', label: 'Créditos', value: m?.creditos || 3, type: 'number', required: true },
        { name: 'maestroId', label: 'Maestro asignado', value: m?.maestroId || '', type: 'select', options: maestroOptions, full: true },
      ],
      onSubmit: async (data) => {
        if (!data.clave || !data.nombre) { showToast('Faltan datos', 'Clave y nombre son obligatorios.', 'error'); return false; }
        const payload = { clave:data.clave, nombre:data.nombre, semestre: Number(data.semestre), creditos: Number(data.creditos), maestroId: data.maestroId === '' ? null : Number(data.maestroId) };
        if (SERVER_MODE) {
          await api('save_materia', { id: m ? m.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (m) Object.assign(m, payload);
          else DB.materias.push({ id: uid('m'), ...payload });
          saveDB();
        }
        showToast('Materia guardada', 'La materia se guardó correctamente.', 'success');
        renderMaterias(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteMateria(id) {
    const m = getMateria(id);
    if (!m) return;
    if (!confirmAction(\`¿Eliminar la materia "\${m.nombre}"? También se eliminarán horarios y calificaciones asociadas.\`)) return;
    if (SERVER_MODE) {
      await api('delete_materia', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.materias = DB.materias.filter(x => x.id !== id);
      DB.horarios = DB.horarios.filter(h => h.materiaId !== id);
      DB.calificaciones = DB.calificaciones.filter(g => g.materiaId !== id);
      delete DB.rubricas[id];
      saveDB();
    }
    showToast('Materia eliminada', 'La materia fue eliminada.', 'success');
    renderMaterias(); renderHorarios(); renderDashboard();
  }`, 'materia');

fs.writeFileSync(p,s,'utf8');
console.log('saved');
