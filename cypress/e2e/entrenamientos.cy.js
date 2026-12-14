describe('Ritmo — flujos de entrenamiento', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('article').should('have.length', 8);
  });

  it('explora el catálogo REST y filtra por categoría y búsqueda', () => {
    cy.contains('article', 'Fuerza de cuerpo completo').within(() => {
      cy.contains('35 min').should('be.visible');
      cy.contains('Fuerza').should('be.visible');
    });
    cy.contains('button', /^Cardio$/).click();
    cy.get('article').should('have.length', 3);
    cy.get('input[placeholder="Buscar entrenamientos"]').type('pedaleo');
    cy.get('article').should('have.length', 1).and('contain.text', 'Pedaleo por intervalos');
  });

  it('abre detalles GraphQL de diferentes entrenamientos', () => {
    cy.get('[aria-label="Ver detalle de Fuerza de cuerpo completo"]').click();
    cy.contains('h1', 'Fuerza de cuerpo completo').should('be.visible');
    cy.contains('Sentadilla con mancuernas').should('be.visible');
    cy.contains('3 × 12').should('be.visible');
    cy.contains('180 kcal estimadas').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.get('[aria-label="Ver detalle de Movilidad y equilibrio"]').click();
    cy.contains('Gato-vaca').should('be.visible');
    cy.contains('65 kcal estimadas').should('be.visible');
    cy.reload();
    cy.contains('Gato-vaca').should('be.visible');
  });

  it('abre el detalle desde la foto, el título y el enlace sin agregar sesiones', () => {
    cy.contains('article', 'Piernas con pesa rusa').find('img').click();
    cy.contains('Sentadilla en copa').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.contains('h3', 'Yoga para soltar la cadera').click();
    cy.contains('Zancada baja').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.contains('article', 'Saltos a la cuerda').contains('Ver detalle').click();
    cy.contains('Salto básico').should('be.visible');
    cy.get('nav .cantidad').should('have.text', '0');
  });

  it('registra entrenamientos en su plan sin duplicados', () => {
    cy.get('[aria-label="Agregar Fuerza de cuerpo completo a mi plan"]').click();
    cy.get('[aria-label="Fuerza de cuerpo completo en mi plan"]').should('be.disabled');
    cy.get('[aria-label="Ver detalle de Cardio al aire libre"]').click();
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('button', 'En mi plan').should('be.disabled');
    cy.contains('nav a', 'Mi plan').click();
    cy.get('.lista-plan li').should('have.length', 2);
    cy.contains('.lista-plan', 'Fuerza de cuerpo completo');
    cy.contains('.lista-plan', 'Cardio al aire libre');
  });

  it('completa una sesión, conserva el progreso al recargar y permite quitarla', () => {
    cy.get('[aria-label="Agregar Fuerza de cuerpo completo a mi plan"]').click();
    cy.contains('nav a', 'Mi plan').click();
    cy.get('[aria-label="Completar manualmente: Fuerza de cuerpo completo"]').click();
    cy.get('progress').should('have.prop', 'value', 100);
    cy.contains('35 minutos previstos en sesiones completadas').should('be.visible');
    cy.reload();
    cy.get('progress').should('have.prop', 'value', 100);
    cy.get('[aria-label="Marcar pendiente: Fuerza de cuerpo completo"]').click();
    cy.get('progress').should('have.prop', 'value', 0);
    cy.get('[aria-label="Quitar Fuerza de cuerpo completo del plan"]').click();
    cy.contains('Tu plan está vacío').should('be.visible');
  });

  it('permite navegar y registrar una sesión desde una pantalla móvil', () => {
    cy.viewport(390, 844);
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
    cy.get('[aria-label="Ver detalle de Movilidad y equilibrio"]').click();
    cy.contains('Gato-vaca').should('be.visible');
    cy.window().its('scrollY').should('equal', 0);
    cy.get('main').should('have.focus');
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('nav a', 'Mi plan').click();
    cy.contains('.lista-plan', 'Movilidad y equilibrio').should('be.visible');
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
  });

  it('programa tres semanas en móvil y reprograma solo una sesión', () => {
    cy.viewport(390, 844);
    cy.contains('nav a', 'Mi plan').click();
    cy.get('select[name=rutina]').select('yoga');
    cy.contains('label', 'Frecuencia').find('select').select('semanal');
    cy.get('input[name=semanas]').clear().type('3');
    cy.contains('.programar button', 'Programar').click();
    cy.contains('Se programaron 3 sesiones.').should('be.visible');
    cy.get('[aria-label="Semana siguiente"]').click();
    cy.contains('.lista-plan', 'Yoga para soltar la cadera');
    cy.contains('button', 'Reprogramar').click();
    cy.get('[name=destino]').clear().type('2035-06-02');
    cy.contains('button', 'Guardar fecha').click();
    cy.contains('Sesión reprogramada').should('be.visible');
    cy.get('.dias [aria-pressed=true]').should('contain.text', '2');
    cy.contains('button', 'Hoy').click();
    cy.get('.lista-plan li').should('have.length', 1);
    cy.get('nav .cantidad').should('have.text', '3');
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
  });

  it('inicia desde el plan, usa el descanso y registra la sesión en el historial', () => {
    cy.get('article').first().find('button').click();
    cy.contains('nav a', 'Mi plan').click();
    cy.clock(Date.now(), ['Date']);
    cy.contains('a', 'Iniciar entrenamiento').click();
    cy.contains('.guia', 'En curso').should('be.visible');
    cy.tick(8000);
    cy.contains('button', 'Completar serie').click();
    cy.get('[role=timer]').should('have.text', '00:45');
    cy.tick(3000);
    cy.contains('button', 'Pausar').click();
    cy.tick(9000);
    cy.get('[role=timer]').should('have.text', '00:42');
    cy.contains('button', 'Continuar').click();
    cy.contains('button', 'Reiniciar').click();
    cy.get('[role=timer]').should('have.text', '00:00');
    cy.contains('button', 'Iniciar entrenamiento').click();
    cy.contains('button', 'Pausar').should('exist');
    cy.tick(60000);
    cy.contains('button', 'Finalizar entrenamiento').click();
    cy.contains('.guia', 'Parcial');
    cy.contains('Volver a mi plan').click();
    cy.contains('.historial', 'Fuerza de cuerpo completo');
    cy.contains('.historial', '01:00 de actividad');
    cy.get('progress').should('have.prop', 'value', 0);
  });

  it('guarda un parcial en móvil, recarga y elimina el avance sin quitar la sesión', () => {
    cy.viewport(390, 844);
    cy.get('article').first().find('button').click();
    cy.get('article').first().find('a').first().click();
    cy.clock(Date.now(), ['Date']);
    cy.contains('button', 'Iniciar entrenamiento').click();
    cy.contains('button', 'Pausar').should('exist');
    cy.tick(90000);
    cy.contains('button', 'Detener').click();
    cy.contains('button', 'Guardar como parcial').click();
    cy.contains('.guia', 'Parcial');
    cy.reload();
    cy.contains('.guia', 'Parcial');
    cy.get('[role=timer]').should('have.text', '01:30');
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
    cy.contains('nav a', 'Mi plan').click();
    cy.get('.indicador').each(item => cy.wrap(item).should('contain', '01:30 de actividad'));
    cy.get('.historial summary').click();
    cy.contains('button', 'Eliminar registro').click();
    cy.get('.historial details').should('not.exist');
    cy.get('.indicador').each(item => cy.wrap(item).should('contain', '00:00 de actividad'));
    cy.contains('.lista-plan', 'Pendiente');
  });

  it('termina todas las etapas de cardio y contabiliza una sola sesión', () => {
    cy.get('article').eq(1).find('button').click();
    cy.contains('nav a', 'Mi plan').click();
    cy.clock(Date.now(), ['Date']);
    cy.contains('a', 'Iniciar entrenamiento').click();
    cy.contains('.guia', 'En curso');
    cy.tick(1800000);
    cy.contains('Entrenamiento finalizado');
    cy.contains('Volver a mi plan').click();
    cy.get('.historial details').should('have.length', 1);
    cy.contains('.indicador', '26:00 de actividad');
    cy.contains('.indicador', '04:00 de descanso · 150 kcal estimadas');
    cy.get('progress').should('have.prop', 'value', 100);
  });

  it('persiste la última sincronización simulada sin duplicarla ni modificar el progreso', () => {
    cy.contains('nav a', 'Mi plan').click();
    cy.contains('button', 'Simular sincronización').click();
    cy.contains('.actividad', '6840');
    cy.contains('button', 'Simular sincronización').click();
    cy.contains('.actividad', 'Última sincronización simulada');
    cy.reload();
    cy.get('.actividad dd').should('have.length', 3).first().should('have.text', '6840');
    cy.get('progress').should('have.prop', 'value', 0);
  });

  it('abre el detalle directamente y conserva los ejercicios al recargar', () => {
    cy.visit('/#/entrenamiento/yoga');
    cy.contains('Zancada baja').should('be.visible');
    cy.reload();
    cy.get('.lista-ejercicios li').should('have.length', 4);
    cy.contains('5 respiraciones por lado');
  });
});
