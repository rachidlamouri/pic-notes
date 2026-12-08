import { createReadStream } from 'node:fs';
import { z } from 'zod';
import { HOST_CODE } from '../party-plan/party';
import { isSuboperable } from '../utils/operability/isSuboperable';
import { getPicture } from './getPicture';
import { createHostFob } from './hostFob';
import { PictureIdSchema } from './PictureIdSchema';
import { createRoute, path } from './route';
import { runCommand } from './runCommand';

const DEFAULT_COMMAND = 'list 10';

const CommandBodySchema = z.object({ command: z.string() });

const routes = [
  createRoute({
    method: 'GET',
    path: path`/api/pic/${PictureIdSchema}`,
    body: z.void(),
    controller: (response, [id]) => {
      const meta = getPicture(id);

      if (isSuboperable(meta)) {
        response.writeHead(404).end();
        return;
      }

      response.writeHead(200, { 'Content-Type': 'image/png' });

      const fileStream = createReadStream(meta.filePath);
      fileStream.on('error', () => {
        response.destroy();
      });
      fileStream.pipe(response);
    },
  }),
  createRoute({
    method: 'POST',
    path: path`/api/commands`,
    body: CommandBodySchema,
    controller: (response, _args, { command }) => {
      const list = runCommand(command);
      const responseBody = JSON.stringify({ list });
      response
        .writeHead(200, { 'Content-Type': 'application/json' })
        .end(responseBody);
    },
  }),
];

const { hostFob, onValetFob } = createHostFob(routes);

hostFob.system.on.guestJoined(({ guestId }) => {
  console.log(`guest joined: ${guestId}`);
});

onValetFob((valetFob) => {
  const sendListUpdate = (input: string) => {
    try {
      valetFob.signal.send.guest.updateList({ list: runCommand(input) });
    } catch (error) {
      console.log(`command failed: ${input}`, error);
    }
  };

  valetFob.signal.on.guest.ready(() => {
    sendListUpdate(DEFAULT_COMMAND);
  });
});

hostFob.system.send.startHosting({ hostCode: HOST_CODE });
