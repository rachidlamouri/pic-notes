import type { Merge } from 'type-fest';
import type { Unsubscriber } from '../../../../functions/Unsubscriber';
import type { KeyAsString } from '../../../../objects/KeyAsString';
import type { GenericConnectionMetadataSchema } from '../../shared/GenericConnectionMetadataSchema';
import type { GenericSignalRoute } from '../SignalRoute';
import type { CohortConnectionController } from './CohortConnectionController';
import type { Fob, GenericFob, MergeableConnection } from './Fob';
import type {
  FobIssuanceByRole,
  GenericFobIssuanceByRole,
  MultiInstanceFobRole,
  SingleInstanceFobRole,
} from './FobRole';
import type { VenueConnectionController } from './VenueConnectionController';

type FobListener<TFob> = (fob: TFob) => void;

export type FobReceiver<TFob> = (listener: FobListener<TFob>) => Unsubscriber;

export type GenericFobReceiver = FobReceiver<GenericFob>;

export type GenericBuiltFobs = Record<string, GenericFob | GenericFobReceiver>;

type BuiltFobs<
  TFobIssuanceByRole extends GenericFobIssuanceByRole,
  TFobByRole extends Record<string, object>,
  TConnectionController,
> = Merge<
  {
    [TRole in KeyAsString<TFobByRole> as TRole extends SingleInstanceFobRole<TFobIssuanceByRole>
      ? `${TRole}Fob`
      : never]: TFobByRole[TRole];
  },
  {
    [TRole in KeyAsString<TFobByRole> as TRole extends MultiInstanceFobRole<TFobIssuanceByRole>
      ? `on${Capitalize<TRole>}Fob`
      : never]: FobReceiver<
      Merge<TFobByRole[TRole], MergeableConnection<TConnectionController>>
    >;
  }
>;

type FobBySideRole<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TSideRole extends TGuestRole | THostRole,
  TSignalRoute extends GenericSignalRoute,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = {
  [TFobRole in TSideRole]: Fob<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    TFobRole,
    TSignalRoute,
    TConnectionMetadataSchema
  >;
};

export type BuiltHostFobs<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  THostFobIssuanceByRole extends FobIssuanceByRole<THostRole>,
  TSignalRoute extends GenericSignalRoute,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = BuiltFobs<
  THostFobIssuanceByRole,
  FobBySideRole<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    THostRole,
    TSignalRoute,
    TConnectionMetadataSchema
  >,
  VenueConnectionController
>;

export type BuiltGuestFobs<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TGuestFobIssuanceByRole extends FobIssuanceByRole<TGuestRole>,
  TSignalRoute extends GenericSignalRoute,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = BuiltFobs<
  TGuestFobIssuanceByRole,
  FobBySideRole<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    TGuestRole,
    TSignalRoute,
    TConnectionMetadataSchema
  >,
  CohortConnectionController
>;
