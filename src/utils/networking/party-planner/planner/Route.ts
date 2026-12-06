export type RouteId<
  TSenderRole extends string,
  TReceiverRole extends string,
> = `${TSenderRole}->${TReceiverRole}`;

type OneRoute<
  TOneSenderRole extends string,
  TOneReceiverRole extends string,
> = {
  senderRole: TOneSenderRole;
  receiverRole: TOneReceiverRole;
  id: RouteId<TOneSenderRole, TOneReceiverRole>;
};

export type DistributedRoute<
  TSenderRole extends string,
  TReceiverRole extends string,
> = TSenderRole extends string
  ? TReceiverRole extends string
    ? OneRoute<TSenderRole, TReceiverRole>
    : never
  : never;

export type GenericRoute = DistributedRoute<string, string>;

export type RouteByReceiver<
  TOneSenderRole extends string,
  TReceiverRole extends string,
> = {
  [TOneReceiverRole in TReceiverRole]: OneRoute<
    TOneSenderRole,
    TOneReceiverRole
  >;
};

export type RouteByReceiverBySender<
  TSenderRole extends string,
  TReceiverRole extends string,
> = {
  [TOneSenderRole in TSenderRole]: RouteByReceiver<
    TOneSenderRole,
    TReceiverRole
  >;
};

export type AllowedRoute<TGuestRole extends string, THostRole extends string> =
  | DistributedRoute<TGuestRole, THostRole>
  | DistributedRoute<THostRole, TGuestRole>;
