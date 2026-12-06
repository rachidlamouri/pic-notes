import type { Inhabiton } from '../../../lists/ListCardinality';
import type { GenericZodSchema } from '../../../zod/GenericZodSchema';
import type { AllowedRoute, GenericRoute } from './Route';

export type GenericSignalName = string;

export type SignalDefinition<
  TGuestRole extends string,
  THostRole extends string,
  TRouteList extends Inhabiton<AllowedRoute<TGuestRole, THostRole>>,
  TSignalName extends GenericSignalName,
  TPayloadSchema extends GenericZodSchema,
> = {
  name: TSignalName;
  payload: TPayloadSchema;
  routes: TRouteList;
};

export type GenericSignalDefinition = SignalDefinition<
  string,
  string,
  Inhabiton<GenericRoute>,
  string,
  GenericZodSchema
>;

export type SignalDefiner<
  TGuestRole extends string,
  THostRole extends string,
> = <
  const TName extends string,
  TPayloadSchema extends GenericZodSchema,
  const TRouteList extends Inhabiton<AllowedRoute<TGuestRole, THostRole>>,
>(
  signal: SignalDefinition<
    TGuestRole,
    THostRole,
    TRouteList,
    TName,
    TPayloadSchema
  >,
) => SignalDefinition<TGuestRole, THostRole, TRouteList, TName, TPayloadSchema>;

export type SignalDefinitionRoute<
  TSignalDefinition extends GenericSignalDefinition,
> = TSignalDefinition['routes'][number];
