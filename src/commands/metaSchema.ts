import { z } from 'zod';

export const TagNameSchema = z.string();
export type TagName = z.infer<typeof TagNameSchema>;

const TagValueSchema = z.string();
export type TagValue = z.infer<typeof TagValueSchema>;

export type SecondaryIndexKey = `${TagName}:${TagValue}`;

const TagValueListSchema = z.array(TagValueSchema);
export type TagValueList = z.infer<typeof TagValueListSchema>;

/** @deprecated */
const TagTupleSchema = z.tuple([TagNameSchema, TagValueSchema]);
/** @deprecated */
type TagTuple = z.infer<typeof TagTupleSchema>;

/** @deprecated */
const TagSetSchema = z.array(z.union([TagNameSchema, TagTupleSchema]));
type TagSetJson = z.infer<typeof TagSetSchema>;

const TagMapSchema = z.record(TagNameSchema, TagValueListSchema);
export type TagMapJson = z.infer<typeof TagMapSchema>;

export const MetaIdSchema = z.string();
export type MetaId = z.infer<typeof MetaIdSchema>;

export const MetaSchema = z.object({
  id: MetaIdSchema,
  filePath: z.string(),
  tagSet: TagSetSchema.optional(),
  tagMap: TagMapSchema.optional(),
  description: z.string().optional(),
});
export type MetaJson = z.infer<typeof MetaSchema>;
