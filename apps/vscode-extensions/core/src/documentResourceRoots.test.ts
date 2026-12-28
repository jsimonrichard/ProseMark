import { describe, expect, test } from 'bun:test';
import path from 'path';
import { documentResourceRoots } from './documentResourceRoots';

const roots = async (options: {
  document: string;
  workspaceFolders?: string[];
  repositories?: string[];
  platform?: path.PlatformPath;
}) => {
  const { platform = path.posix, repositories = [] } = options;
  const result = await documentResourceRoots({
    documentUri: { path: options.document },
    workspaceFolders: options.workspaceFolders?.map((p) => ({ path: p })),
    parentOf: (uri) => ({ path: platform.join(uri.path, '..') }),
    isRepositoryRoot: (folder) =>
      Promise.resolve(repositories.includes(folder.path)),
  });
  return result.map((uri) => uri.path);
};

describe('documentResourceRoots', () => {
  test('allows every workspace folder for a document inside one', async () => {
    expect(
      await roots({ document: '/a/docs/x.md', workspaceFolders: ['/a', '/b'] }),
    ).toEqual(['/a', '/b']);
  });

  test('allows only the document folder outside a workspace', async () => {
    expect(await roots({ document: '/a/docs/x.md' })).toEqual(['/a/docs']);
  });

  test('adds the repository above an opened subfolder', async () => {
    expect(
      await roots({
        document: '/repo/docs/x.md',
        workspaceFolders: ['/repo/docs'],
        repositories: ['/repo'],
      }),
    ).toEqual(['/repo/docs', '/repo']);
  });

  test('adds the repository of a document outside a workspace', async () => {
    expect(
      await roots({ document: '/repo/docs/x.md', repositories: ['/repo'] }),
    ).toEqual(['/repo/docs', '/repo']);
  });

  test('uses the nearest repository when they are nested', async () => {
    expect(
      await roots({
        document: '/outer/inner/docs/x.md',
        repositories: ['/outer', '/outer/inner'],
      }),
    ).toEqual(['/outer/inner/docs', '/outer/inner']);
  });

  test('never adds the filesystem root as a repository', async () => {
    expect(
      await roots({ document: '/docs/x.md', repositories: ['/'] }),
    ).toEqual(['/docs']);
    expect(
      await roots({
        document: 'C:\\docs\\x.md',
        repositories: ['C:\\'],
        platform: path.win32,
      }),
    ).toEqual(['C:\\docs']);
  });

  test('propagates a failed repository lookup', async () => {
    const error: unknown = await documentResourceRoots({
      documentUri: { path: '/a/x.md' },
      workspaceFolders: undefined,
      parentOf: (uri) => ({ path: path.posix.join(uri.path, '..') }),
      isRepositoryRoot: () => Promise.reject(new Error('no permission')),
    }).catch((e: unknown) => e);
    expect(error).toEqual(new Error('no permission'));
  });
});
