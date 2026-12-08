import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { toSubsingleton } from '../utils/lists/toSubsingleton';
import { assertIsGuaranteed } from '../utils/undefined/assertIsGuaranteed';
import z, { ZodSchema } from 'zod';
import { isDefined } from '../utils/undefined/isDefined';
import { isOperable } from '../utils/operability/isOperable';
import { isSuboperable } from '../utils/operability/isSuboperable';

const splitPath = (path: string): string[] => {
  return path.split('/').filter((segment) => segment !== '');
};

type PathSegmentConfig = {
  schema: ZodSchema;
  isParam: boolean;
};

type PathConfig<TSchemas extends readonly ZodSchema[]> = {
  pathSegments: PathSegmentConfig[];
  pathParams: TSchemas;
};

export function path<TSchemas extends readonly ZodSchema[]>(
  strings: TemplateStringsArray,
  ...pathParams: TSchemas
): PathConfig<TSchemas> {
  const pathSegments = strings.flatMap((string, index) => {
    const pathParamSchema = pathParams[index];
    const pathParam: PathSegmentConfig | undefined = isDefined(pathParamSchema)
      ? { schema: pathParamSchema, isParam: true }
      : undefined;

    const segments = splitPath(string).map((segment) => {
      return {
        schema: z.literal(segment),
        isParam: false,
      };
    });

    return [...segments, ...toSubsingleton(pathParam)];
  });

  return {
    pathSegments,
    pathParams,
  };
}

type PathParamValues<TSchemas extends readonly ZodSchema[]> = {
  [TIndex in keyof TSchemas]: z.output<TSchemas[TIndex]>;
};

type CreateRouteInput<
  TSchemas extends readonly ZodSchema[],
  TBodySchema extends ZodSchema,
> = {
  method: string;
  path: PathConfig<TSchemas>;
  body: TBodySchema;
  controller: (
    response: ServerResponse,
    args: PathParamValues<TSchemas>,
    body: z.output<TBodySchema>,
  ) => void;
};

export const createRoute = <
  TSchemas extends readonly ZodSchema[],
  TBodySchema extends ZodSchema,
>({
  method,
  path,
  body,
  controller,
}: CreateRouteInput<TSchemas, TBodySchema>) => {
  const route = { method, path, body, controller };
  return route;
};

export type AnyRoute = {
  method: string;
  path: PathConfig<readonly ZodSchema[]>;
  body: ZodSchema;
  controller: (response: ServerResponse, args: any, body: any) => void;
};

const readBody = async (request: IncomingMessage): Promise<unknown> => {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    const buffer: Buffer = chunk;
    chunks.push(buffer);
  }

  const rawBody = Buffer.concat(chunks).toString('utf8');

  if (rawBody === '') {
    return undefined;
  }

  try {
    const body: unknown = JSON.parse(rawBody);
    return body;
  } catch {
    return null;
  }
};

export const findRouteHandler = (
  routes: AnyRoute[],
  method: string,
  path: string,
):
  | ((request: IncomingMessage, response: ServerResponse) => Promise<void>)
  | undefined => {
  const segments = splitPath(path);

  const match = routes
    .map((route) => {
      if (
        route.method !== method ||
        segments.length !== route.path.pathSegments.length
      ) {
        return null;
      }

      const comparisons = route.path.pathSegments.map(
        ({ schema, isParam }, index) => {
          return {
            result: schema.safeParse(segments[index]),
            isParam,
          };
        },
      );

      return {
        route,
        comparisons,
      };
    })
    .filter(isOperable)
    .find(({ comparisons }) => {
      return comparisons.every(({ result }) => result.success);
    });

  if (isSuboperable(match)) {
    return;
  }

  const args = match.comparisons
    .filter((comparison) => comparison.isParam)
    .map((comparison) => comparison.result.data);

  const routeHandler = async (
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> => {
    const body = await readBody(request);

    if (body === null) {
      response.writeHead(400).end();
      return;
    }

    const bodyResult = match.route.body.safeParse(body);
    if (!bodyResult.success) {
      response.writeHead(400).end();
      return;
    }

    match.route.controller(response, args, bodyResult.data);
  };

  return routeHandler;
};

export const createServerWithRouting = (routes: AnyRoute[]) => {
  return createServer((request, response) => {
    assertIsGuaranteed(request.url, 'requests always have a url');
    assertIsGuaranteed(request.method, 'requests always have a method');

    const [pathname] = request.url.split('?');
    assertIsGuaranteed(pathname, 'split always returns at least one element');

    const handler = findRouteHandler(routes, request.method, pathname);

    if (isSuboperable(handler)) {
      response.writeHead(404).end();
      return;
    }

    handler(request, response).catch(() => {
      if (!response.headersSent) {
        response.writeHead(500);
      }

      response.end();
    });
  });
};
