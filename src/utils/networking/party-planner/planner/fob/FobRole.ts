export enum FobIssuance {
  Singleton = 'Singleton',
  PerConnection = 'PerConnection',
}

export type GenericFobRole = string;

export type FobIssuanceByRole<TRole extends GenericFobRole> = Record<
  TRole,
  FobIssuance
>;

export type GenericFobIssuanceByRole = FobIssuanceByRole<GenericFobRole>;

export type FobRole<TFobIssuanceByRole extends GenericFobIssuanceByRole> =
  Extract<keyof TFobIssuanceByRole, string>;

export type SingleInstanceFobRole<
  TFobIssuanceByRole extends GenericFobIssuanceByRole,
> = {
  [TRole in FobRole<TFobIssuanceByRole>]: TFobIssuanceByRole[TRole] extends FobIssuance.Singleton
    ? TRole
    : never;
}[FobRole<TFobIssuanceByRole>];

export type MultiInstanceFobRole<
  TFobIssuanceByRole extends GenericFobIssuanceByRole,
> = {
  [TRole in FobRole<TFobIssuanceByRole>]: TFobIssuanceByRole[TRole] extends FobIssuance.PerConnection
    ? TRole
    : never;
}[FobRole<TFobIssuanceByRole>];
