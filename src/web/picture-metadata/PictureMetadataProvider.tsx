import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { z } from 'zod';
import { Meta } from '../../commands/meta';
import { MetaSchema } from '../../commands/metaSchema';
import { HOST_CODE } from '../../party-plan/party';
import { useGuestFobs } from '../network/useGuestFobs';
import {
  PictureMetadataContext,
  type PictureMetadataCtx,
} from './PictureMetadataContext';

type PictureMetadataState = Pick<PictureMetadataCtx, 'isLoaded' | 'metaList'>;

const CommandResponseSchema = z.object({ list: z.array(MetaSchema) });

export const PictureMetadataProvider = ({ children }: PropsWithChildren) => {
  const { guestFob } = useGuestFobs();
  const [pictureMetadata, setPictureMetadata] = useState<PictureMetadataState>({
    isLoaded: false,
    metaList: [],
  });

  const runCommand = useCallback(async (command: string) => {
    setPictureMetadata((previous) => {
      const loadingState = { ...previous, isLoaded: false };
      return loadingState;
    });

    try {
      const response = await fetch('/api/commands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command }),
      });
      const json: unknown = await response.json();
      const { list } = CommandResponseSchema.parse(json);
      const metaList = list.map((metaJson) => Meta.fromJson(metaJson));
      setPictureMetadata({ isLoaded: true, metaList });
    } catch {
      setPictureMetadata({ isLoaded: true, metaList: [] });
    }
  }, []);

  const context = useMemo(() => {
    const value: PictureMetadataCtx = { ...pictureMetadata, runCommand };
    return value;
  }, [pictureMetadata, runCommand]);

  useEffect(
    function connectToServer() {
      guestFob.system.send.join({ hostCode: HOST_CODE, metadata: {} });
    },
    [guestFob],
  );

  useEffect(
    function requestPictureList() {
      if (!guestFob.system.isConnected) {
        return;
      }

      const unsubscribePictureList = guestFob.signal.on.valet.updateList(
        ({ list }) => {
          const metaList = list.map((metaJson) => Meta.fromJson(metaJson));
          setPictureMetadata({ isLoaded: true, metaList });
        },
      );

      guestFob.signal.send.valet.ready();

      return function cleanup() {
        unsubscribePictureList();
      };
    },
    [guestFob, guestFob.system.isConnected],
  );

  return (
    <PictureMetadataContext.Provider value={context}>
      {children}
    </PictureMetadataContext.Provider>
  );
};
