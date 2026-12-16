const fs=require('fs');
const p='C:/Users/Braulio Amaro/antioquia-sistema/js/app.js';
let s=fs.readFileSync(p,'utf8');

function rep(old, neu, label){
  if(!s.includes(old)) { console.log('MISS:'+label); return false; }
  s=s.replace(old,neu); console.log('OK:'+label); return true;
}

rep(`  function openAlumnoForm(id) {
    const a = id ? getUser(id) : null;
    openGenericForm({
      title: a ? 'Editar alumno' : 'Nuevo alumno',
      sub: 'Completa la información del alumno. El correo/matrícula se usará para iniciar sesión.',
      submitLabel: a ? 'Guardar cambios' : 'Crear alumno',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: a?.nombre || '', required: true },
        { name: 'matricula', label: 'Matrícula', value: a?.matricula || '', required: true, placeholder: 'Ej. A2026-010' },
        { name: 'email', label: 'Correo institucional', value: a?.email || '', type: 'email', required: true, placeholder: 'matricula@antioquia.edu' },
        { name: 'password', label: 'Contraseña', value: a?.password || '', type: 'text', required: true, hint: 'El alumno usará esta contraseña para entrar.' },
        { name: 'semestre', label: 'Semestre', value: a?.semestre || 1, type: 'number', required: true },
        { name: 'carrera', label: 'Carrera / Programa', value: a?.carrera || 'Licenciatura en Teología', required: true },
        { name: 'telefono', label: 'Teléfono', value: a?.telefono || '' },
        { name: 'fechaIngreso', label: 'Fecha de ingreso', value: a?.fechaIngreso || todayISO(), type: 'date' },
        { name: 'direccion', label: 'Dirección', value: a?.direccion || '', full: true },
      ],
      onSubmit: (data) => {
        if (!data.nombre || !data.matricula || !data.email || !data.password) {
          showToast('Faltan datos', 'Nombre, matrícula, correo y contraseña son obligatorios.', 'error'); return false;
        }
        if (a) {
          Object.assign(a, { ...data, semestre: Number(data.semestre), role: 'alumno', activo: true });
        } else {
          DB.users.push({ id: uid('u'), role: 'alumno', activo: true, ...data, semestre: Number(data.semestre) });
        }
        saveDB();
        showToast('Alumno guardado', 'La información del alumno se guardó correctamente.', 'success');
        renderAlumnos();
        renderDashboard();
        return true;
      }
    });
  }`,
`  function openAlumnoForm(id) {
    const a = id ? getUser(id) : null;
    openGenericForm({
      title: a ? 'Editar alumno' : 'Nuevo alumno',
      sub: 'Completa la información del alumno. El correo/matrícula se usará para iniciar sesión.',
      submitLabel: a ? 'Guardar cambios' : 'Crear alumno',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: a?.nombre || '', required: true },
        { name: 'matricula', label: 'Matrícula', value: a?.matricula || '', required: true, placeholder: 'Ej. A2026-010' },
        { name: 'email', label: 'Correo institucional', value: a?.email || '', type: 'email', required: true, placeholder: 'matricula@antioquia.edu' },
        { name: 'password', label: a ? 'Nueva contraseña (opcional)' : 'Contraseña', value: '', type: 'text', required: !a, hint: a ? 'Déjala en blanco para no cambiarla.' : 'El alumno usará esta contraseña para entrar.' },
        { name: 'semestre', label: 'Semestre', value: a?.semestre || 1, type: 'number', required: true },
        { name: 'carrera', label: 'Carrera / Programa', value: a?.carrera || 'Licenciatura en Teología', required: true },
        { name: 'telefono', label: 'Teléfono', value: a?.telefono || '' },
        { name: 'fechaIngreso', label: 'Fecha de ingreso', value: a?.fecha_ingreso || a?.fechaIngreso || todayISO(), type: 'date' },
        { name: 'direccion', label: 'Dirección', value: a?.direccion || '', full: true },
      ],
      onSubmit: async (data) => {
        if (!data.nombre || !data.matricula || !data.email || (!a && !data.password)) {
          showToast('Faltan datos', 'Nombre, matrícula, correo y contraseña son obligatorios.', 'error'); return false;
        }
        if (SERVER_MODE) {
          await api('save_user', {
            id: a ? a.id : null,
            role: 'alumno',
            nombre: data.nombre, matricula: data.matricula, email: data.email, password: data.password,
            semestre: Number(data.semestre), carrera: data.carrera, telefono: data.telefono,
            fecha_ingreso: data.fechaIngreso, direccion: data.direccion, activo: true
          }, 'POST');
          await loadServerBootstrap();
        } else {
          if (a) {
            const patch = { ...data, semestre: Number(data.semestre), role: 'alumno', activo: true };
            if (!data.password) delete patch.password; else patch.password = data.password;
            Object.assign(a, patch);
          } else {
            DB.users.push({ id: uid('u'), role: 'alumno', activo: true, ...data, semestre: Number(data.semestre) });
          }
          saveDB();
        }
        showToast('Alumno guardado', 'La información del alumno se guardó correctamente.', 'success');
        renderAlumnos(); renderDashboard();
        return true;
      }
    });
  }`, 'openAlumnoForm');

rep(`  function deleteAlumno(id) {
    const a = getUser(id);
    if (!a) return;
    if (!confirmAction(\`¿Eliminar al alumno "\${a.nombre}"? También se eliminarán sus calificaciones.\`)) return;
    DB.users = DB.users.filter(u => u.id !== id);
    DB.calificaciones = DB.calificaciones.filter(g => g.alumnoId !== id);
    saveDB();
    showToast('Alumno eliminado', 'El alumno fue eliminado del sistema.', 'success');
    renderAlumnos();
    renderDashboard();
  }`,
`  async function deleteAlumno(id) {
    const a = getUser(id);
    if (!a) return;
    if (!confirmAction(\`¿Eliminar al alumno "\${a.nombre}"? También se eliminarán sus calificaciones.\`)) return;
    if (SERVER_MODE) {
      await api('delete_user', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.users = DB.users.filter(u => u.id !== id);
      DB.calificaciones = DB.calificaciones.filter(g => g.alumnoId !== id);
      saveDB();
    }
    showToast('Alumno eliminado', 'El alumno fue eliminado del sistema.', 'success');
    renderAlumnos();
    renderDashboard();
  }`, 'deleteAlumno');

fs.writeFileSync(p,s,'utf8');
console.log('done');
