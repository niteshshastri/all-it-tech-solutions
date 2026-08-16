import type { NextApiRequest, NextApiResponse } from 'next'
import type { GetServerSidePropsContext } from 'next'
import { createAnonServerClient, createServiceRoleClient } from './supabaseServer'

type ReqLike = NextApiRequest | GetServerSidePropsContext['req']

function parseCookies(req: ReqLike): Record<string, string> {
  const cookieHeader = req.headers.cookie

  if (!cookieHeader) {
    return {}
  }

  return cookieHeader.split(';').reduce<Record<string, string>>((acc, cookie) => {
    const [rawKey, ...rawValueParts] = cookie.trim().split('=')
    if (!rawKey) {
      return acc
    }

    const value = rawValueParts.join('=')
    acc[decodeURIComponent(rawKey)] = decodeURIComponent(value)
    return acc
  }, {})
}

function parseJsonSessionCookie(cookieValue?: string): string | null {
  if (!cookieValue) {
    return null
  }

  try {
    const parsed = JSON.parse(cookieValue)
    if (typeof parsed?.access_token === 'string') {
      return parsed.access_token
    }
  } catch {
    return null
  }

  return null
}

export function getAccessToken(req: ReqLike): string | null {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.replace('Bearer ', '').trim()
  }

  const cookies = parseCookies(req)
  if (cookies['sb-access-token']) {
    return cookies['sb-access-token']
  }

  if (cookies['supabase-access-token']) {
    return cookies['supabase-access-token']
  }

  const cookieToken = Object.entries(cookies)
    .filter(([key]) => key.startsWith('sb-') && key.endsWith('-auth-token'))
    .map(([, value]) => parseJsonSessionCookie(value))
    .find(Boolean)

  return cookieToken ?? null
}

export async function getAuthenticatedUser(req: ReqLike) {
  const token = getAccessToken(req)

  if (!token) {
    return null
  }

  const supabase = createAnonServerClient()
  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    return null
  }

  return data.user
}

export async function isUserAdmin(userId: string): Promise<boolean> {
  const supabase = createServiceRoleClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('id, roles(name)')
    .eq('id', userId)
    .single()

  if (error || !data) {
    return false
  }

  const role = Array.isArray(data.roles) ? data.roles[0] : data.roles
  return role?.name === 'admin'
}

export async function requireAdminApi(req: NextApiRequest, res: NextApiResponse) {
  const user = await getAuthenticatedUser(req)

  if (!user) {
    res.status(401).json({ error: 'Authentication required' })
    return null
  }

  const admin = await isUserAdmin(user.id)

  if (!admin) {
    res.status(403).json({ error: 'Admin access required' })
    return null
  }

  return user
}
