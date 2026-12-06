import typescript from 'typescript';

export type ListTypescriptFilepathsInput = {
  absoluteTypescriptConfigFilepath: string;
};

export const listTypescriptFilepaths = ({
  absoluteTypescriptConfigFilepath,
}: ListTypescriptFilepathsInput): string[] => {
  const configHost: typescript.ParseConfigFileHost = {
    ...typescript.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(
        typescript.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
      );
    },
  };

  const parsedConfig = typescript.getParsedCommandLineOfConfigFile(
    absoluteTypescriptConfigFilepath,
    {},
    configHost,
  );

  return parsedConfig?.fileNames ?? [];
};
