import { z } from 'zod';
import type { StandardObject } from '../../../objects/StandardObject';

export const CARRIER_DISCRIMINATOR_KEY = 'kind';

type BuildCarrierSchemaInput<
  TKind extends string,
  TMetadataSchema extends z.ZodType<StandardObject>,
  TDataSchema extends z.ZodType<StandardObject>,
> = {
  kind: TKind;
  metadata: TMetadataSchema;
  data: TDataSchema;
};

type BuildCarrierSchemaResult<
  TKind extends string,
  TMetadataSchema extends z.ZodType<StandardObject>,
  TDataSchema extends z.ZodType<StandardObject>,
> = z.ZodObject<{
  [CARRIER_DISCRIMINATOR_KEY]: z.ZodLiteral<TKind>;
  metadata: TMetadataSchema;
  data: TDataSchema;
}>;

export const buildCarrierSchema = <
  TKind extends string,
  TMetadataSchema extends z.ZodType<StandardObject>,
  TDataSchema extends z.ZodType<StandardObject>,
>({
  kind,
  metadata,
  data,
}: BuildCarrierSchemaInput<
  TKind,
  TMetadataSchema,
  TDataSchema
>): BuildCarrierSchemaResult<TKind, TMetadataSchema, TDataSchema> => {
  const CarrierSchema = z.object({
    [CARRIER_DISCRIMINATOR_KEY]: z.literal(kind),
    metadata,
    data,
  });

  return CarrierSchema;
};

export type GenericCarrier = z.infer<ReturnType<typeof buildCarrierSchema>>;
