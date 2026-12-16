export interface LocaleRoute {
  localeKey: string
  relativePath: string
}

export function resolveLocaleRoute(
  path: string,
  localeKeys: readonly string[]
): LocaleRoute {
  const normalizedPath = path
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')

  const localeKey = [...localeKeys]
    .filter(key => key !== 'root')
    .sort((a, b) => b.length - a.length)
    .find(key => normalizedPath === key || normalizedPath.startsWith(`${key}/`))

  if (!localeKey) {
    return { localeKey: 'root', relativePath: normalizedPath }
  }

  return {
    localeKey,
    relativePath: normalizedPath.slice(localeKey.length).replace(/^\/+/, '')
  }
}
