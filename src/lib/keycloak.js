import Keycloak from 'keycloak-js'

let keycloak = null

const keycloakURL = import.meta.env.VITE_KEYCLOAK_URL

export function initializeKeycloak(onInit) {
  keycloak = new Keycloak({
    url: `${keycloakURL}`,
    realm: 'intranet',
    clientId: 'vuejs',
  })

  keycloak
    .init({ onLoad: 'check-sso', promiseType: 'native' })
    .then((authenticated) => onInit(authenticated))
    .catch((err) => console.error('Erreur Keycloak:', err))

  return keycloak
}

export function login() {
  keycloak?.login()
}
export function logout() {
  keycloak?.logout()
}
export function getToken() {
  return keycloak?.token
}
export function getUserProfile() {
  return keycloak?.tokenParsed || null
}

export function getClientRoles(clientId) {
  if (!keycloak?.tokenParsed) return []

  return keycloak.tokenParsed.resource_access?.[clientId]?.roles || []
}
