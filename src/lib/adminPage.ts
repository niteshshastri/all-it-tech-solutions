import type { GetServerSidePropsContext, GetServerSidePropsResult } from 'next'
import { getAuthenticatedUser, isUserAdmin } from './auth'

export type AdminGuardResult =
  | { userId: string }
  | GetServerSidePropsResult<Record<string, never>>

export async function requireAdminPage(
  context: GetServerSidePropsContext
): Promise<AdminGuardResult> {
  const user = await getAuthenticatedUser(context.req)

  if (!user) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  const admin = await isUserAdmin(user.id)

  if (!admin) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  return { userId: user.id }
}
