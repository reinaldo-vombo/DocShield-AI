"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = routes;
const validate_routes_1 = require("../modules/validate/validate.routes");
const api_key_routes_1 = require("../modules/api/api-key.routes");
const uploads_routes_1 = require("../modules/uploads/uploads.routes");
const moduleRoutes = [
    {
        path: '/payment/validate',
        routes: validate_routes_1.validationRoutes,
    },
    {
        path: '/api-keys',
        routes: api_key_routes_1.apiKeyRoutes,
    },
    {
        path: '/uploads',
        routes: uploads_routes_1.UploadsRoutes,
    },
];
async function routes(app) {
    moduleRoutes.forEach((route) => {
        app.register(route.routes, {
            prefix: route.path,
        });
    });
}
//# sourceMappingURL=index.js.map