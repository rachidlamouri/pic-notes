import { CustomMap } from '../../../custom-collections/CustomMap';
import { passthrough } from '../../../functions/passthrough';
import type { GenericRoute } from './Route';

class RouteByReceiverRole extends CustomMap<string, GenericRoute> {}

export class NestedRoutes extends CustomMap<
  string,
  RouteByReceiverRole,
  GenericRoute
> {
  constructor(routes: GenericRoute[]) {
    super({
      initialSubentries: routes.map((route) => {
        return [route.senderRole, route] as const;
      }),
      createValue: () => {
        return new RouteByReceiverRole();
      },
      updateValue: (routeByReceiverRole, route): undefined => {
        routeByReceiverRole.set(route.receiverRole, route);
      },
    });
  }

  toNestedObject(): Record<string, Record<string, GenericRoute>> {
    return this.toObject((routeByReceiverRole) => {
      return routeByReceiverRole.toObject(passthrough);
    });
  }
}
