const API_URL = import.meta.env.VITE_API_URL

export async function fetchPublicMembers() {
  const response = await fetch(`${API_URL}/vw_members`)

  if (!response.ok) {
    throw new Error(`Erreur API ${response.status}`)
  }

  return await response.json()
}

export async function fetchMembers(token) {
  const response = await fetch(`${API_URL}/members`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Erreur API ${response.status}`)
  }

  return await response.json()
}
