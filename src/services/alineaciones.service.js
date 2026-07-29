import { entities } from '../modules/entities.js';
import { createCrudService } from './crud.service.js';
import { validatePayload } from '../utils/validation.js';
import { badRequest } from '../utils/errors.js';
import { createAlineacionWithDetails } from '../repositories/crud.repository.js';

export const createAlineacionesService = (repository) => {
  const base = createCrudService(entities.alineaciones, repository);
  return {
    ...base,
    async create(body) {
      const payload = validatePayload(entities.alineaciones.schema, body);
      if (body.detalles !== undefined) {
        if (!Array.isArray(body.detalles)) throw badRequest('detalles debe ser un arreglo');
        payload.detalles = body.detalles.map((detail) => validatePayload(entities.detalle_alineacion.schema, detail, { partial: true }));
      }
      return createAlineacionWithDetails(entities.alineaciones, payload);
    }
  };
};
