import axios from "axios"

/**
 * Query keys for the tanstack query
 */
export const queryKeys = {
  "members": "get all members",
  "member": (id: string) => [queryKeys.members, id],
  "organizations": "get all organizations",
  "organization": (id: string) => [queryKeys.organizations, id],
  "organizations-members": "get all organizations members",

  "example": (filter: string) => ["example", filter],
}

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})