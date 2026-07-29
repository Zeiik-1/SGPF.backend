import { Router } from 'express';
import { createCrudController } from '../controllers/crud.controller.js';
import { createCrudRepository } from '../repositories/crud.repository.js';
import { createCrudService } from '../services/crud.service.js';
import { createAlineacionesService } from '../services/alineaciones.service.js';

export const buildEntityRouter = (definition) => {
  const router = Router();
  const repository = createCrudRepository(definition);
  const service = definition.table === 'alineaciones' ? createAlineacionesService(repository) : createCrudService(definition, repository);
  const controller = createCrudController(definition, service);
  router.get('/', controller.listar);
  router.get('/:id', controller.buscarPorId);
  router.post('/', controller.registrar);
  router.put('/:id', controller.editar);
  router.patch('/:id', controller.editar);
  router.delete('/:id', controller.borrar);
  return router;
};
