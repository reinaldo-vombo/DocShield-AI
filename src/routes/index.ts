import { FastifyInstance } from 'fastify';
import { validationRoutes } from '../modules/validate/validate.routes';
import { apiKeyRoutes } from '../modules/api/api-key.routes';
import { UploadsRoutes } from '../modules/uploads/uploads.routes';

const moduleRoutes = [
  {
    path: '/payment/validate',
    routes: validationRoutes,
  },
  {
    path: '/api-keys',
    routes: apiKeyRoutes,
  },
  {
    path: '/uploads',
    routes: UploadsRoutes,
  },
];

export default async function routes(app: FastifyInstance) {
  moduleRoutes.forEach((route) => {
    app.register(route.routes, {
      prefix: route.path,
    });
  });
}
