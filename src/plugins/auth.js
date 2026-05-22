import Cookies from 'js-cookie'

const TokenKey = 'HINZSB TOKEN'

export function getToken() {
  return Cookies.get(TokenKey)
}

// 获取工厂id
export function getFactId() {
  return Cookies.get('factory')
}

export function setToken(token, rememberMe) {
  if (rememberMe) {
    return Cookies.set(TokenKey, token, { expires: 1 })
  } else return Cookies.set(TokenKey, token)
}

export function removeToken() {
  console.log('删除了token')
  return Cookies.remove(TokenKey)
}

export function removeFactId() {
  return Cookies.remove('factory')
}
