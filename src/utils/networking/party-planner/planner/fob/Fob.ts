import type { Merge } from 'type-fest';
import type { z } from 'zod';
import type { GenericConnectionMetadataSchema } from '../../shared/GenericConnectionMetadataSchema';
import type { MergeableGuestId } from '../../shared/MergeableGuestIdSchema';
import type { MergeableHostCode } from '../../shared/MergeableHostCodeSchema';
import type { GenericSignalRoute } from '../SignalRoute';
import type { CohortConnectionController } from './CohortConnectionController';
import type { GuestController } from './GuestController';
import type { HostController } from './HostController';
import type { ControlReceiver, ControlSender } from './StewardController';
import type { VenueConnectionController } from './VenueConnectionController';
import type {
  GenericStewardSignaler,
  StewardSignaler,
} from './StewardSignaler';

type MergeableConnectionMetadata<
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = {
  metadata: z.infer<TConnectionMetadataSchema>;
};

type MetadataGuestController<
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = Merge<
  GuestController,
  {
    send: Merge<
      GuestController['send'],
      ControlSender<{
        join: Merge<
          MergeableHostCode,
          MergeableConnectionMetadata<TConnectionMetadataSchema>
        >;
      }>
    >;
  }
>;

type MetadataHostController<
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = Merge<
  HostController,
  {
    on: Merge<
      HostController['on'],
      ControlReceiver<{
        guestJoined: Merge<
          MergeableGuestId,
          MergeableConnectionMetadata<TConnectionMetadataSchema>
        >;
      }>
    >;
  }
>;

type MergeableSystem<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TFobHolderRole extends TGuestRole | THostRole,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = TFobHolderRole extends THostControllerRole
  ? { system: MetadataHostController<TConnectionMetadataSchema> }
  : TFobHolderRole extends TGuestControllerRole
    ? { system: MetadataGuestController<TConnectionMetadataSchema> }
    : {};

export type Fob<
  TGuestRole extends string,
  THostRole extends string,
  TGuestControllerRole extends TGuestRole,
  THostControllerRole extends THostRole,
  TFobHolderRole extends TGuestRole | THostRole,
  TSignalRoute extends GenericSignalRoute,
  TConnectionMetadataSchema extends GenericConnectionMetadataSchema,
> = Merge<
  { signal: StewardSignaler<TSignalRoute, TFobHolderRole> },
  MergeableSystem<
    TGuestRole,
    THostRole,
    TGuestControllerRole,
    THostControllerRole,
    TFobHolderRole,
    TConnectionMetadataSchema
  >
>;

export type GenericSignalFob = {
  signal: GenericStewardSignaler;
  dispose?: never;
};

type GenericMergeableSystem = {
  system: HostController | GuestController;
};

export type GenericSystemFob = Merge<GenericSignalFob, GenericMergeableSystem>;

export type MergeableConnection<TConnectionController> = {
  connection: TConnectionController;
  dispose: () => void;
};

type GenericMergeableConnection = MergeableConnection<
  VenueConnectionController | CohortConnectionController
>;

export type GenericConnectionFob = Merge<
  GenericSignalFob,
  GenericMergeableConnection
>;

export type GenericFob =
  | GenericSignalFob
  | GenericSystemFob
  | GenericConnectionFob;
